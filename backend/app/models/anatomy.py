from typing import Optional

from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class AnatomySystem(Base):
    """Anatomical system (Sharira Rachana) in Ayurvedic surgical science."""

    __tablename__ = "anatomy_systems"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sanskrit_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    model_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    structures = relationship(
        "AnatomyStructure",
        back_populates="system",
        cascade="all, delete-orphan",
    )


class AnatomyStructure(Base):
    """Specific anatomical structure belonging to an AnatomySystem."""

    __tablename__ = "anatomy_structures"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    system_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("anatomy_systems.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sanskrit_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    clinical_relevance: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    model_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    system = relationship("AnatomySystem", back_populates="structures")


class MarmaPoint(Base):
    """Vital anatomical point (Marma) in Sushruta's surgical anatomy."""

    __tablename__ = "marma_points"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sanskrit_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    devanagari: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    location: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    classification: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    structural_composition: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    clinical_significance: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    injury_description: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    body_region: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    dimension: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
