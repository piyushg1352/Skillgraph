from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional, List

from app.database import get_driver

router = APIRouter()


class CreateJobRequest(BaseModel):
    title: str
    level: Optional[str] = "Mid"
    description: Optional[str] = ""


class UpdateJobRequest(BaseModel):
    title: Optional[str] = None
    level: Optional[str] = None
    description: Optional[str] = None


class AddJobSkillRequest(BaseModel):
    skill_name: str


@router.get("")
def list_jobs():
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (j:Job)
            OPTIONAL MATCH (c:Company)-[:OFFERS]->(j)
            OPTIONAL MATCH (j)-[:REQUIRES]->(s:Skill)
            WITH j, c, collect(DISTINCT s.name) AS skills
            RETURN elementId(j) AS id, j.title AS title, j.level AS level,
                   j.description AS description,
                   c.name AS company, c.industry AS industry,
                   skills, size(skills) AS skill_count
            ORDER BY j.title
            """
        )
        jobs = [dict(record) for record in result]
        return {"jobs": jobs}


@router.get("/my-jobs")
def get_my_jobs(x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(c:Company)-[:OFFERS]->(j:Job)
            OPTIONAL MATCH (j)-[:REQUIRES]->(s:Skill)
            WITH j, c, collect(DISTINCT s.name) AS skills
            RETURN elementId(j) AS id, j.title AS title, j.level AS level,
                   j.description AS description,
                   c.name AS company, skills, size(skills) AS skill_count
            ORDER BY j.title
            """,
            email=x_user_email,
        )
        jobs = [dict(record) for record in result]
        return {"jobs": jobs}


@router.get("/{job_id}")
def get_job(job_id: str):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (j:Job) WHERE elementId(j) = $job_id
            OPTIONAL MATCH (c:Company)-[:OFFERS]->(j)
            OPTIONAL MATCH (j)-[:REQUIRES]->(s:Skill)
            WITH j, c, collect({name: s.name, category: s.category}) AS skills
            RETURN elementId(j) AS id, j.title AS title, j.level AS level,
                   j.description AS description,
                   c.name AS company, c.industry AS industry,
                   skills
            """,
            job_id=job_id,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Job not found")
        data = dict(record)
        data["skills"] = [s for s in data["skills"] if s["name"] is not None]
        return data


@router.get("/{job_id}/match")
def get_job_match(job_id: str, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        user = session.run(
            "MATCH (u:User {email: $email}) RETURN u.role AS role",
            email=x_user_email,
        ).single()
        if not user or user["role"] != "developer":
            raise HTTPException(status_code=403, detail="Only developers can view job matches")

        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
            MATCH (j:Job) WHERE elementId(j) = $job_id

            OPTIONAL MATCH (j)-[:REQUIRES]->(required:Skill)
            WITH u, p, j, [r IN collect(DISTINCT required) WHERE r IS NOT NULL] AS all_required

            OPTIONAL MATCH (p)-[:HAS_SKILL]->(ds:Skill)<-[:REQUIRES]-(j)
            WITH u, p, j, all_required, collect(DISTINCT CASE WHEN ds IS NOT NULL THEN ds.name ELSE null END) AS raw_direct

            OPTIONAL MATCH (p)-[:WORKED_ON]->(pr:Project)-[:USES]->(t:Technology)
            OPTIONAL MATCH (j)-[:REQUIRES]->(ps:Skill)
            WHERE t IS NOT NULL AND toLower(ps.name) = toLower(t.name)
            WITH u, p, j, all_required,
                 [d IN raw_direct WHERE d IS NOT NULL] AS direct_matched_names,
                 collect(DISTINCT CASE WHEN ps IS NOT NULL AND pr IS NOT NULL THEN {skill_name: ps.name, project_name: pr.name} ELSE null END) AS raw_proj

            WITH u, p, j, all_required, direct_matched_names,
                 [pm IN raw_proj WHERE pm IS NOT NULL] AS proj_matched

            WITH j, all_required, direct_matched_names, proj_matched,
                 [s IN all_required WHERE s.name IN direct_matched_names OR any(pm IN proj_matched WHERE pm.skill_name = s.name)] AS matched_skills,
                 [s IN all_required WHERE NOT s.name IN direct_matched_names AND NOT any(pm IN proj_matched WHERE pm.skill_name = s.name)] AS missing_skills

            UNWIND (CASE WHEN size(missing_skills) > 0 THEN missing_skills ELSE [null] END) AS ms
            OPTIONAL MATCH (ms)<-[:RELATED_TO]-(related:Skill)
            WITH j, all_required, direct_matched_names, proj_matched, matched_skills, missing_skills,
                 collect(DISTINCT CASE WHEN related IS NOT NULL AND ms IS NOT NULL THEN {name: related.name, category: related.category, for_skill: ms.name} ELSE null END) AS raw_suggested

            RETURN
                elementId(j) AS job_id,
                j.title AS job_title,
                [s IN all_required | {name: s.name, category: s.category}] AS required_skills,
                [s IN matched_skills | {
                    name: s.name,
                    category: s.category,
                    is_direct: s.name IN direct_matched_names,
                    is_project: any(pm IN proj_matched WHERE pm.skill_name = s.name),
                    via_project: [pm IN proj_matched WHERE pm.skill_name = s.name | pm.project_name][0]
                }] AS matched_skills,
                [s IN missing_skills | {name: s.name, category: s.category}] AS missing_skills,
                [s IN raw_suggested WHERE s IS NOT NULL] AS suggested_skills,
                size(all_required) AS total_required,
                size(matched_skills) AS total_matched,
                CASE WHEN size(all_required) = 0 THEN 0
                     ELSE toFloat(size(matched_skills)) / size(all_required) * 100
                END AS match_percentage
            """,
            email=x_user_email,
            job_id=job_id,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Job or developer not found")
        return dict(record)


