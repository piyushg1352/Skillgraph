from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional

from app.database import get_driver

router = APIRouter()


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str
    company_name: Optional[str] = None
    company_industry: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


def get_current_user(x_user_email: str = Header(...)):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})
            RETURN u.email AS email, u.name AS name, u.role AS role
            """,
            email=x_user_email,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=401, detail="User not found")
        return dict(record)


@router.post("/signup")
def signup(req: SignupRequest):
    if req.role not in ("developer", "job_poster"):
        raise HTTPException(status_code=400, detail="Role must be 'developer' or 'job_poster'")

    driver = get_driver()
    with driver.session() as session:
        existing = session.run(
            "MATCH (u:User {email: $email}) RETURN u",
            email=req.email,
        ).single()
        if existing:
            raise HTTPException(status_code=409, detail="Email already registered")

        if req.role == "developer":
            result = session.run(
                """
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
                """,
                email=req.email,
                password=req.password,
                name=req.name,
            )
        else:
            company_name = req.company_name or req.name
            company_industry = req.company_industry or "Technology"
            result = session.run(
                """
                CREATE (u:User {
                    email: $email,
                    password: $password,
                    role: 'job_poster',
                    name: $name,
                    created_at: datetime()
                })
                CREATE (c:Company {
                    name: $company_name,
                    industry: $company_industry
                })
                CREATE (u)-[:REPRESENTS]->(c)
                RETURN u.email AS email, u.name AS name, u.role AS role
                """,
                email=req.email,
                password=req.password,
                name=req.name,
                company_name=company_name,
                company_industry=company_industry,
            )

        record = result.single()
        return {
            "message": "Account created successfully",
            "user": dict(record),
        }


@router.post("/login")
def login(req: LoginRequest):
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email, password: $password})
            RETURN u.email AS email, u.name AS name, u.role AS role
            """,
            email=req.email,
            password=req.password,
        )
        record = result.single()
        if not record:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        return {"user": dict(record)}


@router.get("/me")
def get_me(x_user_email: str = Header(...)):
    user = get_current_user(x_user_email)
    return {"user": user}
