import os
from neo4j import GraphDatabase
from dotenv import load_dotenv

load_dotenv()

driver = GraphDatabase.driver(
    os.getenv("COGNODB_URI"),
    auth=(
        os.getenv("COGNODB_USER"),
        os.getenv("COGNODB_PASSWORD")
    )
)


def seed_database():
    with driver.session() as session:
        session.run("""
            MATCH (n)
            DETACH DELETE n
        """)

        print("🗑️ Existing data cleared")

        skills = [
            ("Python", "Programming"),
            ("JavaScript", "Programming"),
            ("TypeScript", "Programming"),
            ("Java", "Programming"),
            ("C++", "Programming"),

            ("React", "Frontend"),
            ("Next.js", "Frontend"),
            ("HTML", "Frontend"),
            ("CSS", "Frontend"),
            ("Tailwind CSS", "Frontend"),

            ("FastAPI", "Backend"),
            ("Django", "Backend"),
            ("Flask", "Backend"),
            ("Node.js", "Backend"),
            ("REST APIs", "Backend"),
            ("GraphQL", "Backend"),

            ("SQL", "Database"),
            ("PostgreSQL", "Database"),
            ("MongoDB", "Database"),
            ("Redis", "Database"),

            ("Git", "DevOps"),
            ("Docker", "DevOps"),
            ("Kubernetes", "DevOps"),
            ("CI/CD", "DevOps"),
            ("AWS", "Cloud"),

            ("Machine Learning", "AI"),
            ("Deep Learning", "AI"),
            ("Data Analysis", "Data"),
            ("Pandas", "Data"),
            ("NumPy", "Data"),
        ]

        session.run("""
            UNWIND $skills AS skill
            CREATE (:Skill {
                name: skill.name,
                category: skill.category
            })
        """, skills=[
            {"name": name, "category": category}
            for name, category in skills
        ])

        print(f"✅ Created {len(skills)} skills")

        technologies = [
            ("React", "Frontend"),
            ("Vite", "Frontend"),
            ("FastAPI", "Backend"),
            ("Django", "Backend"),
            ("Node.js", "Backend"),
            ("PostgreSQL", "Database"),
            ("MongoDB", "Database"),
            ("Redis", "Database"),
            ("Docker", "DevOps"),
            ("Kubernetes", "DevOps"),
            ("AWS", "Cloud"),
            ("GitHub Actions", "DevOps"),
            ("PyTorch", "AI"),
            ("TensorFlow", "AI"),
            ("Pandas", "Data"),
            ("NumPy", "Data"),
            ("OpenAI API", "AI"),
            ("LangChain", "AI"),
            ("GraphQL", "Backend"),
            ("Nginx", "Infrastructure"),
        ]

        session.run("""
            UNWIND $technologies AS tech
            CREATE (:Technology {
                name: tech.name,
                category: tech.category
            })
        """, technologies=[
            {"name": name, "category": category}
            for name, category in technologies
        ])

        print(f"✅ Created {len(technologies)} technologies")

        companies = [
            ("TechNova", "Software"),
            ("CloudWorks", "Cloud"),
            ("DataSphere", "Data"),
            ("FinStack", "FinTech"),
            ("HealthSync", "HealthTech"),
            ("AI Labs", "Artificial Intelligence"),
            ("CodeCraft", "Software"),
            ("WebForge", "Web Development"),
            ("NextGen Systems", "Technology"),
            ("ByteWorks", "Software"),
        ]

        session.run("""
            UNWIND $companies AS company
            CREATE (:Company {
                name: company.name,
                industry: company.industry
            })
        """, companies=[
            {"name": name, "industry": industry}
            for name, industry in companies
        ])

        print(f"✅ Created {len(companies)} companies")

        jobs = [
            ("Frontend Developer", "Entry"),
            ("React Developer", "Entry"),
            ("Backend Developer", "Entry"),
            ("Python Backend Developer", "Entry"),
            ("Full Stack Developer", "Mid"),
            ("Software Engineer", "Mid"),
            ("DevOps Engineer", "Mid"),
            ("Cloud Engineer", "Mid"),
            ("Data Analyst", "Entry"),
            ("Data Engineer", "Mid"),
            ("Machine Learning Engineer", "Mid"),
            ("AI Engineer", "Mid"),
            ("Senior Backend Engineer", "Senior"),
            ("Senior Full Stack Engineer", "Senior"),
            ("Solutions Engineer", "Mid"),
        ]

        session.run("""
            UNWIND $jobs AS job
            CREATE (:Job {
                title: job.title,
                level: job.level
            })
        """, jobs=[
            {"title": title, "level": level}
            for title, level in jobs
        ])

        print(f"✅ Created {len(jobs)} jobs")

        people = [
            ("Aarav Sharma", "Backend Developer"),
            ("Priya Mehta", "Frontend Developer"),
            ("Rahul Verma", "Data Engineer"),
            ("Ananya Singh", "ML Engineer"),
            ("Rohan Gupta", "Full Stack Developer"),
            ("Sneha Kapoor", "Software Engineer"),
            ("Arjun Patel", "DevOps Engineer"),
            ("Neha Sharma", "Data Analyst"),
            ("Karan Malhotra", "Backend Developer"),
            ("Ishita Jain", "React Developer"),
            ("Aditya Rao", "Cloud Engineer"),
            ("Meera Shah", "AI Engineer"),
            ("Vikram Joshi", "Software Engineer"),
            ("Simran Kaur", "Frontend Developer"),
            ("Nikhil Agarwal", "Python Developer"),
        ]

        session.run("""
            UNWIND $people AS person
            CREATE (:Person {
                name: person.name,
                role: person.role
            })
        """, people=[
            {"name": name, "role": role}
            for name, role in people
        ])

        print(f"✅ Created {len(people)} people")

        projects = [
            ("E-Commerce Platform", "Web"),
            ("Employee Analytics Dashboard", "Analytics"),
            ("AI Resume Analyzer", "AI"),
            ("Payment Processing System", "FinTech"),
            ("Healthcare Management System", "HealthTech"),
            ("Recommendation Engine", "AI"),
            ("Real-Time Chat Application", "Web"),
            ("Cloud Monitoring Platform", "Cloud"),
            ("Job Matching Platform", "AI"),
            ("Inventory Management System", "Web"),
            ("Fraud Detection System", "AI"),
            ("Customer Analytics Platform", "Data"),
            ("Learning Management System", "Education"),
            ("Social Media Dashboard", "Web"),
            ("Document Processing System", "AI"),
        ]

        session.run("""
            UNWIND $projects AS project
            CREATE (:Project {
                name: project.name,
                category: project.category
            })
        """, projects=[
            {"name": name, "category": category}
            for name, category in projects
        ])

        print(f"✅ Created {len(projects)} projects")

        job_skills = {
            "Frontend Developer": [
                "JavaScript", "React", "HTML", "CSS", "Git"
            ],
            "React Developer": [
                "JavaScript", "React", "TypeScript", "HTML", "CSS"
            ],
            "Backend Developer": [
                "Python", "FastAPI", "SQL", "REST APIs", "Git"
            ],
            "Python Backend Developer": [
                "Python", "FastAPI", "SQL", "Docker", "REST APIs"
            ],
            "Full Stack Developer": [
                "JavaScript", "React", "Python", "FastAPI",
                "SQL", "Git", "Docker"
            ],
            "Software Engineer": [
                "Python", "Java", "Git", "SQL", "REST APIs"
            ],
            "DevOps Engineer": [
                "Docker", "Kubernetes", "AWS", "CI/CD", "Git"
            ],
            "Cloud Engineer": [
                "AWS", "Docker", "Kubernetes", "Linux", "Git"
            ],
            "Data Analyst": [
                "Python", "SQL", "Pandas", "NumPy", "Data Analysis"
            ],
            "Data Engineer": [
                "Python", "SQL", "PostgreSQL", "Docker", "AWS"
            ],
            "Machine Learning Engineer": [
                "Python", "Machine Learning", "Pandas",
                "NumPy", "Docker"
            ],
            "AI Engineer": [
                "Python", "Machine Learning", "Deep Learning",
                "PyTorch", "OpenAI API"
            ],
            "Senior Backend Engineer": [
                "Python", "FastAPI", "PostgreSQL",
                "Redis", "Docker", "AWS"
            ],
            "Senior Full Stack Engineer": [
                "JavaScript", "TypeScript", "React",
                "Python", "FastAPI", "PostgreSQL", "Docker"
            ],
            "Solutions Engineer": [
                "Python", "REST APIs", "AWS", "SQL", "Docker"
            ]
        }

        for job, required_skills in job_skills.items():
            session.run("""
                MATCH (j:Job {title: $job})
                UNWIND $skills AS skill_name
                MATCH (s:Skill {name: skill_name})
                CREATE (j)-[:REQUIRES]->(s)
            """, job=job, skills=required_skills)

        print("✅ Created Job → Skill relationships")

        skill_relationships = [
            ("Python", "FastAPI"),
            ("Python", "Django"),
            ("Python", "Flask"),
            ("Python", "Pandas"),
            ("Python", "NumPy"),

            ("JavaScript", "React"),
            ("JavaScript", "Node.js"),
            ("JavaScript", "TypeScript"),
            ("React", "Next.js"),

            ("SQL", "PostgreSQL"),
            ("PostgreSQL", "Redis"),

            ("Docker", "Kubernetes"),
            ("Docker", "CI/CD"),
            ("AWS", "Kubernetes"),

            ("Machine Learning", "Deep Learning"),
            ("Machine Learning", "Pandas"),
            ("Deep Learning", "PyTorch"),
        ]

        session.run("""
            UNWIND $relationships AS rel
            MATCH (a:Skill {name: rel.from})
            MATCH (b:Skill {name: rel.to})
            CREATE (a)-[:RELATED_TO]->(b)
        """, relationships=[
            {"from": a, "to": b}
            for a, b in skill_relationships
        ])

        print("✅ Created Skill → Skill relationships")

        prerequisites = [
            ("JavaScript", "React"),
            ("JavaScript", "TypeScript"),
            ("Python", "FastAPI"),
            ("Python", "Django"),
            ("Python", "Flask"),
            ("SQL", "PostgreSQL"),
            ("Docker", "Kubernetes"),
            ("Machine Learning", "Deep Learning"),
            ("Python", "Machine Learning"),
            ("Python", "Data Analysis"),
        ]

        session.run("""
            UNWIND $relationships AS rel
            MATCH (a:Skill {name: rel.from})
            MATCH (b:Skill {name: rel.to})
            CREATE (a)-[:PREREQUISITE_FOR]->(b)
        """, relationships=[
            {"from": a, "to": b}
            for a, b in prerequisites
        ])

        print("✅ Created prerequisite relationships")

        company_jobs = {
            "TechNova": [
                "Software Engineer",
                "Backend Developer",
                "Frontend Developer"
            ],
            "CloudWorks": [
                "Cloud Engineer",
                "DevOps Engineer"
            ],
            "DataSphere": [
                "Data Analyst",
                "Data Engineer"
            ],
            "FinStack": [
                "Backend Developer",
                "Full Stack Developer"
            ],
            "HealthSync": [
                "Python Backend Developer",
                "Software Engineer"
            ],
            "AI Labs": [
                "AI Engineer",
                "Machine Learning Engineer"
            ],
            "CodeCraft": [
                "Full Stack Developer",
                "Senior Backend Engineer"
            ],
            "WebForge": [
                "React Developer",
                "Frontend Developer"
            ],
            "NextGen Systems": [
                "Solutions Engineer",
                "Senior Full Stack Engineer"
            ],
            "ByteWorks": [
                "Backend Developer",
                "Data Engineer"
            ]
        }

        for company, jobs in company_jobs.items():
            session.run("""
                MATCH (c:Company {name: $company})
                UNWIND $jobs AS job_title
                MATCH (j:Job {title: job_title})
                CREATE (c)-[:OFFERS]->(j)
            """, company=company, jobs=jobs)

        print("✅ Created Company → Job relationships")

        person_skills = {
            "Aarav Sharma": [
                "Python", "FastAPI", "SQL", "Docker", "Git"
            ],
            "Priya Mehta": [
                "JavaScript", "React", "HTML", "CSS", "Git"
            ],
            "Rahul Verma": [
                "Python", "SQL", "PostgreSQL", "Pandas", "AWS"
            ],
            "Ananya Singh": [
                "Python", "Machine Learning", "Pandas",
                "NumPy", "PyTorch"
            ],
            "Rohan Gupta": [
                "JavaScript", "React", "Python",
                "FastAPI", "SQL", "Docker"
            ],
            "Sneha Kapoor": [
                "Java", "SQL", "Git", "REST APIs"
            ],
            "Arjun Patel": [
                "Docker", "Kubernetes", "AWS", "CI/CD", "Git"
            ],
            "Neha Sharma": [
                "Python", "SQL", "Pandas", "NumPy", "Data Analysis"
            ],
            "Karan Malhotra": [
                "Python", "Django", "SQL", "PostgreSQL"
            ],
            "Ishita Jain": [
                "JavaScript", "React", "TypeScript", "CSS"
            ],
            "Aditya Rao": [
                "AWS", "Docker", "Kubernetes", "Git"
            ],
            "Meera Shah": [
                "Python", "Deep Learning", "PyTorch",
                "Machine Learning", "OpenAI API"
            ],
            "Vikram Joshi": [
                "Python", "Java", "SQL", "Docker"
            ],
            "Simran Kaur": [
                "JavaScript", "React", "HTML", "CSS"
            ],
            "Nikhil Agarwal": [
                "Python", "FastAPI", "Flask", "SQL", "Docker"
            ]
        }

        for person, skills_list in person_skills.items():
            session.run("""
                MATCH (p:Person {name: $person})
                UNWIND $skills AS skill_name
                MATCH (s:Skill {name: skill_name})
                CREATE (p)-[:HAS_SKILL]->(s)
            """, person=person, skills=skills_list)

        print("✅ Created Person → Skill relationships")

        project_technologies = {
            "E-Commerce Platform": [
                "React", "FastAPI", "PostgreSQL", "Redis", "Docker"
            ],
            "Employee Analytics Dashboard": [
                "React", "FastAPI", "PostgreSQL", "Pandas"
            ],
            "AI Resume Analyzer": [
                "Python", "OpenAI API", "FastAPI"
            ],
            "Payment Processing System": [
                "Node.js", "PostgreSQL", "Redis", "Docker"
            ],
            "Healthcare Management System": [
                "React", "Django", "PostgreSQL"
            ],
            "Recommendation Engine": [
                "Python", "Pandas", "PyTorch"
            ],
            "Real-Time Chat Application": [
                "React", "Node.js", "Redis"
            ],
            "Cloud Monitoring Platform": [
                "AWS", "Docker", "Kubernetes"
            ],
            "Job Matching Platform": [
                "React", "FastAPI", "PostgreSQL", "OpenAI API"
            ],
            "Inventory Management System": [
                "React", "Django", "PostgreSQL"
            ],
            "Fraud Detection System": [
                "Python", "Pandas", "PyTorch"
            ],
            "Customer Analytics Platform": [
                "Python", "Pandas", "PostgreSQL"
            ],
            "Learning Management System": [
                "React", "FastAPI", "PostgreSQL"
            ],
            "Social Media Dashboard": [
                "React", "Node.js", "MongoDB"
            ],
            "Document Processing System": [
                "Python", "OpenAI API", "FastAPI"
            ]
        }

        for project, tech_list in project_technologies.items():
            session.run("""
                MATCH (p:Project {name: $project})
                UNWIND $technologies AS tech_name
                MATCH (t:Technology {name: tech_name})
                CREATE (p)-[:USES]->(t)
            """, project=project, technologies=tech_list)

        print("✅ Created Project → Technology relationships")

        person_projects = {
            "Aarav Sharma": [
                "Employee Analytics Dashboard",
                "Job Matching Platform"
            ],
            "Priya Mehta": [
                "E-Commerce Platform",
                "Social Media Dashboard"
            ],
            "Rahul Verma": [
                "Customer Analytics Platform",
                "Recommendation Engine"
            ],
            "Ananya Singh": [
                "Recommendation Engine",
                "Fraud Detection System"
            ],
            "Rohan Gupta": [
                "E-Commerce Platform",
                "Job Matching Platform"
            ],
            "Sneha Kapoor": [
                "Payment Processing System"
            ],
            "Arjun Patel": [
                "Cloud Monitoring Platform"
            ],
            "Neha Sharma": [
                "Employee Analytics Dashboard",
                "Customer Analytics Platform"
            ],
            "Karan Malhotra": [
                "Healthcare Management System"
            ],
            "Ishita Jain": [
                "E-Commerce Platform",
                "Learning Management System"
            ],
            "Aditya Rao": [
                "Cloud Monitoring Platform"
            ],
            "Meera Shah": [
                "AI Resume Analyzer",
                "Document Processing System"
            ],
            "Vikram Joshi": [
                "Payment Processing System",
                "Inventory Management System"
            ],
            "Simran Kaur": [
                "Learning Management System",
                "Social Media Dashboard"
            ],
            "Nikhil Agarwal": [
                "AI Resume Analyzer",
                "Job Matching Platform"
            ]
        }

        for person, projects in person_projects.items():
            session.run("""
                MATCH (p:Person {name: $person})
                UNWIND $projects AS project_name
                MATCH (pr:Project {name: project_name})
                CREATE (p)-[:WORKED_ON]->(pr)
            """, person=person, projects=projects)

        print("✅ Created Person → Project relationships")

        demo_developers = [
            ("aarav@demo.com", "demo123", "Aarav Sharma"),
            ("priya@demo.com", "demo123", "Priya Mehta"),
        ]

        for email, password, name in demo_developers:
            session.run(
                """
                MATCH (p:Person {name: $name})
                CREATE (u:User {
                    email: $email,
                    password: $password,
                    role: 'developer',
                    name: $name,
                    created_at: datetime()
                })
                CREATE (u)-[:REPRESENTS]->(p)
                """,
                email=email,
                password=password,
                name=name,
            )

        print(f"✅ Created {len(demo_developers)} demo developer accounts")

        demo_posters = [
            ("technova@demo.com", "demo123", "TechNova Admin", "TechNova"),
            ("cloudworks@demo.com", "demo123", "CloudWorks Admin", "CloudWorks"),
        ]

        for email, password, name, company in demo_posters:
            session.run(
                """
                MATCH (c:Company {name: $company})
                CREATE (u:User {
                    email: $email,
                    password: $password,
                    role: 'job_poster',
                    name: $name,
                    created_at: datetime()
                })
                CREATE (u)-[:REPRESENTS]->(c)
                """,
                email=email,
                password=password,
                name=name,
                company=company,
            )

        print(f"✅ Created {len(demo_posters)} demo job poster accounts")
        print("\n🎉 SkillGraph database seeded successfully!")


try:
    seed_database()
finally:
    driver.close()