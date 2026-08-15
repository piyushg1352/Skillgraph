# SkillGraph — Graph-Powered Talent & Skill Intelligence Platform

A complete full-stack web application backed by **CognoDB** (an openCypher/Bolt-compatible managed graph database). SkillGraph dynamically matches software developers with job opportunities through multi-hop graph traversals, tracks skill gaps, suggests related competencies, and enables real-time CRUD operations directly on graph entities and relationships.

---

## 🌟 Why a Graph Database?

In traditional relational schemas, calculating skill overlaps, discovering candidate gaps, and ranking talent involves expensive, multi-table `JOIN` operations across `users`, `people`, `person_skills`, `skills`, `job_skills`, `jobs`, `companies`, and `skill_relationships`. As data scales, recursive self-joins to find related prerequisites or skill taxonomies become slow and awkward.

In a **Graph Database**:
1. **Index-Free Adjacency**: Traversing `(:User)-[:REPRESENTS]->(:Person)-[:HAS_SKILL]->(:Skill)<-[:REQUIRES]-(:Job)` is a direct pointer traversal executed in milliseconds.
2. **Applied Skill Inference**: Graph traversal simultaneously discovers both direct skills (`HAS_SKILL`) AND technologies applied in projects (`(:Person)-[:WORKED_ON]->(:Project)-[:USES]->(:Technology)`), matching candidates even when skills aren't explicitly self-declared.
3. **Dynamic Knowledge Evolution**: Adding a skill, project, or job posting instantly modifies graph connectivity without migrations.
4. **Multi-Hop Inference & Gap Discovery**: Identifies missing competencies and semantic skill clusters (`(s1)-[:RELATED_TO]->(s2)`).

---

## 📊 Graph Data Model

```mermaid
graph TD
    UserDev[":User (Developer)"] -->|REPRESENTS| Person[":Person"]
    UserPoster[":User (Job Poster)"] -->|REPRESENTS| Company[":Company"]
    
    Person -->|HAS_SKILL| Skill[":Skill"]
    Person -->|WORKED_ON| Project[":Project"]
    Project -->|USES| Technology[":Technology"]
    
    Company -->|OFFERS| Job[":Job"]
    Job -->|REQUIRES| Skill
    
    Skill -->|RELATED_TO| Skill
    Skill -->|PREREQUISITE_FOR| Skill
```

### Node Labels & Properties
- **`(:User)`**: `email`, `password`, `role` (`developer` | `job_poster`), `name`, `created_at`
- **`(:Person)`**: `name`, `role` (e.g. "Backend Developer", "Full Stack Developer")
- **`(:Company)`**: `name`, `industry`
- **`(:Job)`**: `title`, `level` (`Entry` | `Mid` | `Senior`), `description`
- **`(:Skill)`**: `name`, `category` (`Programming`, `Frontend`, `Backend`, `Database`, `DevOps`, `Cloud`, `AI`, `Data`)
- **`(:Project)`**: `name`, `category`
- **`(:Technology)`**: `name`, `category`

---

## 🔍 Key Cypher Queries

### 1. Multi-Hop Developer Skill Match & Gap Analysis
Computes matching percentage, exact matched skills, missing skills, and graph-recommended skills for a logged-in developer on a given job:

