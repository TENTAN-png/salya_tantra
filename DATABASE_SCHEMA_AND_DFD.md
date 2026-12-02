# SUSHRUTA — Complete Database Schema, ER Model, Relational Schema & DFD Specification

This document provides the complete technical specification of the **SUSHRUTA (Shalya Tantra Knowledge & Surgical Reference Platform)** database, derived directly from the SQLAlchemy ORM models in `backend/app/models/` and API routes in `backend/app/api/routes/`. It is structured so you can directly generate **ER Diagrams**, **Relational Schemas**, and **Data Flow Diagrams (Level 0, Level 1, and Level 2)**.

---

## 1. Architecture & Database Summary

- **Backend Framework:** FastAPI (`backend/app/main.py`)
- **ORM:** SQLAlchemy 2.0 (`backend/app/core/database.py`)
- **Database Engine:** PostgreSQL (`postgresql://postgres:postgres@localhost:5432/sushruta` configured via `DATABASE_URL` in `backend/app/core/config.py` and `backend/.env`)
- **Total Tables:** **36**
  - **29 Entity Tables** across 7 functional domains
  - **7 Many-to-Many (M:N) Association Tables**
- **Initialization & Seeding:** `Base.metadata.create_all(bind=engine)` on FastAPI startup and via `backend/seed/seed_all.py` reading JSON datasets from `backend/seed/data/`.

---

## 2. Complete Data Dictionary (All 36 Tables)

### Domain A: Users & Personalization (5 Tables)

#### 1. `users`
Stores registered user accounts (inherits `TimestampMixin`).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | Primary key |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Display name |
| `email` | `VARCHAR(255)` | `UNIQUE`, `INDEX`, `NOT NULL` | — | Login identifier |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | — | Bcrypt hash |
| `role` | `VARCHAR(50)` | `NOT NULL` | `'student'` | User role |
| `is_active` | `BOOLEAN` | `NOT NULL` | `True` | Account status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | From `TimestampMixin` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | Auto-updated |

#### 2. `bookmarks`
User bookmarks referencing any knowledge entity (polymorphic via `entity_type` + `entity_id`).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `user_id` | `INTEGER` | `FK -> users.id (ON DELETE CASCADE)`, `NOT NULL` | — | Owner |
| `entity_type` | `VARCHAR(100)` | `NOT NULL`, `INDEX` | — | e.g., `'disease'`, `'instrument'`, `'topic'` |
| `entity_id` | `INTEGER` | `NOT NULL`, `INDEX` | — | Target record ID |
| `note` | `TEXT` | `NULL` | — | User study note |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | |

#### 3. `collections`
User-curated study or research collections.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `user_id` | `INTEGER` | `FK -> users.id (ON DELETE CASCADE)`, `NOT NULL` | — | Owner |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Collection title |
| `description` | `TEXT` | `NULL` | — | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | |

#### 4. `collection_items`
Items inside a user `Collection` (polymorphic via `entity_type` + `entity_id`).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `collection_id` | `INTEGER` | `FK -> collections.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent collection |
| `entity_type` | `VARCHAR(100)` | `NOT NULL` | — | Entity kind |
| `entity_id` | `INTEGER` | `NOT NULL` | — | Target record ID |

#### 5. `recent_views`
Tracks recently viewed knowledge entities per user.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `user_id` | `INTEGER` | `FK -> users.id (ON DELETE CASCADE)`, `NOT NULL` | — | Viewer |
| `entity_type` | `VARCHAR(100)` | `NOT NULL` | — | Entity kind |
| `entity_id` | `INTEGER` | `NOT NULL` | — | Target record ID |
| `viewed_at` | `TIMESTAMPTZ` | `NOT NULL` | `now()` | Timestamp |

---

### Domain B: Knowledge Graph & Taxonomy (5 Tables)

#### 6. `categories`
Top-level Shalya Tantra knowledge categories.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Category title |
| `slug` | `VARCHAR(255)` | `UNIQUE`, `INDEX`, `NOT NULL` | — | URL slug |
| `description` | `TEXT` | `NULL` | — | |
| `icon` | `VARCHAR(255)` | `NULL` | — | Icon key |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Display order |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |

#### 7. `topics`
Core Shalya Tantra concepts and knowledge topics.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `category_id` | `INTEGER` | `FK -> categories.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent category |
| `title` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | Topic title |
| `sanskrit_name` | `VARCHAR(255)` | `NULL`, `INDEX` | — | |
| `devanagari` | `VARCHAR(255)` | `NULL` | — | |
| `transliteration` | `VARCHAR(255)` | `NULL` | — | |
| `definition` | `TEXT` | `NULL` | — | |
| `etymology` | `TEXT` | `NULL` | — | |
| `content` | `TEXT` | `NULL` | — | |
| `summary` | `TEXT` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |
| `is_featured` | `BOOLEAN` | `NOT NULL` | `False` | Featured flag |

