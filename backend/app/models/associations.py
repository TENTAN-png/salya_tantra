from sqlalchemy import Column, ForeignKey, Integer, Table

from app.core.database import Base

instrument_procedures = Table(
    "instrument_procedures",
    Base.metadata,
    Column(
        "instrument_id",
        Integer,
        ForeignKey("instruments.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "procedure_id",
        Integer,
        ForeignKey("procedures.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

disease_instruments = Table(
    "disease_instruments",
    Base.metadata,
    Column(
        "disease_id",
        Integer,
        ForeignKey("diseases.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "instrument_id",
        Integer,
        ForeignKey("instruments.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

disease_medicines = Table(
    "disease_medicines",
    Base.metadata,
    Column(
        "disease_id",
        Integer,
        ForeignKey("diseases.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "medicine_id",
        Integer,
        ForeignKey("medicines.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

disease_procedures = Table(
    "disease_procedures",
    Base.metadata,
    Column(
        "disease_id",
        Integer,
        ForeignKey("diseases.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "procedure_id",
        Integer,
        ForeignKey("procedures.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

procedure_medicines = Table(
    "procedure_medicines",
    Base.metadata,
    Column(
        "procedure_id",
        Integer,
        ForeignKey("procedures.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "medicine_id",
        Integer,
        ForeignKey("medicines.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

research_topics = Table(
    "research_topics",
    Base.metadata,
    Column(
        "paper_id",
        Integer,
        ForeignKey("research_papers.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "topic_id",
        Integer,
        ForeignKey("topics.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

research_diseases = Table(
    "research_diseases",
    Base.metadata,
    Column(
        "paper_id",
        Integer,
        ForeignKey("research_papers.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "disease_id",
        Integer,
        ForeignKey("diseases.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)
