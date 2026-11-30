from typing import Optional

from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.associations import (
    disease_procedures,
    instrument_procedures,
    procedure_medicines,
)


class Procedure(Base):
    """Surgical or parasurgical procedure (Karma) in Shalya Tantra."""

    __tablename__ = "procedures"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sanskrit_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True, index=True
    )
    devanagari: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    indications: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    contraindications: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    historical_context: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    modern_comparison: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    animation_url: Mapped[Optional[str]] = mapped_column(
        String(500), nullable=True
    )

    steps = relationship(
        "ProcedureStep",
        back_populates="procedure",
        cascade="all, delete-orphan",
        order_by="ProcedureStep.step_number",
    )
    instruments = relationship(
        "Instrument",
        secondary=instrument_procedures,
        back_populates="procedures",
    )
    diseases = relationship(
        "Disease",
        secondary=disease_procedures,
        back_populates="procedures",
    )
    medicines = relationship(
        "Medicine",
        secondary=procedure_medicines,
        back_populates="procedures",
    )


class ProcedureStep(Base):
    """Sequential step within a surgical Procedure."""

    __tablename__ = "procedure_steps"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    procedure_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("procedures.id", ondelete="CASCADE"), nullable=False
    )
    step_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    procedure = relationship("Procedure", back_populates="steps")
