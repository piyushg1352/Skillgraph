import os
from neo4j import GraphDatabase
from dotenv import load_dotenv

load_dotenv()

_driver = None


def get_driver():
    global _driver
    if _driver is None:
        uri = os.getenv("COGNODB_URI")
        user = os.getenv("COGNODB_USER")
        password = os.getenv("COGNODB_PASSWORD")
        if not all([uri, user, password]):
            raise RuntimeError(
                "Missing CognoDB connection details. "
                "Set COGNODB_URI, COGNODB_USER, COGNODB_PASSWORD in .env"
            )
        _driver = GraphDatabase.driver(uri, auth=(user, password))
    return _driver


def close_driver():
    global _driver
    if _driver is not None:
        _driver.close()
        _driver = None