@router.get("/{job_id}/matching-developers")
def get_matching_developers(job_id: str):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (j:Job) WHERE elementId(j) = $job_id
            OPTIONAL MATCH (j)-[:REQUIRES]->(required:Skill)
            WITH j, [s IN collect(DISTINCT required) WHERE s IS NOT NULL] AS all_required
            WITH j, all_required, size(all_required) AS total

            MATCH (p:Person)
            OPTIONAL MATCH (p)-[:HAS_SKILL]->(ds:Skill)<-[:REQUIRES]-(j)
            OPTIONAL MATCH (p)-[:WORKED_ON]->(pr:Project)-[:USES]->(t:Technology)
            OPTIONAL MATCH (j)-[:REQUIRES]->(ps:Skill) WHERE t IS NOT NULL AND toLower(ps.name) = toLower(t.name)

            WITH p, j, all_required, total,
                 collect(DISTINCT CASE WHEN ds IS NOT NULL THEN ds.name ELSE null END) AS raw_direct,
                 collect(DISTINCT CASE WHEN ps IS NOT NULL AND pr IS NOT NULL THEN {name: ps.name, category: ps.category, proj: pr.name} ELSE null END) AS raw_proj

            WITH p, j, all_required, total,
                 [d IN raw_direct WHERE d IS NOT NULL] AS direct_names,
                 [pk IN raw_proj WHERE pk IS NOT NULL] AS proj_skills

            WITH p, j, all_required, total,
                 [s IN all_required WHERE s.name IN direct_names OR any(pk IN proj_skills WHERE pk.name = s.name) | {
                     name: s.name,
                     category: s.category,
                     is_direct: s.name IN direct_names,
                     via_project: [pk IN proj_skills WHERE pk.name = s.name | pk.proj][0]
                 }] AS matched_skills

            WITH p, j, all_required, total, matched_skills, size(matched_skills) AS matched_count,
                 [s IN all_required WHERE NOT any(ms IN matched_skills WHERE ms.name = s.name) |
                    {name: s.name, category: s.category}] AS missing_skills

            WHERE total > 0 AND matched_count > 0

            OPTIONAL MATCH (p)-[:WORKED_ON]->(proj_node:Project)-[:USES]->(tech_node:Technology)
            WITH p, all_required, total, matched_skills, matched_count, missing_skills,
                 collect(DISTINCT {proj: proj_node.name, tech: tech_node.name}) AS pt_pairs

            RETURN p.name AS name, p.role AS role,
                   matched_skills, missing_skills,
                   [pair IN pt_pairs WHERE pair.proj IS NOT NULL | pair] AS project_tech_pairs,
                   matched_count, total AS total_required,
                   toFloat(matched_count) / total * 100 AS match_percentage
            ORDER BY match_percentage DESC
            """,
            job_id=job_id,
        )
        developers = []
        for record in result:
            d = dict(record)
            pairs = d.pop("project_tech_pairs", []) or []
            projects_map: dict = {}
            for pair in pairs:
                pname = pair.get("proj")
                tech = pair.get("tech")
                if pname and pname not in projects_map:
                    projects_map[pname] = []
                if pname and tech:
                    projects_map[pname].append(tech)
            d["projects"] = [{"name": k, "technologies": v} for k, v in projects_map.items()]
            developers.append(d)
        return {"developers": developers, "total": len(developers)}


@router.post("")
def create_job(req: CreateJobRequest, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        user = session.run(
            "MATCH (u:User {email: $email}) RETURN u.role AS role",
            email=x_user_email,
        ).single()
        if not user or user["role"] != "job_poster":
            raise HTTPException(status_code=403, detail="Only job posters can create jobs")

        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(c:Company)
            CREATE (j:Job {
                title: $title,
                level: $level,
                description: $description
            })
            CREATE (c)-[:OFFERS]->(j)
            RETURN elementId(j) AS id, j.title AS title, j.level AS level,
                   j.description AS description, c.name AS company
            """,
            email=x_user_email,
            title=req.title,
            level=req.level,
            description=req.description,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Company not found for this user")
        return {"message": "Job created", "job": dict(record)}


