from fastapi import APIRouter

from app.database import get_driver

router = APIRouter()


@router.get("")
def list_skills():
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (s:Skill)
            RETURN s.name AS name, s.category AS category
            ORDER BY s.category, s.name
            """
        )
        skills = [dict(record) for record in result]
        return {"skills": skills}


@router.get("/categories")
def get_skills_by_category():
    driver = get_driver()
    with driver.session() as session:
        result = session.run(
            """
            MATCH (s:Skill)
            WITH s.category AS category, collect({name: s.name}) AS skills
            RETURN category, skills
            ORDER BY category
            """
        )
        categories = [dict(record) for record in result]
        return {"categories": categories}
