from typing import Optional

from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class ClassicalText(Base):
    """Classical Ayurvedic treatise (Samhita)."""

    __tablename__ = "classical_texts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    author: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    period: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    sthanas = relationship(
        "Sthana",
        back_populates="classical_text",
        cascade="all, delete-orphan",
        order_by="Sthana.sort_order",
    )
    topic_references = relationship(
        "TopicReference", back_populates="classical_text"
    )


class Sthana(Base):
    """Major section (Sthana) within a ClassicalText."""

    __tablename__ = "sthanas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    text_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("classical_texts.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    classical_text = relationship("ClassicalText", back_populates="sthanas")
    adhyayas = relationship(
        "Adhyaya",
        back_populates="sthana",
        cascade="all, delete-orphan",
        order_by="Adhyaya.sort_order",
    )


class Adhyaya(Base):
    """Chapter (Adhyaya) within a Sthana."""

    __tablename__ = "adhyayas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    sthana_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("sthanas.id", ondelete="CASCADE"), nullable=False
    )
    number: Mapped[int] = mapped_column(Integer, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    topic_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    sthana = relationship("Sthana", back_populates="adhyayas")
    shlokas = relationship("Shloka", back_populates="adhyaya")


class Shloka(Base):
    """Individual Sanskrit verse (Shloka) with translations and commentary."""

    __tablename__ = "shlokas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    adhyaya_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("adhyayas.id", ondelete="SET NULL"), nullable=True
    )
    verse_number: Mapped[Optional[str]] = mapped_column(
        String(100), nullable=True
    )
    sanskrit_text: Mapped[str] = mapped_column(Text, nullable=False)
    transliteration: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    word_meanings: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    translation_en: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    translation_hi: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    commentary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    adhyaya = relationship("Adhyaya", back_populates="shlokas")
