from typing import Optional

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Acharya(Base):
    """Historical Acharya / surgical scholar of Ayurveda."""

    __tablename__ = "acharyas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sanskrit_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    devanagari: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    alternative_names: Mapped[Optional[str]] = mapped_column(
        String(500), nullable=True
    )
    period: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    birthplace: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    region: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    guru_lineage: Mapped[Optional[str]] = mapped_column(
        String(500), nullable=True
    )
    contributions: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    techniques: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    historical_evidence: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    timeline_events = relationship("TimelineEvent", back_populates="acharya")