```cypher
MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
MATCH (j:Job) WHERE elementId(j) = $job_id

// 1. All required skills for the job
OPTIONAL MATCH (j)-[:REQUIRES]->(required:Skill)
WITH u, p, j, collect(DISTINCT required) AS all_required

// 2. Matched skills (Person HAS_SKILL and Job REQUIRES)
OPTIONAL MATCH (p)-[:HAS_SKILL]->(matched:Skill)<-[:REQUIRES]-(j)
WITH u, p, j, all_required, collect(DISTINCT matched) AS matched_skills

// 3. Missing skills
WITH j, all_required, matched_skills,
     [s IN all_required WHERE NOT s IN matched_skills] AS missing_skills

// 4. Graph recommendations for missing skills via RELATED_TO
UNWIND missing_skills AS ms
OPTIONAL MATCH (ms)<-[:RELATED_TO]-(related:Skill)
WITH j, all_required, matched_skills, missing_skills,
     collect(DISTINCT {name: related.name, category: related.category, for_skill: ms.name}) AS suggested

RETURN
    elementId(j) AS job_id,
    j.title AS job_title,
    [s IN all_required | {name: s.name, category: s.category}] AS required_skills,
    [s IN matched_skills | {name: s.name, category: s.category}] AS matched_skills,
    [s IN missing_skills | {name: s.name, category: s.category}] AS missing_skills,
    suggested AS suggested_skills,
    size(all_required) AS total_required,
    size(matched_skills) AS total_matched,
    CASE WHEN size(all_required) = 0 THEN 0
         ELSE toFloat(size(matched_skills)) / size(all_required) * 100
    END AS match_percentage
```

### 2. Multi-Hop Candidate Ranking (for Job Posters)
Finds and ranks all developers in the graph against a job's requirements:

```cypher
MATCH (j:Job) WHERE elementId(j) = $job_id
MATCH (j)-[:REQUIRES]->(required:Skill)
WITH j, collect(DISTINCT required) AS all_required, count(DISTINCT required) AS total

MATCH (p:Person)-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES]-(j)
WITH p, j, all_required, total,
     collect(DISTINCT {name: s.name, category: s.category}) AS matched_skills,
     count(DISTINCT s) AS matched_count

WITH p, j, all_required, total, matched_skills, matched_count,
     [s IN all_required WHERE NOT (p)-[:HAS_SKILL]->(s) |
        {name: s.name, category: s.category}] AS missing_skills

RETURN p.name AS name, p.role AS role,
       matched_skills, missing_skills,
       matched_count, total AS total_required,
       toFloat(matched_count) / total * 100 AS match_percentage
ORDER BY match_percentage DESC
```

### 3. Dynamic Developer Registration & Graph Expansion
```cypher
CREATE (u:User {
    email: $email,
    password: $password,
    role: 'developer',
    name: $name,
    created_at: datetime()
})
CREATE (p:Person {
    name: $name,
    role: 'Developer'
})
CREATE (u)-[:REPRESENTS]->(p)
RETURN u.email AS email, u.name AS name, u.role AS role
```

### 4. Dynamic Skill Attachment
```cypher
MATCH (u:User {email: $email})-[:REPRESENTS]->(p:Person)
MERGE (s:Skill {name: $skill_name})
ON CREATE SET s.category = 'Other'
CREATE (p)-[:HAS_SKILL]->(s)
RETURN s.name AS name, s.category AS category
```

---

## ⚡ Instant Demo Accounts

The database comes pre-seeded with realistic data and accounts:

| Email | Password | Role | Entity Name | Description |
|---|---|---|---|---|
| `aarav@demo.com` | `demo123` | Developer | Aarav Sharma | Python, FastAPI, Docker, SQL |
| `priya@demo.com` | `demo123` | Developer | Priya Mehta | React, JavaScript, HTML, CSS |
| `technova@demo.com` | `demo123` | Job Poster | TechNova | Software engineering firm |
| `cloudworks@demo.com` | `demo123` | Job Poster | CloudWorks | Cloud & DevOps consulting |

*Or click **Create Account** to register a new Developer or Job Poster directly from the UI.*

---

## 🚀 Setup and Run Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm
- A running CognoDB Cloud instance (connection details in `backend/.env`)

### 1. Backend Setup
```bash
cd backend
source .venv/bin/activate  # or python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# (Optional) Seed the database with demo users, skills, jobs, and relationships:
python seed.py

# Start the FastAPI server on port 8000:
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🛠️ Tech Stack
- **Database**: CognoDB (Managed Graph Database with openCypher & Bolt protocol)
- **Backend**: FastAPI, Neo4j Official Python Driver (`neo4j`), Pydantic, Python Dotenv, Uvicorn
- **Frontend**: React 19, TypeScript, Vite, React Router 7, Lucide Icons, Custom CSS Design System