#### 8. `topic_contents`
Structured ordered content sections belonging to a `Topic`.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `topic_id` | `INTEGER` | `FK -> topics.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent topic |
| `section_type` | `VARCHAR(100)` | `NOT NULL` | — | Section kind |
| `content` | `TEXT` | `NOT NULL` | — | Section body |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Ordering |

#### 9. `topic_relationships`
Directed semantic edges between two `Topic` nodes (self-referential M:N with edge attribute).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `topic_a_id` | `INTEGER` | `FK -> topics.id (ON DELETE CASCADE)`, `NOT NULL` | — | Source topic |
| `topic_b_id` | `INTEGER` | `FK -> topics.id (ON DELETE CASCADE)`, `NOT NULL` | — | Target topic |
| `relationship_type` | `VARCHAR(100)` | `NOT NULL` | — | Edge label |

#### 10. `topic_references`
Classical textual citations linked to a `Topic` and optionally a `ClassicalText`.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `topic_id` | `INTEGER` | `FK -> topics.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent topic |
| `text_id` | `INTEGER` | `FK -> classical_texts.id (ON DELETE SET NULL)`, `NULL` | — | Cited treatise |
| `sthana` | `VARCHAR(255)` | `NULL` | — | Section name |
| `adhyaya` | `VARCHAR(255)` | `NULL` | — | Chapter ref |
| `verse` | `VARCHAR(100)` | `NULL` | — | Verse number |
| `commentary` | `TEXT` | `NULL` | — | |

---

### Domain C: Classical Texts / Samhita Hierarchy (4 Tables)

#### 11. `classical_texts`
Classical Ayurvedic treatises (Samhitas).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | e.g., Sushruta Samhita |
| `author` | `VARCHAR(255)` | `NULL` | — | |
| `period` | `VARCHAR(255)` | `NULL` | — | |
| `description` | `TEXT` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |

#### 12. `sthanas`
Major sections (Sthanas) within a `ClassicalText`.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `text_id` | `INTEGER` | `FK -> classical_texts.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent text |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | e.g., Sutrasthana |
| `description` | `TEXT` | `NULL` | — | |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | |

#### 13. `adhyayas`
Chapters (Adhyayas) within a `Sthana`.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `sthana_id` | `INTEGER` | `FK -> sthanas.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent sthana |
| `number` | `INTEGER` | `NOT NULL` | — | Chapter number |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | Chapter title |
| `topic_summary` | `TEXT` | `NULL` | — | |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | |

#### 14. `shlokas`
Individual Sanskrit verses (Shlokas) with translations and commentary.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `adhyaya_id` | `INTEGER` | `FK -> adhyayas.id (ON DELETE SET NULL)`, `NULL` | — | Parent chapter |
| `verse_number` | `VARCHAR(100)` | `NULL` | — | |
| `sanskrit_text` | `TEXT` | `NOT NULL` | — | Original verse |
| `transliteration` | `TEXT` | `NULL` | — | IAST |
| `word_meanings` | `TEXT` | `NULL` | — | |
| `translation_en` | `TEXT` | `NULL` | — | English |
| `translation_hi` | `TEXT` | `NULL` | — | Hindi |
| `commentary` | `TEXT` | `NULL` | — | |

---

### Domain D: Clinical & Surgical Core (8 Entity Tables)

#### 15. `instruments`
Surgical instruments (Yantra or Shastra).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `sanskrit_name` | `VARCHAR(255)` | `NULL`, `INDEX` | — | |
| `devanagari` | `VARCHAR(255)` | `NULL` | — | |
| `transliteration` | `VARCHAR(255)` | `NULL` | — | |
| `type` | `VARCHAR(100)` | `NULL` | — | Yantra / Shastra |
| `category` | `VARCHAR(100)` | `NULL` | — | Sub-category |
| `description` | `TEXT` | `NULL` | — | |
| `material` | `VARCHAR(255)` | `NULL` | — | |
| `dimensions` | `VARCHAR(255)` | `NULL` | — | |
| `shape` | `VARCHAR(255)` | `NULL` | — | |
| `historical_origin` | `TEXT` | `NULL` | — | |
| `modern_equivalent` | `VARCHAR(255)` | `NULL` | — | |
| `classical_description` | `TEXT` | `NULL` | — | |
| `uses` | `TEXT` | `NULL` | — | |
| `indications` | `TEXT` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |
| `model_3d_url` | `VARCHAR(500)` | `NULL` | — | |
| `is_featured` | `BOOLEAN` | `NOT NULL` | `False` | |

