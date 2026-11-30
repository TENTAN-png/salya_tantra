from typing import Optional

from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.associations import research_topics


class Category(Base):
    """Top-level Shalya Tantra knowledge category."""

    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    topics = relationship(
        "Topic",
        back_populates="category",
        cascade="all, delete-orphan",
    )


class Topic(Base):
    """Core Shalya Tantra concept or knowledge topic."""

    __tablename__ = "topics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("categories.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    sanskrit_name: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True, index=True
    )
    devanagari: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    transliteration: Mapped[Optional[str]] = mapped_column(
        String(255), nullable=True
    )
    definition: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    etymology: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    content: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_featured: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )

    category = relationship("Category", back_populates="topics")
    contents = relationship(
        "TopicContent",
        back_populates="topic",
        cascade="all, delete-orphan",
        order_by="TopicContent.sort_order",
    )
    references = relationship(
        "TopicReference",
        back_populates="topic",
        cascade="all, delete-orphan",
    )
    media_items = relationship("MediaItem", back_populates="topic")
    research_papers = relationship(
        "ResearchPaper",
        secondary=research_topics,
        back_populates="topics",
    )
    outgoing_relationships = relationship(
        "TopicRelationship",
        foreign_keys="TopicRelationship.topic_a_id",
        back_populates="topic_a",
        cascade="all, delete-orphan",
    )
    incoming_relationships = relationship(
        "TopicRelationship",
        foreign_keys="TopicRelationship.topic_b_id",
        back_populates="topic_b",
        cascade="all, delete-orphan",
    )


class TopicContent(Base):
    """Structured section content belonging to a Topic."""

    __tablename__ = "topic_contents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    topic_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("topics.id", ondelete="CASCADE"), nullable=False
    )
    section_type: Mapped[str] = mapped_column(String(100), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    topic = relationship("Topic", back_populates="contents")


class TopicRelationship(Base):
    """Directed semantic relationship between two Topics."""

    __tablename__ = "topic_relationships"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    topic_a_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("topics.id", ondelete="CASCADE"), nullable=False
    )
    topic_b_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("topics.id", ondelete="CASCADE"), nullable=False
    )
    relationship_type: Mapped[str] = mapped_column(String(100), nullable=False)

    topic_a = relationship(
        "Topic",
        foreign_keys=[topic_a_id],
        back_populates="outgoing_relationships",
    )
    topic_b = relationship(
        "Topic",
        foreign_keys=[topic_b_id],
        back_populates="incoming_relationships",
    )


class TopicReference(Base):
    """Classical textual citation linked to a Topic."""

    __tablename__ = "topic_references"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    topic_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("topics.id", ondelete="CASCADE"), nullable=False
    )
    text_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("classical_texts.id", ondelete="SET NULL"),
        nullable=True,
    )
    sthana: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    adhyaya: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    verse: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    commentary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    topic = relationship("Topic", back_populates="references")
    classical_text = relationship(
        "ClassicalText", back_populates="topic_references"
    )
