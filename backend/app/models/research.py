from typing import Optional

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.associations import research_diseases, research_topics


class ResearchPaper(Base):
    """Peer-reviewed or indexed scientific paper related to Shalya Tantra."""

    __tablename__ = "research_papers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(500), nullable=False, index=True)
    authors: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    journal: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    doi: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    abstract: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    source: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    evidence_grade: Mapped[Optional[str]] = mapped_column(
        String(100), nullable=True
    )
    full_text_url: Mapped[Optional[str]] = mapped_column(
        String(500), nullable=True
    )

    topics = relationship(
        "Topic",
        secondary=research_topics,
        back_populates="research_papers",
    )
    diseases = relationship(
        "Disease",
        secondary=research_diseases,
        back_populates="research_papers",
    )