#### 16. `instrument_images`
Visual assets and attribution metadata for an `Instrument`.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `instrument_id` | `INTEGER` | `FK -> instruments.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent instrument |
| `image_type` | `VARCHAR(100)` | `NULL` | — | |
| `url` | `VARCHAR(500)` | `NOT NULL` | — | |
| `source` | `VARCHAR(255)` | `NULL` | — | |
| `licence` | `VARCHAR(255)` | `NULL` | — | |
| `attribution` | `VARCHAR(500)` | `NULL` | — | |
| `alt_text` | `VARCHAR(500)` | `NULL` | — | |

#### 17. `disease_categories`
Clinical categories for grouping Shalya Tantra diseases.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL` | — | |
| `slug` | `VARCHAR(255)` | `UNIQUE`, `INDEX`, `NOT NULL` | — | |
| `description` | `TEXT` | `NULL` | — | |
| `body_system` | `VARCHAR(255)` | `NULL` | — | |
| `icon` | `VARCHAR(255)` | `NULL` | — | |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | |

#### 18. `diseases`
Surgical diseases / Vyadhi described in Shalya Tantra.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `category_id` | `INTEGER` | `FK -> disease_categories.id (ON DELETE SET NULL)`, `NULL` | — | Clinical group |
| `sanskrit_name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `devanagari` | `VARCHAR(255)` | `NULL` | — | |
| `english_name` | `VARCHAR(255)` | `NULL`, `INDEX` | — | |
| `transliteration` | `VARCHAR(255)` | `NULL` | — | |
| `definition` | `TEXT` | `NULL` | — | |
| `nirukti` | `TEXT` | `NULL` | — | Etymology |
| `nidana` | `TEXT` | `NULL` | — | Etiology |
| `samprapti` | `TEXT` | `NULL` | — | Pathogenesis |
| `purvarupa` | `TEXT` | `NULL` | — | Prodromal signs |
| `rupa` | `TEXT` | `NULL` | — | Signs |
| `lakshana` | `TEXT` | `NULL` | — | Symptoms |
| `bheda` | `JSON` | `NULL` | — | Subtypes (JSON) |
| `samprapti_ghataka` | `TEXT` | `NULL` | — | |
| `pariksha` | `TEXT` | `NULL` | — | Examination |
| `chikitsa` | `TEXT` | `NULL` | — | Treatment |
| `modern_correlation` | `TEXT` | `NULL` | — | |
| `differential_diagnosis` | `TEXT` | `NULL` | — | |
| `sadhya_asadhyata` | `TEXT` | `NULL` | — | Prognosis |
| `complications` | `TEXT` | `NULL` | — | |
| `pathya_apathya` | `TEXT` | `NULL` | — | Diet/regimen |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |
| `is_featured` | `BOOLEAN` | `NOT NULL` | `False` | |

#### 19. `procedures`
Surgical or parasurgical procedures (Karma).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `sanskrit_name` | `VARCHAR(255)` | `NULL`, `INDEX` | — | |
| `devanagari` | `VARCHAR(255)` | `NULL` | — | |
| `type` | `VARCHAR(100)` | `NULL` | — | |
| `description` | `TEXT` | `NULL` | — | |
| `indications` | `TEXT` | `NULL` | — | |
| `contraindications` | `TEXT` | `NULL` | — | |
| `historical_context` | `TEXT` | `NULL` | — | |
| `modern_comparison` | `TEXT` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |
| `animation_url` | `VARCHAR(500)` | `NULL` | — | |

#### 20. `procedure_steps`
Sequential ordered steps within a `Procedure`.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `procedure_id` | `INTEGER` | `FK -> procedures.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent procedure |
| `step_number` | `INTEGER` | `NOT NULL` | — | Sequence order |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | Step heading |
| `description` | `TEXT` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |

