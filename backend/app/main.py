from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import get_driver, close_driver
from app.routes import auth_routes, developer_routes, job_routes, skill_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    driver = get_driver()
    driver.verify_connectivity()
    print("✅ Connected to CognoDB")
    yield
    close_driver()
    print("🔌 CognoDB connection closed")


app = FastAPI(
    title="SkillGraph API",
    description="Graph-backed skill matching platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router, prefix="/api/auth", tags=["Auth"])
app.include_router(developer_routes.router, prefix="/api/developer", tags=["Developer"])
app.include_router(job_routes.router, prefix="/api/jobs", tags=["Jobs"])
app.include_router(skill_routes.router, prefix="/api/skills", tags=["Skills"])


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "SkillGraph API"}
