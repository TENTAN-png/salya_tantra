from typing import Any, Optional

from sqlalchemy import JSON, Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.associations import (
    disease_instruments,
    disease_medicines,
    disease_procedures,
    research_diseases,
)


class DiseaseCategory(Base):
    """Clinical category for grouping Shalya Tantra diseases."""

    __tablename__ = "disease_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    body_system: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    icon: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    diseases = relationship("Disease", back_populates="category")


class Disease(Base):
    """Surgical disease / Vyadhi described in Shalya Tantra."""

    __tablename__ = "diseases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("disease_categories.id", ondelete="SET NULL"),
        nullable=True,
    )
    sanskrit_name: Mapped[str] = mapped_column(
        String(255), nullable=False, index=True
    )
    devanagari: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    english_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True, index=True
    )
    transliteration: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    definition: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    nirukti: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    nidana: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    samprapti: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    purvarupa: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    rupa: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    lakshana: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    bheda: Mapped[Optional[Any]] = mapped_column(JSON, nullable=True)
    samprapti_ghataka: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    pariksha: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    chikitsa: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    modern_correlation: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    differential_diagnosis: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    sadhya_asadhyata: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    complications: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    pathya_apathya: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_featured: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )

    category = relationship("DiseaseCategory", back_populates="diseases")
    instruments = relationship(
        "Instrument",
        secondary=disease_instruments,
        back_populates="diseases",
    )
    medicines = relationship(
        "Medicine",
        secondary=disease_medicines,
        back_populates="diseases",
    )
    procedures = relationship(
        "Procedure",
        secondary=disease_procedures,
        back_populates="diseases",
    )
    research_papers = relationship(
        "ResearchPaper",
        secondary=research_diseases,
        back_populates="diseases",
    )
