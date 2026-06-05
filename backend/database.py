from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DB_PATH = Path(__file__).resolve().parent / "newspulse.db"
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _migrate_schema():
    from sqlalchemy import inspect, text

    inspector = inspect(engine)
    if "articles" not in inspector.get_table_names():
        return
    columns = {col["name"] for col in inspector.get_columns("articles")}
    if "thumbnail_url" not in columns:
        with engine.begin() as conn:
            conn.execute(
                text("ALTER TABLE articles ADD COLUMN thumbnail_url VARCHAR(2048)")
            )


def init_db():
    from models import Article, SearchHistory  # noqa: F401

    Base.metadata.create_all(bind=engine)
    _migrate_schema()
