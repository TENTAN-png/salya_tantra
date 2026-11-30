from typing import Optional

from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.associations import disease_instruments, instrument_procedures


class Instrument(Base):
    """Surgical instrument (Yantra or Shastra) from Shalya Tantra."""

    __tablename__ = "instruments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sanskrit_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True, index=True
    )
    devanagari: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    transliteration: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    material: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    dimensions: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    shape: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    historical_origin: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    modern_equivalent: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    classical_description: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    uses: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    indications: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    model_3d_url: Mapped[Optional[str]] = mapped_column(
        String(500), nullable=True
    )
    is_featured: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )

    images = relationship(
        "InstrumentImage",
        back_populates="instrument",
        cascade="all, delete-orphan",
    )
    procedures = relationship(
        "Procedure",
        secondary=instrument_procedures,
        back_populates="instruments",
    )
    diseases = relationship(
        "Disease",
        secondary=disease_instruments,
        back_populates="instruments",
    )


class InstrumentImage(Base):
    """Visual asset and attribution metadata for an Instrument."""

    __tablename__ = "instrument_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    instrument_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("instruments.id", ondelete="CASCADE"), nullable=False
    )
    image_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    source: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    licence: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    attribution: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    alt_text: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    instrument = relationship("Instrument", back_populates="images")