@router.put("/{job_id}")
def update_job(job_id: str, req: UpdateJobRequest, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(c:Company)-[:OFFERS]->(j:Job)
            WHERE elementId(j) = $job_id
            SET j.title = COALESCE($title, j.title),
                j.level = COALESCE($level, j.level),
                j.description = COALESCE($description, j.description)
            RETURN elementId(j) AS id, j.title AS title, j.level AS level,
                   j.description AS description, c.name AS company
            """,
            email=x_user_email,
            job_id=job_id,
            title=req.title,
            level=req.level,
            description=req.description,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Job not found or not owned by you")
        return {"message": "Job updated", "job": dict(record)}


@router.delete("/{job_id}")
def delete_job(job_id: str, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(c:Company)-[:OFFERS]->(j:Job)
            WHERE elementId(j) = $job_id
            WITH j, j.title AS title
            DETACH DELETE j
            RETURN title
            """,
            email=x_user_email,
            job_id=job_id,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Job not found or not owned by you")
        return {"message": f"Deleted job: {record['title']}"}


@router.post("/{job_id}/skills")
def add_job_skill(job_id: str, req: AddJobSkillRequest, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(c:Company)-[:OFFERS]->(j:Job)
            WHERE elementId(j) = $job_id
            MERGE (s:Skill {name: $skill_name})
            ON CREATE SET s.category = 'Other'
            MERGE (j)-[:REQUIRES]->(s)
            RETURN s.name AS name, s.category AS category
            """,
            email=x_user_email,
            job_id=job_id,
            skill_name=req.skill_name,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Job not found or not owned by you")
        return {"message": "Skill requirement added", "skill": dict(record)}


@router.delete("/{job_id}/skills/{skill_name}")
def remove_job_skill(job_id: str, skill_name: str, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(c:Company)-[:OFFERS]->(j:Job)
            WHERE elementId(j) = $job_id
            MATCH (j)-[r:REQUIRES]->(s:Skill {name: $skill_name})
            DELETE r
            RETURN s.name AS removed
            """,
            email=x_user_email,
            job_id=job_id,
            skill_name=skill_name,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Skill requirement not found")
        return {"message": f"Removed skill requirement: {skill_name}"}