#### 21. `medicines`
Single medicinal substances (Dravya) used in Shalya Tantra.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `sanskrit_name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `botanical_name` | `VARCHAR(255)` | `NULL`, `INDEX` | — | |
| `family` | `VARCHAR(255)` | `NULL` | — | |
| `english_name` | `VARCHAR(255)` | `NULL` | — | |
| `regional_names` | `JSON` | `NULL` | — | |
| `parts_used` | `VARCHAR(255)` | `NULL` | — | |
| `rasa` | `VARCHAR(255)` | `NULL` | — | |
| `guna` | `VARCHAR(255)` | `NULL` | — | |
| `virya` | `VARCHAR(255)` | `NULL` | — | |
| `vipaka` | `VARCHAR(255)` | `NULL` | — | |
| `prabhava` | `VARCHAR(255)` | `NULL` | — | |
| `karma` | `TEXT` | `NULL` | — | |
| `classical_uses` | `TEXT` | `NULL` | — | |
| `pharmacological_research` | `TEXT` | `NULL` | — | |
| `safety` | `TEXT` | `NULL` | — | |
| `habitat` | `VARCHAR(500)` | `NULL` | — | |
| `geographical_distribution` | `VARCHAR(500)` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |

#### 22. `formulations`
Compound classical formulations (Yoga / Kalpana).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `sanskrit_name` | `VARCHAR(255)` | `NULL` | — | |
| `type` | `VARCHAR(100)` | `NULL` | — | |
| `ingredients` | `JSON` | `NULL` | — | |
| `preparation` | `TEXT` | `NULL` | — | |
| `indications` | `TEXT` | `NULL` | — | |
| `classical_reference` | `TEXT` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |

---

### Domain E: Anatomy & Marma (3 Tables)

#### 23. `anatomy_systems`
Anatomical systems (Sharira Rachana).
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `sanskrit_name` | `VARCHAR(255)` | `NULL` | — | |
| `description` | `TEXT` | `NULL` | — | |
| `icon` | `VARCHAR(255)` | `NULL` | — | |
| `model_url` | `VARCHAR(500)` | `NULL` | — | |

#### 24. `anatomy_structures`
Specific anatomical structures belonging to an `AnatomySystem`.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `system_id` | `INTEGER` | `FK -> anatomy_systems.id (ON DELETE CASCADE)`, `NOT NULL` | — | Parent system |
| `name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `sanskrit_name` | `VARCHAR(255)` | `NULL` | — | |
| `description` | `TEXT` | `NULL` | — | |
| `clinical_relevance` | `TEXT` | `NULL` | — | |
| `model_url` | `VARCHAR(500)` | `NULL` | — | |

#### 25. `marma_points`
Vital anatomical points (Marma) in Sushruta's surgical anatomy.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `sanskrit_name` | `VARCHAR(255)` | `NULL` | — | |
| `devanagari` | `VARCHAR(255)` | `NULL` | — | |
| `location` | `TEXT` | `NULL` | — | |
| `classification` | `VARCHAR(255)` | `NULL` | — | |
| `structural_composition` | `VARCHAR(255)` | `NULL` | — | |
| `clinical_significance` | `TEXT` | `NULL` | — | |
| `injury_description` | `TEXT` | `NULL` | — | |
| `body_region` | `VARCHAR(255)` | `NULL` | — | |
| `dimension` | `VARCHAR(255)` | `NULL` | — | |

---

### Domain F: History, Research & Media (4 Tables)

#### 26. `acharyas`
Historical Acharyas / surgical scholars of Ayurveda.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `name` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | — | |
| `sanskrit_name` | `VARCHAR(255)` | `NULL` | — | |
| `devanagari` | `VARCHAR(255)` | `NULL` | — | |
| `alternative_names` | `VARCHAR(500)` | `NULL` | — | |
| `period` | `VARCHAR(255)` | `NULL` | — | |
| `birthplace` | `VARCHAR(255)` | `NULL` | — | |
| `region` | `VARCHAR(255)` | `NULL` | — | |
| `guru_lineage` | `VARCHAR(500)` | `NULL` | — | |
| `contributions` | `TEXT` | `NULL` | — | |
| `techniques` | `TEXT` | `NULL` | — | |
| `historical_evidence` | `TEXT` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |

#### 27. `timeline_events`
Historical milestones in the evolution of Shalya Tantra.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | |
| `year_start` | `INTEGER` | `NULL` | — | |
| `year_end` | `INTEGER` | `NULL` | — | |
| `era` | `VARCHAR(255)` | `NULL` | — | |
| `description` | `TEXT` | `NULL` | — | |
| `image_url` | `VARCHAR(500)` | `NULL` | — | |
| `acharya_id` | `INTEGER` | `FK -> acharyas.id (ON DELETE SET NULL)`, `NULL` | — | Associated scholar |
| `location` | `VARCHAR(255)` | `NULL` | — | |

#### 28. `research_papers`
Peer-reviewed or indexed scientific papers related to Shalya Tantra.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `title` | `VARCHAR(500)` | `NOT NULL`, `INDEX` | — | |
| `authors` | `VARCHAR(500)` | `NULL` | — | |
| `journal` | `VARCHAR(255)` | `NULL` | — | |
| `year` | `INTEGER` | `NULL` | — | |
| `doi` | `VARCHAR(255)` | `NULL` | — | |
| `abstract` | `TEXT` | `NULL` | — | |
| `source` | `VARCHAR(255)` | `NULL` | — | |
| `url` | `VARCHAR(500)` | `NULL` | — | |
| `evidence_grade` | `VARCHAR(100)` | `NULL` | — | |
| `full_text_url` | `VARCHAR(500)` | `NULL` | — | |

