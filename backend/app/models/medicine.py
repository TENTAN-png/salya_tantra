from typing import Any, Optional

from sqlalchemy import JSON, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.associations import disease_medicines, procedure_medicines


class Medicine(Base):
    """Single medicinal substance / Dravya used in Shalya Tantra."""

    __tablename__ = "medicines"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    sanskrit_name: Mapped[str] = mapped_column(
        String(255), nullable=False, index=True
    )
    botanical_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True, index=True
    )
    family: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    english_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    regional_names: Mapped[Optional[Any]] = mapped_column(JSON, nullable=True)
    parts_used: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    rasa: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    guna: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    virya: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    vipaka: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    prabhava: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    karma: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    classical_uses: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    pharmacological_research: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    safety: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    habitat: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    geographical_distribution: Mapped[Optional[str]] = mapped_column(
        String(500), nullable=True
    )
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    diseases = relationship(
        "Disease",
        secondary=disease_medicines,
        back_populates="medicines",
    )
    procedures = relationship(
        "Procedure",
        secondary=procedure_medicines,
        back_populates="medicines",
    )


class Formulation(Base):
    """Compound classical formulation (Yoga / Kalpana)."""

    __tablename__ = "formulations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sanskrit_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    ingredients: Mapped[Optional[Any]] = mapped_column(JSON, nullable=True)
    preparation: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    indications: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    classical_reference: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
