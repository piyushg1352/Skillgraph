from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional, List

from app.database import get_driver

router = APIRouter()


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None


class AddSkillRequest(BaseModel):
    skill_name: str


class CreateProjectRequest(BaseModel):
    name: str
    category: Optional[str] = "Web"
    technologies: Optional[List[str]] = []


@router.get("/profile")
def get_profile(x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
            RETURN u.email AS email, u.name AS name, u.role AS role,
                   p.name AS person_name, p.role AS person_role,
                   elementId(p) AS person_id
            """,
            email=x_user_email,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Developer profile not found")
        return dict(record)


@router.put("/profile")
def update_profile(req: UpdateProfileRequest, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
            SET p.name = COALESCE($name, p.name),
                p.role = COALESCE($person_role, p.role),
                u.name = COALESCE($name, u.name)
            RETURN u.email AS email, u.name AS name, p.role AS person_role
            """,
            email=x_user_email,
            name=req.name,
            person_role=req.role,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Developer not found")
        return {"message": "Profile updated", "profile": dict(record)}


@router.get("/skills")
def get_skills(x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
            OPTIONAL MATCH (p)-[:HAS_SKILL]->(s:Skill)
            RETURN s.name AS name, s.category AS category
            ORDER BY s.category, s.name
            """,
            email=x_user_email,
        )
        skills = []
        for record in result:
            if record["name"] is not None:
                skills.append(dict(record))
        return {"skills": skills}


@router.post("/skills")
def add_skill(req: AddSkillRequest, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        existing = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
                  -[:HAS_SKILL]->(s:Skill {name: $skill_name})
            RETURN s
            """,
            email=x_user_email,
            skill_name=req.skill_name,
        ).single()
        if existing:
            raise HTTPException(status_code=409, detail="You already have this skill")

        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
            MERGE (s:Skill {name: $skill_name})
            ON CREATE SET s.category = 'Other'
            CREATE (p)-[:HAS_SKILL]->(s)
            RETURN s.name AS name, s.category AS category
            """,
            email=x_user_email,
            skill_name=req.skill_name,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Developer not found")
        return {"message": "Skill added", "skill": dict(record)}


@router.delete("/skills/{skill_name}")
def remove_skill(skill_name: str, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
                  -[r:HAS_SKILL]->(s:Skill {name: $skill_name})
            DELETE r
            RETURN s.name AS removed
            """,
            email=x_user_email,
            skill_name=skill_name,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Skill relationship not found")
        return {"message": f"Removed skill: {skill_name}"}


@router.get("/projects")
def get_projects(x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
            OPTIONAL MATCH (p)-[:WORKED_ON]->(pr:Project)
            OPTIONAL MATCH (pr)-[:USES]->(t:Technology)
            WITH pr, collect(DISTINCT {name: t.name, category: t.category}) AS technologies
            RETURN pr.name AS name, pr.category AS category, technologies
            ORDER BY pr.name
            """,
            email=x_user_email,
        )
        projects = []
        for record in result:
            if record["name"] is not None:
                projects.append({
                    "name": record["name"],
                    "category": record["category"],
                    "technologies": [t for t in record["technologies"] if t["name"] is not None],
                })
        return {"projects": projects}


@router.post("/projects")
def add_project(req: CreateProjectRequest, x_user_email: str = Header(...)):
    if not req.name.strip():
        raise HTTPException(status_code=400, detail="Project name is required")

    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
            MERGE (pr:Project {name: $name})
            ON CREATE SET pr.category = $category
            CREATE (p)-[:WORKED_ON]->(pr)
            WITH pr
            UNWIND $technologies AS tech_name
            MERGE (t:Technology {name: tech_name})
            ON CREATE SET t.category = 'Technology'
            MERGE (pr)-[:USES]->(t)
            RETURN pr.name AS name, pr.category AS category
            """,
            email=x_user_email,
            name=req.name.strip(),
            category=req.category or "Web",
            technologies=req.technologies or [],
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Developer not found")
        return {"message": "Project added", "project": dict(record)}


@router.delete("/projects/{project_name}")
def remove_project(project_name: str, x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
                  -[r:WORKED_ON]->(pr:Project {name: $project_name})
            DELETE r
            RETURN pr.name AS removed
            """,
            email=x_user_email,
            project_name=project_name,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=404, detail="Project relationship not found")
        return {"message": f"Removed project: {project_name}"}