#### 29. `media_items`
Audio, video, illustrations, or diagrams linked to knowledge entities.
| Column | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| `id` | `INTEGER` | `PK`, `INDEX` | Auto-increment | |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | |
| `type` | `VARCHAR(100)` | `NOT NULL` | — | |
| `url` | `VARCHAR(500)` | `NOT NULL` | — | |
| `duration` | `VARCHAR(50)` | `NULL` | — | |
| `transcript` | `TEXT` | `NULL` | — | |
| `caption` | `VARCHAR(500)` | `NULL` | — | |
| `source` | `VARCHAR(255)` | `NULL` | — | |
| `attribution` | `VARCHAR(500)` | `NULL` | — | |
| `licence` | `VARCHAR(255)` | `NULL` | — | |
| `alt_text` | `VARCHAR(500)` | `NULL` | — | |
| `topic_id` | `INTEGER` | `FK -> topics.id (ON DELETE SET NULL)`, `NULL` | — | Optional linked topic |

---

### Domain G: Many-to-Many (M:N) Association Tables (7 Tables)

All 7 junction tables use composite primary keys with `ON DELETE CASCADE` on both foreign keys (`backend/app/models/associations.py`).

| Table | Column 1 (PK, FK) | Column 2 (PK, FK) | Connects |
|---|---|---|---|
| `instrument_procedures` | `instrument_id -> instruments.id` | `procedure_id -> procedures.id` | Instruments ↔ Procedures |
| `disease_instruments` | `disease_id -> diseases.id` | `instrument_id -> instruments.id` | Diseases ↔ Instruments |
| `disease_medicines` | `disease_id -> diseases.id` | `medicine_id -> medicines.id` | Diseases ↔ Medicines |
| `disease_procedures` | `disease_id -> diseases.id` | `procedure_id -> procedures.id` | Diseases ↔ Procedures |
| `procedure_medicines` | `procedure_id -> procedures.id` | `medicine_id -> medicines.id` | Procedures ↔ Medicines |
| `research_topics` | `paper_id -> research_papers.id` | `topic_id -> topics.id` | Research Papers ↔ Topics |
| `research_diseases` | `paper_id -> research_papers.id` | `disease_id -> diseases.id` | Research Papers ↔ Diseases |

---

## 3. Entity-Relationship (ER) Diagram Specification

### Cardinality & Structural Rules
1. **1:N Identifying / Strong-Weak Relationships (`CASCADE`):**
   - `categories` (1) ──< `topics` (N)
   - `topics` (1) ──< `topic_contents` (N)
   - `topics` (1) ──< `topic_references` (N)
   - `classical_texts` (1) ──< `sthanas` (N) ──< `adhyayas` (N)
   - `instruments` (1) ──< `instrument_images` (N)
   - `procedures` (1) ──< `procedure_steps` (N)
   - `anatomy_systems` (1) ──< `anatomy_structures` (N)
   - `users` (1) ──< `bookmarks` (N)
   - `users` (1) ──< `collections` (N) ──< `collection_items` (N)
   - `users` (1) ──< `recent_views` (N)
2. **1:N Optional Relationships (`SET NULL`):**
   - `classical_texts` (1) ──o< `topic_references` (N)
   - `adhyayas` (1) ──o< `shlokas` (N)
   - `disease_categories` (1) ──o< `diseases` (N)
   - `topics` (1) ──o< `media_items` (N)
   - `acharyas` (1) ──o< `timeline_events` (N)
3. **M:N Relationships:**
   - `diseases` (M) ── (N) `instruments` via `disease_instruments`
   - `diseases` (M) ── (N) `medicines` via `disease_medicines`
   - `diseases` (M) ── (N) `procedures` via `disease_procedures`
   - `instruments` (M) ── (N) `procedures` via `instrument_procedures`
   - `procedures` (M) ── (N) `medicines` via `procedure_medicines`
   - `research_papers` (M) ── (N) `topics` via `research_topics`
   - `research_papers` (M) ── (N) `diseases` via `research_diseases`
4. **Self-Referential M:N:**
   - `topics` (M) ── (N) `topics` via `topic_relationships` (`topic_a_id`, `topic_b_id`, `relationship_type`)
5. **Standalone Entities (No FK):**
   - `marma_points`, `formulations`

### Mermaid ER Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKMARKS : creates
    USERS ||--o{ COLLECTIONS : owns
    USERS ||--o{ RECENT_VIEWS : logs
    COLLECTIONS ||--o{ COLLECTION_ITEMS : contains

    CATEGORIES ||--o{ TOPICS : groups
    TOPICS ||--o{ TOPIC_CONTENTS : has_sections
    TOPICS ||--o{ TOPIC_REFERENCES : cites
    TOPICS ||--o{ MEDIA_ITEMS : links_media
    TOPICS ||--o{ TOPIC_RELATIONSHIPS : source_of
    TOPICS ||--o{ TOPIC_RELATIONSHIPS : target_of

    CLASSICAL_TEXTS ||--o{ STHANAS : divided_into
    CLASSICAL_TEXTS ||--o{ TOPIC_REFERENCES : referenced_by
    STHANAS ||--o{ ADHYAYAS : contains
    ADHYAYAS ||--o{ SHLOKAS : includes

    DISEASE_CATEGORIES ||--o{ DISEASES : classifies
    INSTRUMENTS ||--o{ INSTRUMENT_IMAGES : has_assets
    PROCEDURES ||--o{ PROCEDURE_STEPS : consists_of

    DISEASES }o--o{ INSTRUMENTS : disease_instruments
    DISEASES }o--o{ MEDICINES : disease_medicines
    DISEASES }o--o{ PROCEDURES : disease_procedures
    INSTRUMENTS }o--o{ PROCEDURES : instrument_procedures
    PROCEDURES }o--o{ MEDICINES : procedure_medicines
    RESEARCH_PAPERS }o--o{ TOPICS : research_topics
    RESEARCH_PAPERS }o--o{ DISEASES : research_diseases

    ANATOMY_SYSTEMS ||--o{ ANATOMY_STRUCTURES : contains
    ACHARYAS ||--o{ TIMELINE_EVENTS : featured_in
```

---

## 4. Relational Schema Notation

Below is the standard **Elmasri & Navathe relational schema** format (`**PK**` = Primary Key, `*FK*` = Foreign Key):

- **USERS** (**id**, name, email [UQ], password_hash, role, is_active, created_at, updated_at)
- **BOOKMARKS** (**id**, *user_id* → USERS.id, entity_type, entity_id, note, created_at)
- **COLLECTIONS** (**id**, *user_id* → USERS.id, name, description, created_at)
- **COLLECTION_ITEMS** (**id**, *collection_id* → COLLECTIONS.id, entity_type, entity_id)
- **RECENT_VIEWS** (**id**, *user_id* → USERS.id, entity_type, entity_id, viewed_at)
- **CATEGORIES** (**id**, name, slug [UQ], description, icon, sort_order, image_url)
- **TOPICS** (**id**, *category_id* → CATEGORIES.id, title, sanskrit_name, devanagari, transliteration, definition, etymology, content, summary, image_url, is_featured)
- **TOPIC_CONTENTS** (**id**, *topic_id* → TOPICS.id, section_type, content, sort_order)
- **TOPIC_RELATIONSHIPS** (**id**, *topic_a_id* → TOPICS.id, *topic_b_id* → TOPICS.id, relationship_type)
- **TOPIC_REFERENCES** (**id**, *topic_id* → TOPICS.id, *text_id* → CLASSICAL_TEXTS.id, sthana, adhyaya, verse, commentary)
- **CLASSICAL_TEXTS** (**id**, name, author, period, description, image_url)
- **STHANAS** (**id**, *text_id* → CLASSICAL_TEXTS.id, name, description, sort_order)
- **ADHYAYAS** (**id**, *sthana_id* → STHANAS.id, number, name, topic_summary, sort_order)
- **SHLOKAS** (**id**, *adhyaya_id* → ADHYAYAS.id, verse_number, sanskrit_text, transliteration, word_meanings, translation_en, translation_hi, commentary)
- **INSTRUMENTS** (**id**, name, sanskrit_name, devanagari, transliteration, type, category, description, material, dimensions, shape, historical_origin, modern_equivalent, classical_description, uses, indications, image_url, model_3d_url, is_featured)
- **INSTRUMENT_IMAGES** (**id**, *instrument_id* → INSTRUMENTS.id, image_type, url, source, licence, attribution, alt_text)
- **DISEASE_CATEGORIES** (**id**, name, slug [UQ], description, body_system, icon, sort_order)
- **DISEASES** (**id**, *category_id* → DISEASE_CATEGORIES.id, sanskrit_name, devanagari, english_name, transliteration, definition, nirukti, nidana, samprapti, purvarupa, rupa, lakshana, bheda, samprapti_ghataka, pariksha, chikitsa, modern_correlation, differential_diagnosis, sadhya_asadhyata, complications, pathya_apathya, image_url, is_featured)
- **PROCEDURES** (**id**, name, sanskrit_name, devanagari, type, description, indications, contraindications, historical_context, modern_comparison, image_url, animation_url)
- **PROCEDURE_STEPS** (**id**, *procedure_id* → PROCEDURES.id, step_number, title, description, image_url)
- **MEDICINES** (**id**, sanskrit_name, botanical_name, family, english_name, regional_names, parts_used, rasa, guna, virya, vipaka, prabhava, karma, classical_uses, pharmacological_research, safety, habitat, geographical_distribution, image_url)
- **FORMULATIONS** (**id**, name, sanskrit_name, type, ingredients, preparation, indications, classical_reference, image_url)
- **ANATOMY_SYSTEMS** (**id**, name, sanskrit_name, description, icon, model_url)
- **ANATOMY_STRUCTURES** (**id**, *system_id* → ANATOMY_SYSTEMS.id, name, sanskrit_name, description, clinical_relevance, model_url)
- **MARMA_POINTS** (**id**, name, sanskrit_name, devanagari, location, classification, structural_composition, clinical_significance, injury_description, body_region, dimension)
- **ACHARYAS** (**id**, name, sanskrit_name, devanagari, alternative_names, period, birthplace, region, guru_lineage, contributions, techniques, historical_evidence, image_url)
- **TIMELINE_EVENTS** (**id**, title, year_start, year_end, era, description, image_url, *acharya_id* → ACHARYAS.id, location)
- **RESEARCH_PAPERS** (**id**, title, authors, journal, year, doi, abstract, source, url, evidence_grade, full_text_url)
- **MEDIA_ITEMS** (**id**, title, type, url, duration, transcript, caption, source, attribution, licence, alt_text, *topic_id* → TOPICS.id)
- **INSTRUMENT_PROCEDURES** (***instrument_id*** → INSTRUMENTS.id, ***procedure_id*** → PROCEDURES.id)
- **DISEASE_INSTRUMENTS** (***disease_id*** → DISEASES.id, ***instrument_id*** → INSTRUMENTS.id)
- **DISEASE_MEDICINES** (***disease_id*** → DISEASES.id, ***medicine_id*** → MEDICINES.id)
- **DISEASE_PROCEDURES** (***disease_id*** → DISEASES.id, ***procedure_id*** → PROCEDURES.id)
- **PROCEDURE_MEDICINES** (***procedure_id*** → PROCEDURES.id, ***medicine_id*** → MEDICINES.id)
- **RESEARCH_TOPICS** (***paper_id*** → RESEARCH_PAPERS.id, ***topic_id*** → TOPICS.id)
- **RESEARCH_DISEASES** (***paper_id*** → RESEARCH_PAPERS.id, ***disease_id*** → DISEASES.id)

> **PostgreSQL Notes:** All `INTEGER` PKs map to `SERIAL` / `INTEGER GENERATED BY DEFAULT AS IDENTITY`, `DateTime(timezone=True)` maps to `TIMESTAMPTZ`, and `JSON` (`diseases.bheda`, `medicines.regional_names`, `formulations.ingredients`) maps to `JSON` or `JSONB`.

---

## 5. Data Flow Diagrams (DFD) Specification

### External Entities
- **E1: Student / Practitioner** — Browses texts, diseases, instruments, procedures, medicines, anatomy, timeline, research; authenticates and manages bookmarks/collections.
- **E2: Data Seeder / Admin (`seed_all.py`)** — Populates and updates the database from curated JSON datasets (`backend/seed/data/*.json`).
- **E3: Static Media / Image Assets** — Wikimedia/local image manifests (`wikimedia_images.json`, frontend static assets).

### Data Stores
- **D1: Auth & User Store** (`users`)
- **D2: Knowledge & Samhita Store** (`categories`, `topics`, `topic_contents`, `topic_relationships`, `topic_references`, `classical_texts`, `sthanas`, `adhyayas`, `shlokas`)
- **D3: Clinical & Surgical Store** (`instruments`, `instrument_images`, `disease_categories`, `diseases`, `procedures`, `procedure_steps`, `medicines`, `formulations`, `anatomy_systems`, `anatomy_structures`, `marma_points`, `acharyas`, `timeline_events`, `research_papers`, `media_items`, + 7 M:N tables)
- **D4: Personalization Store** (`bookmarks`, `collections`, `collection_items`, `recent_views`)
- **D5: Seed JSON & Media Manifests** (`backend/seed/data/*.json`)

---

### Level 0 DFD (Context Diagram)

```mermaid
flowchart LR
    E1["Student / Practitioner"] -->|"Auth credentials, search queries, filters, bookmark/collection actions"| P0(("0.0\nSUSHRUTA\nPlatform"))
    P0 -->|"JWT token, Shlokas, Disease/Procedure/Instrument details, Knowledge Graph, Maps"| E1
    E2["Admin / Seed Pipeline"] -->|"Curated JSON datasets & image manifests"| P0
    P0 -->|"Seed status & record counts"| E2
```

---

### Level 1 DFD (System Processes)

```mermaid
flowchart TB
    E1["Student / Practitioner"]
    E2["Admin / Seeder"]

    P1(("1.0\nAuthentication &\nSession Mgmt"))
    P2(("2.0\nKnowledge & Samhita\nBrowsing"))
    P3(("3.0\nClinical & Surgical\nExploration"))
    P4(("4.0\nGlobal Search &\nKnowledge Graph"))
    P5(("5.0\nPersonalization &\nStudy Workspace"))
    P6(("6.0\nDatabase Seeding &\nMedia Resolution"))

    D1[("D1: users")]
    D2[("D2: Knowledge & Texts")]
    D3[("D3: Clinical & Surgical")]
    D4[("D4: Personalization")]
    D5[("D5: Seed JSON Files")]

    E1 -->|"Register / Login"| P1
    P1 -->|"Read/Write User"| D1
    P1 -->|"JWT Token & Profile"| E1

    E1 -->|"Topic/Text/Shloka request"| P2
    D2 -->|"Texts, Sthanas, Adhyayas, Shlokas, Topics"| P2
    P2 -->|"Formatted Classical Content"| E1

    E1 -->|"Disease/Instrument/Procedure/Medicine/Anatomy queries"| P3
    D3 -->|"Clinical records & M:N cross-links"| P3
    P3 -->|"Details, Compare, Quiz, Map Data"| E1

    E1 -->|"Keyword / Graph query"| P4
    D2 -->|"Topic nodes & edges"| P4
    D3 -->|"Cross-domain entities"| P4
    P4 -->|"Ranked results & Graph JSON"| E1

    E1 -->|"Bookmark, Collection, Recent View (JWT)"| P5
    P1 -->|"Verified User ID"| P5
    P5 -->|"Read/Write"| D4
    P5 -->|"Saved study items"| E1

    E2 -->|"Run seed_all.py"| P6
    D5 -->|"JSON entities & image URLs"| P6
    P6 -->|"Upsert records"| D2
    P6 -->|"Upsert records"| D3
```

---

### Level 2 DFD — Key Subprocess Breakdown

#### Level 2 for Process `1.0` (Authentication & Session Management)
- `1.1` **Register User** (`POST /api/auth/register`): Validates payload → hashes password with bcrypt → inserts into `D1 (users)` → returns user profile.
- `1.2` **Login & Issue JWT** (`POST /api/auth/login`): Fetches user from `D1 (users)` → verifies password hash → signs HS256 JWT token → returns `Token`.
- `1.3` **Resolve Current User** (`GET /api/auth/me` & `deps.get_current_user`): Decodes JWT → validates user active status in `D1` → injects `User` into protected routes (`5.0`).

#### Level 2 for Process `3.0` (Clinical & Surgical Exploration)
- `3.1` **Disease Explorer** (`GET /api/diseases/`, `/categories`, `/index/az`, `/{id}`): Reads `diseases`, `disease_categories`, and M:N links (`disease_instruments`, `disease_procedures`, `disease_medicines`, `research_diseases`) from `D3`.
- `3.2` **Instrument Studio, Compare & Quiz** (`GET /api/instruments/`, `/featured`, `/compare`, `/quiz`, `/{id}`): Reads `instruments`, `instrument_images`, and `instrument_procedures` from `D3`.
- `3.3` **Procedure & Rhinoplasty Walkthrough** (`GET /api/procedures/`, `/{id}`, `/rhinoplasty/stages`): Reads `procedures`, ordered `procedure_steps`, and M:N links (`procedure_medicines`, `instrument_procedures`).
- `3.4` **Dravya & Distribution Explorer** (`GET /api/medicines/`, `/formulations`, `/{id}`): Reads `medicines` (including `geographical_distribution` for India map) and `formulations`.
- `3.5` **Anatomy, Marma & History** (`GET /api/anatomy/*`, `/acharyas/*`, `/timeline/`, `/research/*`): Reads `anatomy_systems`, `anatomy_structures`, `marma_points`, `acharyas`, `timeline_events`, and `research_papers`.

#### Level 2 for Process `5.0` (Personalization & Study Workspace)
- `5.1` **Manage Bookmarks** (`GET/POST /api/bookmarks/`, `DELETE /api/bookmarks/{id}`): Authenticated via `1.3` → reads/writes `D4 (bookmarks)`.
- `5.2` **Manage Collections** (`GET/POST /api/bookmarks/collections`, `POST .../items`): Reads/writes `D4 (collections, collection_items)`.
- `5.3` **Track Recent Views** (`GET /api/bookmarks/recent`): Logs and retrieves recently accessed `(entity_type, entity_id)` records from `D4 (recent_views)`.
