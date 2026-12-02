# SUSHRUTA — Complete A-to-Z Project Documentation

**SUSHRUTA (Shalya Tantra Digital Knowledge & Surgical Research Explorer)** is a full-stack academic encyclopedia, 3D surgical instrument studio, clinical cross-reference platform, and relational DBMS showcase dedicated to **Shalya Tantra** — the classical surgical discipline of Ayurveda rooted in the *Sushruta Samhita*.

This document provides an exhaustive, end-to-end (**A to Z**) technical reference covering the **methodology, data extraction & curation pipelines, tools & techniques, system architecture, security model, database design, backend APIs, frontend modules, 3D WebGL & GeoJSON visualization internals, and deployment/operations**.

> **Companion Technical Documents:**
> - **[DATABASE_SCHEMA_AND_DFD.md](file:///C:/Users/Tentan/OneDrive/Desktop/salya/DATABASE_SCHEMA_AND_DFD.md)** — Complete 36-table Data Dictionary, ER Diagram (Mermaid + cardinalities), Elmasri & Navathe Relational Schema, and Level 0 / Level 1 / Level 2 DFDs.
> - **[SUSHRUTA_DBMS_Synopsis_2026.md](file:///C:/Users/Tentan/OneDrive/Desktop/salya/SUSHRUTA_DBMS_Synopsis_2026.md)** — Academic DBMS Synopsis.
> - **[backend/README.md](file:///C:/Users/Tentan/OneDrive/Desktop/salya/backend/README.md)** — PostgreSQL database inspection commands (`pgAdmin 4` & `psql`).

---

## Table of Contents

1. [Project Vision & Domain Scope](#1-project-vision--domain-scope)
2. [Engineering & DBMS Methodology](#2-engineering--dbms-methodology)
3. [Data Extraction, Curation & Ingestion Pipeline](#3-data-extraction-curation--ingestion-pipeline)
4. [Tools, Frameworks & Technical Stack](#4-tools-frameworks--technical-stack)
5. [System Architecture & Runtime Data Flow](#5-system-architecture--runtime-data-flow)
6. [Database Architecture & Hybrid RDBMS/JSON Design](#6-database-architecture--hybrid-rdbmsjson-design)
7. [Security, Authentication & Session Management](#7-security-authentication--session-management)
8. [Backend Modules & Complete REST API Reference](#8-backend-modules--complete-rest-api-reference)
9. [Frontend Architecture, Routing & State Management](#9-frontend-architecture-routing--state-management)
10. [Feature-by-Feature Deep Dive (A to Z)](#10-feature-by-feature-deep-dive-a-to-z)
11. [3D WebGL, GeoJSON Mapping & Media Catalog Internals](#11-3d-webgl-geojson-mapping--media-catalog-internals)
12. [Complete Repository Directory Map](#12-complete-repository-directory-map)
13. [Installation, Configuration, PostgreSQL Migration & Verification](#13-installation-configuration-postgresql-migration--verification)
14. [Troubleshooting & Operational Notes](#14-troubleshooting--operational-notes)

---

## 1. Project Vision & Domain Scope

### 1.1 Problem Statement
Classical Ayurvedic surgical literature (*Shalya Tantra*) spans thousands of Sanskrit verses (*Shlokas*), specialized surgical instruments (*101 Yantras* and *20 Shastras*), eight fundamental surgical techniques (*Ashtavidha Shastra Karma*), complex pathological descriptions (*Vyadhi*), botanical materia medica (*Dravya* & *Yoga*), vital anatomical landmarks (*107 Marma* points), and centuries of scholarly commentary (*Dalhana*, *Gayadasa*, *Chakrapani*). Historically, this knowledge has been fragmented across:
- Physical print editions and non-searchable scanned PDFs;
- Isolated Sanskrit verse repositories lacking clinical cross-links;
- Static 2D line drawings without interactive 3D spatial understanding;
- Disconnected modern clinical trials (PubMed, CTRI, AYUSH) without direct mapping to classical *Sushruta Samhita* references.

### 1.2 Solution Overview
**SUSHRUTA** unifies all of these domains into a **single normalized 36-table relational database** exposed via a **FastAPI** backend and explored through a **React 19 + TypeScript + Three.js** single-page application. Every entity—whether a surgical instrument, a disease, a procedure, a medicinal plant, a classical verse, or a modern research paper—is cross-linked so users can traverse from a Sanskrit *Shloka* directly to the *Shastra* used, the *Karma* performed, the *Vyadhi* treated, and the *Dravya* prescribed.

### 1.3 Core Educational & Academic Principles
- **Classical Fidelity:** Preserves Devanagari script, IAST transliteration, *Padaccheda* (word-by-word breakdown), and English/Hindi translations alongside traditional *Purvakarma–Pradhanakarma–Paschatkarma* surgical structure.
- **Evidence Transparency:** Clearly separates classical textual attribution from modern peer-reviewed clinical evidence (`evidence_grade`, `doi`, `url` in `research_papers`).
- **Academic Safety:** Includes explicit educational disclaimers noting that historical surgical descriptions and reconstructions are strictly for academic and historical study.

---

## 2. Engineering & DBMS Methodology

SUSHRUTA follows a **five-phase software engineering and database design methodology**:

### Phase 1: Conceptual Modeling & Domain Decomposition
The domain was analyzed to identify distinct entity types and their natural hierarchies:
1. **Literature Hierarchy:** `ClassicalText` (Grantha) → `Sthana` (Section) → `Adhyaya` (Chapter) → `Shloka` (Verse).
2. **Knowledge Taxonomy:** `Category` → `Topic` → `TopicContent` (ordered sections) + `TopicReference` (citations) + `TopicRelationship` (semantic graph edges).
3. **Clinical & Surgical Triad:** `Disease` ↔ `Procedure` ↔ `Instrument` ↔ `Medicine`, augmented by `DiseaseCategory`, `ProcedureStep`, `InstrumentImage`, and `Formulation`.
4. **Anatomical Subdomain:** `AnatomySystem` → `AnatomyStructure` + standalone `MarmaPoint`.
5. **Historical & Evidence Subdomain:** `Acharya` → `TimelineEvent`, `ResearchPaper`, and `MediaItem`.
6. **Personalization Subdomain:** `User` → `Bookmark`, `Collection` → `CollectionItem`, and `RecentView`.

### Phase 2: Relational Normalization (1NF → 2NF → 3NF)
- **First Normal Form (1NF):** Atomic scalar columns for all core attributes; multi-valued relationships (e.g., an instrument having multiple archival images or a procedure having multiple sequential steps) are separated into `instrument_images` and `procedure_steps`.
- **Second Normal Form (2NF):** Every non-key attribute in composite-key tables (all 7 M:N association tables) depends on the full composite key `(fk_a, fk_b)`.
- **Third Normal Form (3NF):** Transitive dependencies are eliminated—for example, `diseases.category_id` references `disease_categories.id` rather than repeating `body_system` and category descriptions on every disease row; `adhyayas.sthana_id` references `sthanas.id`, which references `classical_texts.id`.
- **Referential Integrity Rules:**
  - Strong ownership hierarchies use `ON DELETE CASCADE` (e.g., deleting a `ClassicalText` cascades to its `Sthanas` and `Adhyayas`; deleting a `User` cascades to `bookmarks`, `collections`, and `recent_views`).
  - Historical or cross-referenced optional links use `ON DELETE SET NULL` (e.g., `shlokas.adhyaya_id`, `diseases.category_id`, `timeline_events.acharya_id`, `media_items.topic_id`, `topic_references.text_id`).

### Phase 3: Hybrid RDBMS + Semi-Structured JSON Design
Rather than over-normalizing variable-schema nested arrays that are always read alongside their parent record, SQLAlchemy `JSON` columns (which map cleanly to `JSON`/`JSONB` in PostgreSQL) are used for:
- `diseases.bheda` — variable lists/objects of disease subtypes;
- `medicines.regional_names` — multilingual/regional vernacular plant name maps;
- `formulations.ingredients` — structured ingredient & proportion lists.

### Phase 4: Contract-First API & Modular Routing
- **Pydantic v2 Schemas (`backend/app/schemas/`):** Separate input/create schemas from response schemas so sensitive fields (e.g., `users.password_hash`) are never serialized to clients.
- **Dynamic Router Discovery (`backend/app/main.py`):** `include_all_routers()` inspects `app.api.routes` at startup using `pkgutil.iter_modules`, eliminating manual router registration boilerplate and ensuring consistent `/api/<module>` mounting.

### Phase 5: Progressive Frontend Delivery & Caching
- **Route-Level Code Splitting:** `React.lazy()` splits all 25+ pages into separate JS chunks so heavy modules (such as the Three.js 3D viewer) are only downloaded when visited.
- **Declarative Query Caching:** TanStack Query manages loading/error states, deduplicates concurrent requests, and caches responses for 5 minutes (`staleTime`).

---

## 3. Data Extraction, Curation & Ingestion Pipeline

A core strength of SUSHRUTA is its **reproducible, multi-source data extraction and seeding pipeline**. All structured domain data originates in curated JSON datasets under `backend/seed/data/` and static catalogs under `frontend/src/data/`, which are ingested into the relational database by `backend/seed/seed_all.py`.

### 3.1 Structured JSON Datasets (`backend/seed/data/`)
The repository contains **14 primary seed JSON files** with the following verified record counts:

| Seed File | Records | Target Table(s) | Extraction & Curation Scope |
|---|---|---|---|
| `categories.json` | 20 | `categories` | Core Shalya Tantra thematic slugs (`history`, `samhita`, `trividha`, `ashtavidha`, `marma`, `para-surgical`, etc.) |
| `topics.json` | 12 | `topics` | Conceptual encyclopedia entries with Sanskrit names, Devanagari, IAST, etymology, and summaries |
| `classical_texts.json` | 11 | `classical_texts`, `sthanas`, `adhyayas` | Hierarchical treatise metadata (*Sushruta Samhita*, *Charaka*, *Ashtanga Hridaya*, etc.) with nested Sthana & Adhyaya trees |
| `shlokas.json` | 14 | `shlokas` | Sanskrit verses with `verse_number`, `sanskrit_text`, `transliteration`, `word_meanings`, `translation_en`, `translation_hi`, `commentary` |
| `instruments.json` | 15 | `instruments` | *Yantras* and *Shastras* with material, dimensions, shape, historical origin, modern surgical equivalents, and indications |
| `diseases.json` | 8 | `diseases` | Major Shalya *Vyadhis* (*Bhagandara*, *Arsha*, *Ashmari*, *Dushta Vrana*, *Nadi Vrana*, *Vidradhi*, *Bhagna*, *Granthi & Arbuda*) |
| `procedures.json` | 16 | `procedures`, `procedure_steps` | *Ashtavidha Shastra Karma* (*Chedana*, *Bhedana*, *Lekhana*, *Vedhana*, *Eshana*, *Aharana*, *Visravana*, *Sivana*) + parasurgical (*Kshara*, *Agnikarma*, *Jalaukavacharana*) |
| `medicines.json` | 10 | `medicines` | Key surgical *Dravyas* (*Apamarga*, *Snuhi*, *Haridra*, *Jati*, *Triphala*, *Nimba*, *Tila*, *Manjishtha*, *Guggulu*, *Yashtimadhu*) |
| `anatomy_systems.json` | 4 | `anatomy_systems` | Classical *Sharira Rachana* systems |
| `marma_points.json` | 6 | `marma_points` | Representative *Marma* vital points with anatomical location, structural composition, and injury prognosis |
| `acharyas.json` | 10 | `acharyas` | Historical scholars (*Sushruta*, *Dhanvantari*, *Dalhana*, *Gayadasa*, *Vagbhata*, *Bhoja*, *Sharangadhara*, etc.) |
| `timeline.json` | 5 | `timeline_events` | Chronological milestones in ancient and early-modern Indian surgery |
| `research_papers.json` | 3 | `research_papers` | Indexed modern clinical studies with DOI, journal, year, abstract, and evidence grade |
| `wikimedia_images.json` | 6 buckets | `media_items` + entity `image_url` | Categorized Wikimedia Commons / Wellcome Collection archival image manifest |

### 3.2 How Archival & Visual Data Was Extracted
Visual assets in SUSHRUTA come from **four curated extraction streams**:

1. **Wikimedia Commons & Museum Archive Extraction (`wikimedia_images.json` → `frontend/public/images/archive/`):**
   - Archival plates and manuscript folios were sourced from **Wikimedia Commons**, **Wellcome Collection (London)**, **Bodleian Library**, and **LACMA**.
   - Each entry in `wikimedia_images.json` stores `title`, `local_url`, `remote_url`, `source_page`, `license`, and `query` bucket (`manuscripts`, `anatomy`, `rhinoplasty`, `instruments`, etc.).
   - Files are downloaded and cached locally under `frontend/public/images/archive/` with deterministic content-hashed filenames (e.g., `manuscripts_14fe05fa60.jpg`, `instruments_0dd7798f27.jpg`) so the application works **100% offline** without broken external hotlinks.

2. **Historical Surgical Plate Extraction (`frontend/src/data/procedure_images.json` → `frontend/public/images/procedures/`):**
   - Organized by surgical category prefixes: `proc_operation_*`, `proc_bandhana_*`, `proc_agni_*`, `proc_aharana_*`, `proc_eshana_*`, `proc_jalauka_*`, `proc_rhinoplasty_*`, `proc_sivana_*`, `proc_vedhana_*`.
   - `backend/app/core/image_catalog.py` (`get_procedure_gallery()`) merges procedure-specific plates with general surgical engravings and bandaging illustrations, deduplicating by URL and preserving `license`, `credit`, and `source_page`.

3. **Instrument Plates, Reliefs & Scholar Portraits (`frontend/public/images/instrument-plates/` & `acharyas/`):**
   - High-resolution `.webp` plates for individual *Yantras* and *Shastras* (e.g., `vriddhipatra-shastra.webp`, `mandalagra-shastra.webp`, `svastika-yantra.webp`, `nadi-yantra.webp`) indexed in `instrument_plates.json` and `instrument_reliefs.json`.
   - Scholar portraits (`bhoja.webp`, `dalhana.webp`, `gayadasa.webp`, `sharangadhara.webp`) indexed in `acharya_images.json`.

4. **Geospatial Data Extraction (`frontend/public/data/india_states.geojson` & `southAsiaMap.ts`):**
   - State and Union Territory boundaries of India—explicitly verified to include the **complete Jammu & Kashmir** region—are stored as a clean local GeoJSON file (`india_states.geojson`), replacing external tile/Mapbox dependencies.

### 3.3 The 12-Step Idempotent Seeding Pipeline (`backend/seed/seed_all.py`)
When `python -m seed.seed_all` runs, it executes the following deterministic sequence inside a SQLAlchemy session:
1. **Schema Creation:** Calls `Base.metadata.create_all(bind=engine)` to ensure all 36 tables exist.
2. **Categories Upsert:** Loads `categories.json` (keyed by `slug`) and ensures core filter slugs (`history`, `samhita`, `trividha`, `ashtavidha`, `marma`, `para-surgical`) exist.
3. **Topics Upsert:** Loads `topics.json`, resolves `category_slug` → `category_id`, and upserts by `title`.
4. **Instruments Upsert:** Loads `instruments.json` and upserts by `name`.
5. **Diseases Upsert:** Loads `diseases.json` and upserts by `sanskrit_name`.
6. **Nested Classical Texts Tree:** Loads `classical_texts.json`, assigns fallback archival manuscript images via `pick_image("manuscripts", idx)`, and recursively upserts `ClassicalText` → `Sthana` → `Adhyaya`.
7. **Shloka Resolution & Linking:** Loads `shlokas.json`, resolves `(ClassicalText.name, Sthana.name, Adhyaya.number)` to `adhyaya_id`, filters keys against `Shloka.__table__.columns`, and upserts by `verse_number`.
8. **Media Archive Population:** Seeds `media_items` from `load_image_manifest()` with full Wikimedia Commons attribution.
9. **Procedures & Auto-Generated 3-Phase Steps:** Loads `procedures.json` and automatically generates canonical 3-step *Purvakarma*, *Pradhanakarma*, and *Paschatkarma* `ProcedureStep` rows if a procedure has no steps yet.
10. **Medicines, Acharyas, Anatomy, Marma, Research & Timeline:** Upserts `medicines.json` by `sanskrit_name` and seeds `acharyas.json`, `anatomy_systems.json`, `marma_points.json`, `research_papers.json`, and `timeline.json`.
11. **M:N Relationship Wiring:**
    - `proc_inst_links` → populates `instrument_procedures` (e.g., *Chedana Karma* ↔ *Vriddhipatra*, *Mandalagra*, *Karapatra*, *Ardhadhara*).
    - `dis_links` → populates `disease_procedures`, `disease_instruments`, and `disease_medicines` for all 8 core *Vyadhis*.
    - Links core wound-healing *Dravyas* (*Haridra*, *Nimba*, *Triphala*, *Tila*) to procedures (`procedure_medicines`).
    - Links `ResearchPaper` records to `Topic` (`research_topics`) and `Disease` (`research_diseases`).
12. **Commit & Close:** Commits the transaction and closes the session cleanly.

---

## 4. Tools, Frameworks & Technical Stack

### 4.1 Backend Technologies (`backend/requirements.txt`)
| Package | Version | Purpose & Technical Role |
|---|---|---|
| `fastapi` | `0.115.6` | ASGI web framework with automatic OpenAPI 3.1 / Swagger UI (`/docs`) and dependency injection |
| `uvicorn[standard]` | `0.34.0` | Lightning-fast ASGI server with `uvloop`/watchfiles reload support |
| `sqlalchemy` | `2.0.36` | Modern typed ORM (`Mapped`, `mapped_column`), connection pooling (`pool_pre_ping=True`), eager loading (`joinedload`) |
| `alembic` | `1.14.0` | Database schema migration engine (`backend/alembic/`) |
| `pydantic` | `2.10.0` | Runtime type validation and JSON serialization |
| `pydantic-settings` | `2.6.0` | `.env` configuration management (`SettingsConfigDict`) |
| `python-jose[cryptography]` | `3.3.0` | `HS256` JWT token encoding/decoding |
| `passlib[bcrypt]` | `1.7.4` | Salted bcrypt password hashing |
| `python-multipart` | `0.0.9` | Form data parsing for OAuth2 `/api/auth/login` |
| `psycopg2-binary` | `2.9.10` | PostgreSQL C-extension DB-API 2.0 driver (`postgresql://`) |

### 4.2 Frontend Technologies (`frontend/package.json`)
| Package | Version | Purpose & Technical Role |
|---|---|---|
| `react` / `react-dom` | `^19.3.1` | Concurrent React 19 UI rendering with `Suspense` and `lazy()` |
| `typescript` | `~7.0.2` | Compile-time type safety across components, hooks, and static catalogs |
| `vite` | `^8.4.0` | ESBuild/Rollup-based dev server and bundler with `/api` proxy |
| `@tailwindcss/vite` | Tailwind v4 | Zero-runtime CSS utility engine |
| `react-router-dom` | `^7.18.7` | Declarative client-side routing across 25+ views |
| `@tanstack/react-query` | `^5.108.4` | Async server-state caching, deduplication, and background refresh |
| `three` | `^0.187.0` | WebGL 3D rendering engine |
| `@react-three/fiber` | `^9.8.2` | Declarative React renderer for Three.js |
| `@react-three/drei` | `^10.7.9` | OrbitControls, lighting, and camera helpers for 3D scenes |
| `recharts` | `^3.11.2` | Responsive SVG data visualization charts |
| `framer-motion` | `^14.14.0` | Smooth UI transitions and interactive motion choreography |
| `lucide-react` | `^1.83.0` | Consistent vector iconography |
| `oxlint` | `^1.94.0` | Ultra-fast Rust-based static linter |

---

## 5. System Architecture & Runtime Data Flow

### 5.1 High-Level Component Diagram
```text
┌──────────────────────────────────────────────────────────────────────────┐
│                        Browser (React 19 SPA)                            │
│  ┌──────────────┐  ┌──────────────────┐  ┌────────────────────────────┐  │
│  │ React Router │  │ TanStack Query   │  │ Three.js / SVG GeoJSON     │  │
│  │ (25+ Pages)  │  │ (5m Cache)       │  │ (3D Instruments & India)   │  │
│  └──────┬───────┘  └────────┬─────────┘  └─────────────┬──────────────┘  │
└─────────┼───────────────────┼──────────────────────────┼─────────────────┘
          │                   │ Vite Dev Proxy (/api -> :8000)
          ▼                   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                     FastAPI Application (backend/app/main.py)            │
│  ┌──────────────┐  ┌──────────────────┐  ┌────────────────────────────┐  │
│  │ CORSMiddleware│ │ 16 Auto-Mounted  │  │ Security (JWT + Bcrypt)    │  │
│  │              │  │ API Routers      │  │ Image Catalog Resolver     │  │
│  └──────────────┘  └────────┬─────────┘  └────────────────────────────┘  │
└─────────────────────────────┼────────────────────────────────────────────┘
                              │ SQLAlchemy 2.0 SessionLocal (get_db)
                              ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                     PostgreSQL (`sushruta` via DATABASE_URL)               │
│       36 Normalized Tables (29 Entity Tables + 7 M:N Junction Tables)    │
└──────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Application Startup Lifespan (`backend/app/main.py`)
1. `import app.models` registers all 36 SQLAlchemy table definitions onto `Base.metadata`.
2. FastAPI's `@asynccontextmanager async def lifespan(_: FastAPI)` executes `Base.metadata.create_all(bind=engine)` before serving requests.
3. `CORSMiddleware` is attached (`allow_origins=["*"]`, `allow_credentials=True`).
4. `include_all_routers(app)` walks `app.api.routes` and mounts each module's `router` under `settings.API_V1_PREFIX` (`/api`).
5. `GET /` serves the health/identity payload `{"name": "SUSHRUTA", "status": "running"}`.

---

## 6. Database Architecture & Hybrid RDBMS/JSON Design

The database layer is implemented in `backend/app/core/database.py` and `backend/app/core/config.py`:

- **Configuration (`Settings`):**
  - `PROJECT_NAME`: `"SUSHRUTA"`
  - `API_V1_PREFIX`: `"/api"`
  - `DATABASE_URL`: Defaults to `"postgresql://postgres:postgres@localhost:5432/sushruta"`, overridden automatically by `backend/.env` or environment variables.
  - `ACCESS_TOKEN_EXPIRE_MINUTES`: `1440` (24 hours).
- **Engine Configuration:**
  - `connect_args` defaults to `{}` for PostgreSQL connections (`check_same_thread` is skipped).
  - `pool_pre_ping=True` validates pooled connections before checkout to prevent stale-connection errors.
- **Session Lifecycle (`get_db()`):**
  - Generator dependency yielding a `SessionLocal(autocommit=False, autoflush=False)` session per request and closing it in `finally`.

> **Complete Schema Reference:** All 36 tables, column types, indexes, `CASCADE`/`SET NULL` rules, ER diagrams, relational schema notation, and Level 0/1/2 DFDs are documented in **[DATABASE_SCHEMA_AND_DFD.md](file:///C:/Users/Tentan/OneDrive/Desktop/salya/DATABASE_SCHEMA_AND_DFD.md)**.

---

## 7. Security, Authentication & Session Management

Implemented in `backend/app/core/security.py` and `backend/app/api/routes/auth.py`:

1. **Password Hashing:** `CryptContext(schemes=["bcrypt"], deprecated="auto")` hashes user passwords on registration (`POST /api/auth/register`) and verifies them on login (`POST /api/auth/login`).
2. **JWT Token Issuance:** `create_access_token()` signs payloads containing `{"sub": ..., "exp": ...}` using `HS256` and `settings.SECRET_KEY`.
3. **Protected Route Enforcement:**
   - `oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")` extracts Bearer tokens.
   - `get_current_user()` decodes the token, resolves the `User` by numeric `id` or `email`, and rejects missing/inactive accounts (`401` / `403`).
   - Protected personalization endpoints (`/api/bookmarks/*`) require a valid authenticated `User`.

---

## 8. Backend Modules & Complete REST API Reference

Every route module under `backend/app/api/routes/` is documented below:

| Module | Endpoint | Method | Description |
|---|---|---|---|
| **auth.py** | `/api/auth/register` | `POST` | Register a new student/practitioner account |
| | `/api/auth/login` | `POST` | Authenticate and receive a Bearer JWT `Token` |
| | `/api/auth/me` | `GET` | Return the currently authenticated user's profile |
| **bookmarks.py** | `/api/bookmarks/` | `GET`, `POST` | List or create polymorphic entity bookmarks |
| | `/api/bookmarks/{bookmark_id}` | `DELETE` | Remove a user bookmark |
| | `/api/bookmarks/collections` | `GET`, `POST` | List or create user study collections |
| | `/api/bookmarks/collections/...` | `POST` | Add entity items to a collection |
| | `/api/bookmarks/recent` | `GET` | Retrieve recently viewed entities |
| **knowledge.py** | `/api/knowledge/stats` | `GET` | Live counts across 9 core tables for Home dashboard |
| | `/api/knowledge/topics` | `GET` | Paginated, searchable, category-filtered topics |
| | `/api/knowledge/topics/{topic_id}` | `GET` | Detailed topic payload with references & disclaimer |
| | `/api/knowledge/acharyas` | `GET` | Paginated scholars list with region/search filtering |
| | `/api/knowledge/graph` | `GET` | Full node-edge JSON graph of Instruments, Procedures, Diseases, Medicines, Acharyas |
| **topics.py** | `/api/topics/` | `GET` | List topics |
| | `/api/topics/categories` | `GET` | List all knowledge categories |
| | `/api/topics/categories/{slug}` | `GET` | Topics within a specific category slug |
| | `/api/topics/featured` | `GET` | Featured topics |
| | `/api/topics/{topic_id}` | `GET` | Topic detail with `TopicContent`, `TopicReference`, and `MediaItem` |
| **texts.py** | `/api/texts/` | `GET` | List all `ClassicalText` treatises |
| | `/api/texts/{text_id}` | `GET` | Treatise detail with ordered `Sthanas` |
| | `/api/texts/{text_id}/sthanas/{sthana_id}` | `GET` | Sthana detail with ordered `Adhyayas` |
| | `/api/texts/shlokas/search` | `GET` | Search `Shlokas` across Sanskrit, IAST, English, Hindi |
| | `/api/texts/shlokas/{shloka_id}` | `GET` | Full verse detail with commentary |
| **frontend_compat.py** | `/api/samhita/granthas` | `GET` | Samhita treatise list formatted for SamhitaPage |
| | `/api/samhita/chapters` | `GET` | Chapter list filtered by Grantha/Sthana |
| | `/api/samhita/shlokas` | `GET` | Verses formatted for `ShlokaViewer` |
| | `/api/samhita/manuscripts` | `GET` | Digitized manuscript folios (Wellcome, Bodleian, LACMA) |
| | `/api/rhinoplasty/stages` | `GET` | 5 historical stages of *Nasa Sandhana* (Sutrasthana Ch. 16) |
| **instruments.py** | `/api/instruments/` | `GET` | Filterable *Yantra* & *Shastra* catalog |
| | `/api/instruments/featured` | `GET` | Featured surgical instruments |
| | `/api/instruments/compare` | `GET` | Side-by-side comparison of 2+ instruments + M:N relations |
| | `/api/instruments/quiz` | `GET` | Randomized 4-option multiple-choice identification quiz |
| | `/api/instruments/{instrument_id}` | `GET` | Detailed instrument profile with images, procedures, diseases |
| **procedures.py** | `/api/procedures/` | `GET` | List surgical & parasurgical procedures (*Karma*) |
| | `/api/procedures/{procedure_id}` | `GET` | Procedure detail with ordered `ProcedureStep` list & M:N links |
| **diseases.py** | `/api/diseases/` | `GET` | Filterable list of *Vyadhis* |
| | `/api/diseases/categories` | `GET` | Clinical disease categories |
| | `/api/diseases/index/az` | `GET` | Alphabetical A–Z disease index |
| | `/api/diseases/{disease_id}` | `GET` | Complete *Nidana–Samprapti–Lakshana–Chikitsa* + linked tools/drugs |
| **medicines.py** | `/api/medicines/` | `GET` | List medicinal *Dravyas* |
| | `/api/medicines/{medicine_id}` | `GET` | Full *Rasapanchaka*, habitat, distribution, safety & M:N links |
| | `/api/medicines/formulations` | `GET` | List compound *Yoga* / *Kalpana* formulations |
| | `/api/medicines/formulations/{id}` | `GET` | Formulation ingredients, preparation, indications |
| **anatomy.py** | `/api/anatomy/systems` | `GET` | List *Sharira Rachana* systems |
| | `/api/anatomy/systems/{system_id}` | `GET` | System detail with child `AnatomyStructure` records |
| | `/api/anatomy/structures/{structure_id}` | `GET` | Anatomical structure clinical relevance |
| | `/api/anatomy/marma` | `GET` | Filterable *Marma* vital points |
| | `/api/anatomy/marma/{marma_id}` | `GET` | Individual *Marma* classification & injury prognosis |
| **acharyas.py** | `/api/acharyas/` | `GET` | List historical Acharyas |
| | `/api/acharyas/{acharya_id}` | `GET` | Acharya biography, lineage, techniques, timeline events |
| **timeline.py** | `/api/timeline/` | `GET` | Chronological surgical history milestones |
| **research.py** | `/api/research/`, `/papers` | `GET` | Indexed peer-reviewed research papers |
| | `/api/research/trials` | `GET` | Clinical trial records |
| | `/api/research/papers/{id}`, `/{id}` | `GET` | Full paper abstract, DOI, evidence grade, linked topics/diseases |
| **media.py** | `/api/media/`, `/{media_id}` | `GET` | Media items with source, license, and attribution |
| **search.py** | `/api/search/` | `GET` | Unified global search across Topics, Instruments, Procedures, Diseases, Medicines, Shlokas, Acharyas |

---

## 9. Frontend Architecture, Routing & State Management

### 9.1 Application Shell (`frontend/src/App.tsx`)
- **`QueryClientProvider`:** Configures global TanStack Query defaults (`staleTime: 5 * 60 * 1000`, `gcTime: 15 * 60 * 1000`, `retry: 1`, `refetchOnWindowFocus: false`).
- **`PageErrorBoundary`:** React class error boundary catching render/runtime exceptions per route and offering a one-click `Retry` recovery button without crashing the layout shell.
- **`Suspense` + `LoadingSpinner`:** Displays a full-page loading indicator while lazy-loaded route chunks resolve.
- **`Layout` (`components/layout/Layout.tsx`):** Combines `Header`, `Sidebar`, `Breadcrumb`, main content viewport, and `Footer`.

### 9.2 Complete Frontend Route Table
| Path | Page Module | Primary Data Source(s) |
|---|---|---|
| `/` | `HomePage` | `/api/knowledge/stats`, featured entities |
| `/knowledge` | `KnowledgePage` | `/api/knowledge/topics`, `/api/topics/categories` |
| `/samhita` | `SamhitaPage` | `/api/samhita/granthas`, `/chapters`, `/shlokas`, `/manuscripts` |
| `/procedures` | `ProceduresPage` | `/api/procedures/` |
| `/procedures/:slug` | `ProcedureDetailPage` | `/api/procedures/{id}`, `procedure_images.json` |
| `/instruments` | `InstrumentsPage` | `/api/instruments/`, `instrument_plates.json` |
| `/instruments/compare` | `InstrumentComparePage` | `/api/instruments/compare` |
| `/instruments/plate/:slug` | `InstrumentPlatePage` | `instrumentPlates.ts`, `instrument_plates.json` |
| `/instruments/:slug` | `InstrumentDetailPage` | `/api/instruments/{id}`, `ThreeDViewer` |
| `/rhinoplasty` | `RhinoplastyPage` | `/api/rhinoplasty/stages` |
| `/diseases` | `DiseasesPage` | `/api/diseases/`, `/categories`, `/index/az` |
| `/diseases/:slug` | `DiseaseDetailPage` | `/api/diseases/{id}`, `clinicalEncyclopedia.ts` |
| `/plants` | `PlantsPage` | `/api/medicines/`, `dravyaCatalog.ts` |
| `/plants/origins` | `DravyaOriginsPage` | `/api/medicines/`, `india_states.geojson` |
| `/plants/:slug` | `DravyaDetailPage` | `/api/medicines/{id}`, `dravya_profiles.json` |
| `/formulations` | `FormulationsPage` | `/api/medicines/formulations`, `formulationCatalog.ts` |
| `/formulations/ingredients/:ingredient` | `FormulationIngredientPage` | Filtered formulations by ingredient |
| `/formulations/:slug` | `FormulationDetailPage` | `/api/medicines/formulations/{id}`, `FormulationBodyMap` |
| `/acharyas` | `AcharyasPage` | `/api/acharyas/`, `acharyaImages.ts` |
| `/acharyas/:slug` | `AcharyaDetailPage` | `/api/acharyas/{id}` |
| `/heritage` | `HeritageAtlasPage` | `/api/acharyas/`, `HeritageMap`, `india_states.geojson` |
| `/relations` | `KnowledgeGraphPage` | `/api/knowledge/graph` |
| `/research` | `ResearchPage` | `/api/research/papers`, `/trials` |
| `/glossary` | `GlossaryPage` | `/api/topics/`, Sanskrit surgical terms |
| `/multimedia` | `MultimediaPage` | `/api/media/` |
| `/bookmarks` | `BookmarksPage` | `/api/bookmarks/*`, `localStorage` |

---

## 10. Feature-by-Feature Deep Dive (A to Z)

### A — Acharyas & Lineage Explorer (`/acharyas`, `/acharyas/:slug`)
- Displays historical surgical masters (*Sushruta*, *Dhanvantari*, *Dalhana*, *Gayadasa*, *Vagbhata*, *Bhoja*, *Sharangadhara*, etc.).
- Splits semicolon-delimited `contributions` and comma-delimited `alternative_names` into structured badges and lists (`knowledge.py` & `acharyas.py`).
- Links each scholar to their geographical origin on the Heritage Atlas and their `TimelineEvent` milestones.

### B — Bookmarks, Collections & Personal Study Notes (`/bookmarks`)
- Authenticated users can bookmark any entity (`entity_type` + `entity_id`), organize items into named `Collection` folders, and inspect `RecentView` history.
- Supports client-side `localStorage` study notes (`sushruta_note_<id>`) for instant offline annotation alongside server-persisted bookmarks.

### C — Comparative Surgical Instrument Studio (`/instruments/compare`)
- Allows users to select 2 or more *Yantras* or *Shastras* and inspect them side by side across standardized attributes: `instrument_type`, `subcategory`, `material`, `dimensions_classical`, `shape`, `modern_equivalent`, `primary_uses`, and `historical_reference`.
- Backed by `GET /api/instruments/compare?ids=...` (`instruments.py`), preserving user-selected ordering and eager-loading `images`, `procedures`, and `diseases`.

### D — Disease (*Vyadhi*) Encyclopedia & A–Z Index (`/diseases`, `/diseases/:slug`)
- Full Ayurvedic surgical pathology workflow: *Nirukti* (etymology), *Nidana* (etiology), *Samprapti* (pathogenesis), *Purvarupa* (prodromal signs), *Rupa/Lakshana* (clinical features), *Bheda* (JSON subtypes), *Pariksha* (examination), *Chikitsa* (management), *Sadhya-Asadhyata* (prognosis), *Pathya-Apathya* (diet/regimen), and modern clinical correlation.
- Cross-links each disease to recommended `Procedure`s, `Instrument`s, `Medicine`s, and `ResearchPaper`s via the 4 disease M:N tables.

### E — Evidence & Modern Research Integration (`/research`)
- Aggregates peer-reviewed AYUSH, PubMed, and CTRI studies (`research_papers`).
- Displays `authors`, `journal`, `year`, `doi`, `evidence_grade`, `abstract`, and direct `full_text_url` links, linked to `topics` and `diseases`.

### F — Formulations (*Yoga* / *Kalpana*) & Body Target Mapping (`/formulations`)
- Catalogs compound classical formulations (*Triphala Kwatha*, *Jatyadi Taila*, *Kshara Sutra*, etc.) with JSON `ingredients`, `preparation` methods, `indications`, and `classical_reference`.
- Includes ingredient-level reverse lookup (`/formulations/ingredients/:ingredient`) and `FormulationBodyMap.tsx` visual targeting.

### G — Global Cross-Domain Search (`/api/search/`)
- Single-query `ILIKE` search (`search.py`) spanning 7 models simultaneously: `Topic`, `Instrument`, `Procedure`, `Disease`, `Medicine`, `Shloka`, and `Acharya`.
- Returns normalized result cards with `entity_type`, `title`, `sanskrit_title`, truncated `snippet`, `counts_by_type`, and direct navigable frontend `url` paths.

### H — Heritage Atlas & Geographical Origins (`/heritage`, `/plants/origins`)
- Visualizes where classical *Acharyas* practiced and where medicinal *Dravyas* grow across India.
- Uses `HeritageMap.tsx` and `india_states.geojson` with custom SVG projection (see Section 11.2).

### I — Instrument Identification Quiz (`/api/instruments/quiz`)
- Dynamically generates multiple-choice questions from the `instruments` table: picks random target instruments, samples 3 unique distractors, shuffles options, and returns `question`, `description`, `image_url`, `options`, and `correct_answer`.

### K — Knowledge Graph (`/relations`)
- Interactive DBMS visualization backed by `GET /api/knowledge/graph`.
- Serializes live SQL M:N joins into `nodes` (`instrument`, `procedure`, `disease`, `medicine`, `acharya`) and typed `edges` (`USED_IN`, `TREATED_WITH_INSTRUMENT`, `MANAGED_BY`, `USES_DRAVYA`, `TREATED_WITH_DRAVYA`), accompanied by live summary counts.

### M — *Marma* & *Sharira Rachana* Anatomy (`/api/anatomy/*`)
- Documents classical anatomical systems (`anatomy_systems`), detailed structures (`anatomy_structures`), and vital surgical danger zones (`marma_points` with `classification`, `structural_composition`, `dimension`, and `injury_description`).

### N — *Nasa Sandhana* (Classical Rhinoplasty) (`/rhinoplasty`)
- Presents the 5 historical stages from *Sushruta Samhita, Sutrasthana Ch. 16* (`GET /api/rhinoplasty/stages`):
  1. *Purvakarma: Leaf Template Measurement (Patra Pramana)*
  2. *Pedicled Cheek Flap Elevation (Ganda Mamsa Utkarshanam)*
  3. *Scarification & Flap Rotation (Lekhana & Sandhana)*
  4. *Nasal Nostril Stenting (Nadi Prayoga)*
  5. *Paschatkarma: Hemostasis & Medicated Bandaging*

### P — Procedures & *Ashtavidha Shastra Karma* (`/procedures`, `/procedures/:slug`)
- Covers all 8 classical surgical operations (*Chedana*, *Bhedana*, *Lekhana*, *Vedhana*, *Eshana*, *Aharana*, *Visravana*, *Sivana*) and parasurgical therapies (*Kshara Karma*, *Agnikarma*, *Jalaukavacharana*).
- Each procedure renders ordered `ProcedureStep` stages (*Purvakarma*, *Pradhanakarma*, *Paschatkarma*), `ProcedureGallery.tsx` historical plates, contraindications, and modern surgical comparisons.

### S — *Samhita* & Digitized Manuscript Explorer (`/samhita`)
- Hierarchical drill-down from `ClassicalText` → `Sthana` → `Adhyaya` → `Shloka`.
- `ShlokaViewer.tsx` renders Devanagari text, IAST transliteration, *Padaccheda* word meanings, English/Hindi translations, and classical commentary.
- Includes the **Digitized Manuscript Explorer** (`/api/samhita/manuscripts`) showcasing digitized folios from Wellcome Collection, Bodleian Library (*Bower Manuscript*), and LACMA.

---

## 11. 3D WebGL, GeoJSON Mapping & Media Catalog Internals

### 11.1 Procedural 3D Instrument Viewer (`ThreeDViewer.tsx` & `ArticulatedInstrument.tsx`)
- Built with `@react-three/fiber`, `@react-three/drei`, and `three`.
- Renders interactive 3D surgical instruments with `OrbitControls` (drag to rotate, scroll to zoom), studio lighting, and configurable metallic finishes (*Tamra* copper, *Steel*, *Loha* iron).
- `ArticulatedInstrument.tsx` models articulated/hinged *Yantras* (e.g., *Svastika* and *Sandamsha* forceps) and cutting *Shastras* (*Vriddhipatra*, *Mandalagra*) with kinetic animation previews.

### 11.2 Self-Contained India GeoJSON Map (`india_states.geojson` & `HeritageMap.tsx`)
- Replaces third-party Mapbox tiles with a local GeoJSON feature collection (`frontend/public/data/india_states.geojson`) containing all Indian states and Union Territories—including the complete Jammu & Kashmir boundary.
- `southAsiaMap.ts` projects `(longitude, latitude)` coordinates to responsive SVG viewport coordinates and plots interactive markers for *Acharya* birthplaces and *Dravya* habitats.

### 11.3 Resilient Image Catalog (`backend/app/core/image_catalog.py`)
- `_load_json_or_scan()` attempts to read `wikimedia_images.json` or `procedure_images.json` first.
- If a manifest is missing or empty, it automatically scans `frontend/public/images/archive/` or `frontend/public/images/procedures/` on disk and synthesizes metadata entries on the fly, guaranteeing zero broken image links.

---

## 12. Complete Repository Directory Map

### Backend Files (`backend/`)
- `app/main.py` — FastAPI app factory, lifespan, CORS, router auto-discovery
- `app/core/config.py`, `database.py`, `security.py`, `image_catalog.py` — Core infrastructure
- `app/models/` — `__init__.py`, `base.py`, `associations.py`, `user.py`, `topic.py`, `text.py`, `instrument.py`, `disease.py`, `procedure.py`, `medicine.py`, `anatomy.py`, `acharya.py`, `timeline.py`, `research.py`, `media.py`, `bookmark.py`
- `app/schemas/` — Matching Pydantic v2 schemas for all 14 domains
- `app/api/routes/` — 16 route modules (`acharyas.py`, `anatomy.py`, `auth.py`, `bookmarks.py`, `diseases.py`, `frontend_compat.py`, `instruments.py`, `knowledge.py`, `media.py`, `medicines.py`, `procedures.py`, `research.py`, `search.py`, `texts.py`, `timeline.py`, `topics.py`)
- `seed/seed_all.py` & `seed/data/*.json` — Idempotent database seeder and 14 JSON datasets

### Frontend Files (`frontend/src/`)
- `App.tsx`, `main.tsx` — Entry point, routing, React Query setup
- `pages/` — 25 page components (`HomePage.tsx` through `SamhitaPage.tsx`)
- `components/layout/` — `Layout.tsx`, `Header.tsx`, `Sidebar.tsx`, `Breadcrumb.tsx`, `Footer.tsx`
- `components/ui/` — `Badge.tsx`, `EmptyState.tsx`, `FilterBar.tsx`, `KnowledgeCard.tsx`, `LoadingSpinner.tsx`, `SearchBar.tsx`, `SectionHeader.tsx`
- `components/viewer/` — `ArticulatedInstrument.tsx`, `ClinicalStudy.tsx`, `DravyaPhotoCard.tsx`, `FormulationBodyMap.tsx`, `HeritageMap.tsx`, `ProcedureGallery.tsx`, `ShlokaViewer.tsx`, `ThreeDViewer.tsx`
- `data/` — Static catalogs (`acharyaImages.ts`, `clinicalEncyclopedia.ts`, `dravyaCatalog.ts`, `formulationCatalog.ts`, `instrumentContext.ts`, `instrumentMechanisms.ts`, `instrumentPlates.ts`, `procedureImages.ts`, `southAsiaMap.ts`, and `.json` counterparts)

---

## 13. Installation, Configuration, PostgreSQL Migration & Verification

### 13.1 Running with PostgreSQL
1. Ensure PostgreSQL is running locally (port `5432`) and create the `sushruta` database.
2. Configure `backend/.env` with your PostgreSQL credentials:
   ```env
   DATABASE_URL=postgresql://postgres:<your_password>@localhost:5432/sushruta
   SECRET_KEY=<your-secret-key>
   ```
3. Install dependencies, initialize/seed all 36 tables, and start the backend & frontend:
   ```powershell
   # 1. Backend
   cd C:\Users\Tentan\OneDrive\Desktop\salya\backend
   python -m pip install -r requirements.txt
   python -m seed.seed_all
   uvicorn app.main:app --reload --port 8000

   # 2. Frontend (new terminal)
   cd C:\Users\Tentan\OneDrive\Desktop\salya\frontend
   npm install
   npm run dev
   ```
- Frontend: `http://localhost:5173`
- Backend API & Swagger UI: `http://localhost:8000/docs`

### 13.2 Inspecting Tables in PostgreSQL
- **GUI (pgAdmin 4):** Open **pgAdmin 4** → `Servers` → `PostgreSQL` → `Databases` → `sushruta` → `Schemas` → `public` → `Tables`.
- **CLI (`psql`):** Run `\c sushruta` then `\dt` to list all 36 tables.

### 13.3 Build & Lint Verification
```powershell
cd C:\Users\Tentan\OneDrive\Desktop\salya\frontend
npm run lint     # Runs oxlint across TypeScript/React sources
npm run build    # Runs tsc -b && vite build
```

---

## 14. Troubleshooting & Operational Notes

| Symptom | Cause | Resolution |
|---|---|---|
| `ModuleNotFoundError: No module named 'psycopg2'` | Active Python environment (e.g., Anaconda `(base)`) lacks `psycopg2-binary` | Run `python -m pip install psycopg2-binary` in that same terminal |
| `connection to server at "localhost", port 5432 failed` | PostgreSQL service is not running or wrong password in `backend/.env` | Start PostgreSQL service and verify `DATABASE_URL` in `backend/.env` |
| Frontend `/api/*` requests fail in dev | Backend Uvicorn server is not running on port `8000` | Start `uvicorn app.main:app --reload --port 8000` inside `backend\` |
| Missing tables in a fresh PostgreSQL DB | `seed_all.py` or FastAPI startup has not run yet | Run `python -m seed.seed_all` from `backend\` |
| GitHub push blocked (`GH013`) | Secret/token present in tracked files | Keep `.env` and token files in `.gitignore`; never commit credentials |

---

## 15. Complete Seed Data Schemas & Clinical Cross-Reference Mappings

This section documents the exact structure of the 14 JSON datasets in `backend/seed/data/` and how `backend/seed/seed_all.py` extracts, validates, and wires them into the relational database.

### 15.1 Seed Dataset Inventory & Key Fields

1. **`categories.json` (20 records → `categories`)**
   - Natural key: `slug` (unique).
   - Fields: `name`, `slug`, `description`, `icon`, `sort_order`, `image_url`.
   - Guaranteed filter slugs enforced by `seed_all.py`: `history` (*History & Origins*), `samhita` (*Sushruta Samhita*), `trividha` (*Trividha Karma*), `ashtavidha` (*Ashtavidha Karma*), `marma` (*Marma Sharira*), `para-surgical` (*Para-Surgical*).

2. **`topics.json` (12 records → `topics`)**
   - Natural key: `title`.
   - Foreign key resolution: `category_slug` is popped from the JSON object and resolved against `existing_cats[cat_slug].id` (falling back to `default_cat_id` if absent).
   - Fields: `title`, `sanskrit_name`, `devanagari`, `transliteration`, `definition`, `etymology`, `content`, `summary`, `image_url`, `is_featured`.

3. **`classical_texts.json` (11 records → `classical_texts`, `sthanas`, `adhyayas`)**
   - Natural key: `ClassicalText.name` → `Sthana.name` → `Adhyaya.number`.
   - Nested structure: Each treatise object contains a `sthanas` array; each `sthana` object contains an `adhyayas` array.
   - Image fallback: If `image_url` is missing or starts with `/images/texts`, `seed_all.py` assigns `pick_image("manuscripts", idx_t)`.

4. **`shlokas.json` (14 records → `shlokas`)**
   - Natural key: `verse_number`.
   - Hierarchical resolution: Joins `Adhyaya` → `Sthana` → `ClassicalText` matching `(text_name, sthana, adhyaya_number)` to populate `adhyaya_id`.
   - Column sanitization: Filters JSON keys against `{c.name for c in Shloka.__table__.columns}` before constructing `Shloka(**filtered)`.
   - Fields: `verse_number`, `sanskrit_text`, `transliteration`, `word_meanings`, `translation_en`, `translation_hi`, `commentary`.

5. **`instruments.json` (15 records → `instruments`)**
   - Natural key: `name`.
   - Fields: `name`, `sanskrit_name`, `devanagari`, `transliteration`, `type` (*Yantra* / *Shastra*), `category`, `description`, `material`, `dimensions`, `shape`, `historical_origin`, `modern_equivalent`, `classical_description`, `uses`, `indications`, `image_url`, `model_3d_url`, `is_featured`.

6. **`diseases.json` (8 records → `diseases`)**
   - Natural key: `sanskrit_name`.
   - Hybrid JSON field: `bheda` stores structured classification subtypes.
   - Clinical fields: `devanagari`, `english_name`, `transliteration`, `definition`, `nirukti`, `nidana`, `samprapti`, `purvarupa`, `rupa`, `lakshana`, `samprapti_ghataka`, `pariksha`, `chikitsa`, `modern_correlation`, `differential_diagnosis`, `sadhya_asadhyata`, `complications`, `pathya_apathya`, `image_url`, `is_featured`.

7. **`procedures.json` (16 records → `procedures`, `procedure_steps`)**
   - Natural key: `name`.
   - Auto-generated workflow steps: For any `Procedure` with no existing `ProcedureStep` rows, `seed_all.py` creates three canonical surgical phases:
     - Step 1: `Purvakarma (Pre-operative Preparation)`
     - Step 2: `Pradhanakarma (<procedure.name>)`
     - Step 3: `Paschatkarma (Post-operative Care)` (Triphala/Nimba cleansing, *Vrana Ropana* dressing, monitoring).

8. **`medicines.json` (10 records → `medicines`)**
   - Natural key: `sanskrit_name`.
   - Hybrid JSON field: `regional_names`.
   - Pharmacological (*Dravyaguna*) fields: `botanical_name`, `family`, `english_name`, `parts_used`, `rasa`, `guna`, `virya`, `vipaka`, `prabhava`, `karma`, `classical_uses`, `pharmacological_research`, `safety`, `habitat`, `geographical_distribution`, `image_url`.

9. **`anatomy_systems.json` (4 records → `anatomy_systems`) & `marma_points.json` (6 records → `marma_points`)**
   - `AnatomySystem`: `name`, `sanskrit_name`, `description`, `icon`, `model_url`.
   - `MarmaPoint`: `name`, `sanskrit_name`, `devanagari`, `location`, `classification`, `structural_composition`, `clinical_significance`, `injury_description`, `body_region`, `dimension`.

10. **`acharyas.json` (10 records → `acharyas`) & `timeline.json` (5 records → `timeline_events`)**
    - `Acharya`: `name`, `sanskrit_name`, `devanagari`, `alternative_names`, `period`, `birthplace`, `region`, `guru_lineage`, `contributions`, `techniques`, `historical_evidence`, `image_url`.
    - `TimelineEvent`: `title`, `year_start`, `year_end`, `era`, `description`, `image_url`, `acharya_id`, `location`.

11. **`research_papers.json` (3 records → `research_papers`)**
    - Fields: `title`, `authors`, `journal`, `year`, `doi`, `abstract`, `source`, `url`, `evidence_grade`, `full_text_url`.

12. **`wikimedia_images.json` (6 buckets → `media_items` & fallback images)**
    - Buckets: `manuscripts`, `anatomy`, `rhinoplasty`, `instruments`, etc.
    - Each entry contains `title`, `local_url`, `remote_url`, `source_page`, `license`, `query`.

---

### 15.2 Clinical Cross-Reference Mappings (`seed_all.py`)

#### Procedure ↔ Instrument Matrix (`instrument_procedures`)
| Procedure (*Karma*) | Linked Surgical Instruments (*Yantra* / *Shastra*) |
|---|---|
| **Chedana Karma** (Excision) | *Vriddhipatra Shastra*, *Mandalagra Shastra*, *Karapatra Shastra*, *Ardhadhara Shastra* |
| **Bhedana Karma** (Incision) | *Vriddhipatra Shastra*, *Ardhadhara Shastra*, *Sandamsha Yantra* |
| **Lekhana Karma** (Scraping) | *Mandalagra Shastra*, *Karapatra Shastra* |
| **Vedhana Karma** (Puncturing) | *Vrihimukha Shastra*, *Kutharika Shastra*, *Suchi Shastra* |
| **Eshana Karma** (Probing) | *Eshani Shastra*, *Shalaka Yantra* |
| **Aharana Karma** (Extraction) | *Svastika Yantra*, *Sandamsha Yantra*, *Badisha Shastra*, *Tala Yantra* |
| **Visravana Karma** (Drainage) | *Nadi Yantra*, *Vrihimukha Shastra*, *Vriddhipatra Shastra* |
| **Sivana Karma** (Suturing) | *Suchi Shastra*, *Sandamsha Yantra* |
| **Kshara Karma** (Alkali cautery) | *Shalaka Yantra*, *Nadi Yantra*, *Upayantra (Kshara & Agni)* |
| **Agnikarma** (Thermal cautery) | *Shalaka Yantra*, *Upayantra (Kshara & Agni)* |
| **Jalaukavacharana** (Leech therapy) | *Upayantra (Kshara & Agni)* |

#### Disease ↔ Procedure / Instrument / Medicine Matrix
| Disease (*Vyadhi*) | Linked Procedures | Linked Instruments | Linked *Dravyas* (Medicines) |
|---|---|---|---|
| **Bhagandara** (Fistula-in-ano) | *Chedana*, *Eshana*, *Kshara Karma* | *Eshani*, *Shalaka*, *Nadi*, *Upayantra* | *Apamarga*, *Snuhi*, *Haridra*, *Jati*, *Triphala* |
| **Arsha** (Hemorrhoids) | *Kshara*, *Agnikarma*, *Chedana* | *Nadi*, *Shalaka*, *Vriddhipatra*, *Upayantra* | *Apamarga*, *Snuhi*, *Haridra*, *Triphala* |
| **Ashmari** (Urolithiasis) | *Aharana*, *Bhedana* | *Svastika*, *Vriddhipatra*, *Badisha* | *Guggulu*, *Triphala* |
| **Dushta Vrana** (Chronic ulcer) | *Lekhana*, *Visravana*, *Jalaukavacharana* | *Mandalagra*, *Sandamsha*, *Upayantra* | *Jati*, *Nimba*, *Haridra*, *Tila*, *Manjishtha*, *Triphala* |
| **Nadi Vrana** (Sinus tract) | *Eshana*, *Kshara*, *Bhedana* | *Eshani*, *Shalaka*, *Upayantra* | *Apamarga*, *Snuhi*, *Haridra*, *Jati* |
| **Vidradhi** (Abscess) | *Bhedana*, *Visravana*, *Jalaukavacharana* | *Vriddhipatra*, *Vrihimukha*, *Nadi* | *Nimba*, *Haridra*, *Guggulu*, *Triphala* |
| **Bhagna** (Fracture) | *Aharana*, *Sivana* | *Svastika*, *Karapatra* | *Guggulu*, *Manjishtha*, *Tila*, *Yashtimadhu* |
| **Granthi & Arbuda** (Tumors) | *Chedana*, *Lekhana*, *Agnikarma* | *Vriddhipatra*, *Mandalagra*, *Shalaka* | *Guggulu*, *Haridra*, *Apamarga* |

---

## 16. Complete 36-Table Schema Quick Reference

All 36 tables registered in `backend/app/models/__init__.py`:

| # | Table Name | ORM Class | Primary Key | Foreign Keys (`ON DELETE`) | Unique / Indexed Columns |
|---|---|---|---|---|---|
| 1 | `users` | `User` | `id` | — | `email` (`UQ`, `IDX`) |
| 2 | `bookmarks` | `Bookmark` | `id` | `user_id -> users.id (CASCADE)` | `entity_type` (`IDX`), `entity_id` (`IDX`) |
| 3 | `collections` | `Collection` | `id` | `user_id -> users.id (CASCADE)` | `id` (`IDX`) |
| 4 | `collection_items` | `CollectionItem` | `id` | `collection_id -> collections.id (CASCADE)` | `id` (`IDX`) |
| 5 | `recent_views` | `RecentView` | `id` | `user_id -> users.id (CASCADE)` | `id` (`IDX`) |
| 6 | `categories` | `Category` | `id` | — | `slug` (`UQ`, `IDX`) |
| 7 | `topics` | `Topic` | `id` | `category_id -> categories.id (CASCADE)` | `title` (`IDX`), `sanskrit_name` (`IDX`) |
| 8 | `topic_contents` | `TopicContent` | `id` | `topic_id -> topics.id (CASCADE)` | `id` (`IDX`) |
| 9 | `topic_relationships` | `TopicRelationship` | `id` | `topic_a_id -> topics.id (CASCADE)`, `topic_b_id -> topics.id (CASCADE)` | `id` (`IDX`) |
| 10 | `topic_references` | `TopicReference` | `id` | `topic_id -> topics.id (CASCADE)`, `text_id -> classical_texts.id (SET NULL)` | `id` (`IDX`) |
| 11 | `classical_texts` | `ClassicalText` | `id` | — | `name` (`IDX`) |
| 12 | `sthanas` | `Sthana` | `id` | `text_id -> classical_texts.id (CASCADE)` | `id` (`IDX`) |
| 13 | `adhyayas` | `Adhyaya` | `id` | `sthana_id -> sthanas.id (CASCADE)` | `id` (`IDX`) |
| 14 | `shlokas` | `Shloka` | `id` | `adhyaya_id -> adhyayas.id (SET NULL)` | `id` (`IDX`) |
| 15 | `instruments` | `Instrument` | `id` | — | `name` (`IDX`), `sanskrit_name` (`IDX`) |
| 16 | `instrument_images` | `InstrumentImage` | `id` | `instrument_id -> instruments.id (CASCADE)` | `id` (`IDX`) |
| 17 | `disease_categories` | `DiseaseCategory` | `id` | — | `slug` (`UQ`, `IDX`) |
| 18 | `diseases` | `Disease` | `id` | `category_id -> disease_categories.id (SET NULL)` | `sanskrit_name` (`IDX`), `english_name` (`IDX`) |
| 19 | `procedures` | `Procedure` | `id` | — | `name` (`IDX`), `sanskrit_name` (`IDX`) |
| 20 | `procedure_steps` | `ProcedureStep` | `id` | `procedure_id -> procedures.id (CASCADE)` | `id` (`IDX`) |
| 21 | `medicines` | `Medicine` | `id` | — | `sanskrit_name` (`IDX`), `botanical_name` (`IDX`) |
| 22 | `formulations` | `Formulation` | `id` | — | `name` (`IDX`) |
| 23 | `anatomy_systems` | `AnatomySystem` | `id` | — | `name` (`IDX`) |
| 24 | `anatomy_structures` | `AnatomyStructure` | `id` | `system_id -> anatomy_systems.id (CASCADE)` | `name` (`IDX`) |
| 25 | `marma_points` | `MarmaPoint` | `id` | — | `name` (`IDX`) |
| 26 | `acharyas` | `Acharya` | `id` | — | `name` (`IDX`) |
| 27 | `timeline_events` | `TimelineEvent` | `id` | `acharya_id -> acharyas.id (SET NULL)` | `id` (`IDX`) |
| 28 | `research_papers` | `ResearchPaper` | `id` | — | `title` (`IDX`) |
| 29 | `media_items` | `MediaItem` | `id` | `topic_id -> topics.id (SET NULL)` | `id` (`IDX`) |
| 30 | `instrument_procedures` | *(Association)* | `(instrument_id, procedure_id)` | Both `CASCADE` | Composite PK |
| 31 | `disease_instruments` | *(Association)* | `(disease_id, instrument_id)` | Both `CASCADE` | Composite PK |
| 32 | `disease_medicines` | *(Association)* | `(disease_id, medicine_id)` | Both `CASCADE` | Composite PK |
| 33 | `disease_procedures` | *(Association)* | `(disease_id, procedure_id)` | Both `CASCADE` | Composite PK |
| 34 | `procedure_medicines` | *(Association)* | `(procedure_id, medicine_id)` | Both `CASCADE` | Composite PK |
| 35 | `research_topics` | *(Association)* | `(paper_id, topic_id)` | Both `CASCADE` | Composite PK |
| 36 | `research_diseases` | *(Association)* | `(paper_id, disease_id)` | Both `CASCADE` | Composite PK |

---

## 17. Key API Request & Response Contracts

### 17.1 `GET /api/knowledge/stats`
Returns live aggregate row counts across 9 core entity tables:
```json
{
  "procedures_count": 16,
  "instruments_count": 15,
  "diseases_count": 8,
  "shlokas_count": 14,
  "research_count": 3,
  "plants_count": 10,
  "glossary_count": 12,
  "acharyas_count": 10,
  "marma_points_count": 6
}
```

### 17.2 `GET /api/knowledge/graph`
Returns the live DBMS knowledge graph built from SQL M:N joins:
```json
{
  "nodes": [
    {
      "id": "instrument-1",
      "entity_id": 1,
      "type": "instrument",
      "label": "Vriddhipatra Shastra",
      "sanskrit": "वृद्धिपत्र शस्त्र",
      "url": "/instruments/1"
    }
  ],
  "edges": [
    {
      "source": "instrument-1",
      "target": "procedure-1",
      "relation": "USED_IN"
    }
  ],
  "summary": {
    "total_nodes": 58,
    "total_edges": 100,
    "instruments": 15,
    "procedures": 16,
    "diseases": 8,
    "medicines": 10,
    "acharyas": 10
  }
}
```

### 17.3 `GET /api/instruments/compare?ids=1,2`
Returns ordered instruments with eager-loaded relations and standardized comparison keys:
```json
{
  "instruments": [
    {
      "id": 1,
      "name": "Vriddhipatra Shastra",
      "instrument_type": "Shastra",
      "material": "Tempered Steel (Loha)",
      "modern_equivalent": "Surgical Scalpel"
    }
  ],
  "comparison_fields": [
    "instrument_type",
    "subcategory",
    "material",
    "dimensions_classical",
    "shape",
    "modern_equivalent",
    "primary_uses",
    "historical_reference"
  ]
}
```

### 17.4 `GET /api/instruments/quiz?count=5`
Generates randomized 4-option MCQs:
```json
{
  "total": 5,
  "questions": [
    {
      "instrument_id": 2,
      "question": "Identify the Shastra (...)",
      "description": "...",
      "sanskrit_name": "...",
      "category": "...",
      "type": "Shastra",
      "image_url": "/images/...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": "Option A"
    }
  ]
}
```

### 17.5 `GET /api/search/?q=vrana&limit=10`
Unified cross-domain search response:
```json
{
  "query": "vrana",
  "total": 4,
  "counts_by_type": {
    "disease": 2,
    "procedure": 1,
    "knowledge": 1
  },
  "results": [
    {
      "id": "4",
      "entity_type": "disease",
      "title": "Dushta Vrana",
      "sanskrit_title": "दुष्ट व्रण",
      "subtitle": "Chronic Non-Healing Ulcer",
      "snippet": "...",
      "url": "/diseases/4"
    }
  ]
}
```

---

## 18. Frontend Static Data Catalogs & Asset Inventory (`frontend/src/data/` & `public/`)

To ensure zero-latency rendering for archival plates, 3D mechanisms, and regional maps, the frontend bundles structured TypeScript/JSON catalogs alongside the REST API:

| File | Role |
|---|---|
| `acharyaImages.ts` + `acharya_images.json` | Maps historical scholar IDs/slugs to `.webp` portraits in `public/images/acharyas/` |
| `clinicalEncyclopedia.ts` + `clinicalImages.json` | Extended clinical study panels and reference images for `DiseaseDetailPage` |
| `dravyaCatalog.ts` + `dravya_profiles.json` | Botanical profiles, distribution regions, and specimen photos for `PlantsPage` & `DravyaDetailPage` |
| `formulationCatalog.ts` | Classical *Yoga* / *Kalpana* metadata and anatomical system mappings |
| `instrumentPlates.ts` + `instrument_plates.json` + `instrument_reliefs.json` | High-resolution `.webp` instrument plates in `public/images/instrument-plates/` |
| `instrumentContext.ts` & `instrumentMechanisms.ts` | Mechanical articulation parameters and surgical context for `ArticulatedInstrument.tsx` and `ThreeDViewer.tsx` |
| `procedureImages.ts` + `procedure_images.json` | Historical surgical engraving metadata mapped to `public/images/procedures/` |
| `southAsiaMap.ts` + `public/data/india_states.geojson` | GeoJSON polygon boundaries and coordinate projection helpers for `HeritageMap.tsx` and `DravyaOriginsPage.tsx` |

---

## 19. Glossary of Core Shalya Tantra Terms Implemented in the Platform

| Term | Sanskrit | Platform Representation |
|---|---|---|
| **Shalya Tantra** | शल्य तन्त्र | Classical Ayurvedic surgical branch; core domain of SUSHRUTA |
| **Yantra** | यन्त्र | Blunt surgical instruments (101 classical types); `instruments.type = "Yantra"` |
| **Shastra** | शस्त्र | Sharp cutting instruments (20 classical types); `instruments.type = "Shastra"` |
| **Ashtavidha Shastra Karma** | अष्टविध शस्त्र कर्म | 8 fundamental surgical procedures (*Chedana, Bhedana, Lekhana, Vedhana, Eshana, Aharana, Visravana, Sivana*) |
| **Purvakarma / Pradhanakarma / Paschatkarma** | पूर्वकर्म / प्रधानकर्म / पश्चात्कर्म | Pre-operative, operative, and post-operative stages modeled in `procedure_steps` |
| **Nasa Sandhana** | नासा सन्धान | Pedicled cheek-flap nasal reconstruction (*Sutrasthana* Ch. 16); `/rhinoplasty` |
| **Marma** | मर्म | 107 vital anatomical junctions; `marma_points` table |
| **Dravya** | द्रव्य | Single medicinal substance with *Rasapanchaka* properties; `medicines` table |
| **Yoga / Kalpana** | योग / कल्पना | Compound classical formulation; `formulations` table |
| **Samhita / Sthana / Adhyaya / Shloka** | संहिता / स्थान / अध्याय / श्लोक | 4-tier classical literature hierarchy in `classical_texts`, `sthanas`, `adhyayas`, `shlokas` |
| **Vyadhi** | व्याधि | Surgical disease pathology (*Nidana* to *Chikitsa*); `diseases` table |
| **Kshara Karma / Agnikarma / Jalaukavacharana** | क्षारकर्म / अग्निकर्म / जलौकावचरण | Parasurgical therapies (alkali, thermal cautery, leech therapy) |

---

## 20. Verification Checklist & Quality Gates

Before committing or deploying changes to SUSHRUTA, verify all four layers:

1. **Database & Seeder Integrity:**
   ```powershell
   cd C:\Users\Tentan\OneDrive\Desktop\salya\backend
   python -m seed.seed_all
   ```
   Verify counts print cleanly (`Topics total`, `Instruments total`, `Diseases total`, `Granthas`, `Procedures total`, `Medicines total`, and `All seed data and M:M relationships populated successfully!`).

2. **Backend API Health:**
   ```powershell
   uvicorn app.main:app --reload --port 8000
   ```
   Confirm `GET http://localhost:8000/` returns `{"name": "SUSHRUTA", "status": "running"}` and `GET http://localhost:8000/api/knowledge/stats` returns non-zero counts.

3. **Frontend Type Check & Production Build:**
   ```powershell
   cd C:\Users\Tentan\OneDrive\Desktop\salya\frontend
   npm run build
   ```
   Confirm `tsc -b` and `vite build` exit with code `0`.

4. **Static Linting:**
   ```powershell
   cd C:\Users\Tentan\OneDrive\Desktop\salya\frontend
   npm run lint
   ```
   Confirm `oxlint` reports zero errors.

---

## 21. Complete Pydantic Schema Layer (`backend/app/schemas/`)

Every API endpoint uses Pydantic v2 models (`backend/app/schemas/`) for strict input validation, type coercion, and clean JSON serialization:

| Schema File | Primary Schema Classes / Responsibility |
|---|---|
| `auth.py` | User registration payload, login credentials, `Token` (access token + `bearer` type), `UserResponse` (excludes `password_hash`) |
| `bookmark.py` | `BookmarkCreate`, `BookmarkResponse`, `CollectionCreate`, `CollectionItemCreate`, `CollectionResponse`, `RecentViewResponse` |
| `topic.py` | `CategoryResponse`, `TopicListResponse`, `TopicDetailResponse` (with nested `TopicContent`, `TopicReference`, `MediaItem`) |
| `text.py` | `ClassicalTextResponse`, `SthanaResponse`, `AdhyayaResponse`, `ShlokaResponse`, `ShlokaDetailResponse` |
| `instrument.py` | Instrument list/detail payloads, `InstrumentImage` attribution metadata, comparison and quiz structures |
| `disease.py` | `DiseaseCategory` and `Disease` full clinical pathology schemas (including `bheda` JSON field) |
| `procedure.py` | `Procedure` and ordered `ProcedureStep` schemas with linked instruments, diseases, and medicines |
| `medicine.py` | `MedicineListResponse`, `MedicineDetailResponse`, `FormulationResponse` (with `regional_names` & `ingredients` JSON) |
| `anatomy.py` | `AnatomySystemResponse`, `AnatomyStructureResponse`, `MarmaPointResponse` |
| `acharya.py` | Historical `Acharya` scholar profile and lineage response models |
| `timeline.py` | `TimelineEventResponse` with era, year bounds, location, and optional `acharya_id` |
| `research.py` | `ResearchPaper` and clinical trial response models with DOI and evidence grade |
| `media.py` | `MediaItemResponse` with source, license, attribution, caption, and transcript |
| `search.py` | Unified cross-domain global search result item and facet count schemas |

---

## 22. Complete Frontend Component Reference (`frontend/src/components/`)

### 22.1 Layout Shell Components (`frontend/src/components/layout/`)
1. **`Layout.tsx`** — Top-level responsive application frame wrapping `Header`, collapsible `Sidebar`, `Breadcrumb`, scrollable `<main>` viewport, and `Footer`.
2. **`Header.tsx`** — Persistent top navigation bar with SUSHRUTA branding, global search trigger, and quick route links.
3. **`Sidebar.tsx`** — Domain-grouped navigation drawer linking Knowledge, Samhita, Procedures, Instruments, Rhinoplasty, Diseases, Plants, Formulations, Acharyas, Heritage Atlas, Relations Graph, Research, Glossary, Multimedia, and Bookmarks.
4. **`Breadcrumb.tsx`** — Context-aware hierarchical breadcrumb trail reflecting the active route and entity slug.
5. **`Footer.tsx`** — Academic attribution, *Sushruta Samhita* citation notice, and educational safety disclaimer.

### 22.2 Reusable UI Primitives (`frontend/src/components/ui/`)
1. **`KnowledgeCard.tsx`** — Standardized archival card component displaying title, Sanskrit/Devanagari subtitle, category badge, thumbnail, and summary snippet.
2. **`FilterBar.tsx`** — Multi-facet filter strip (category pills, type toggles, A–Z index selectors).
3. **`SearchBar.tsx`** — Debounced search input supporting live filtering and global search submission.
4. **`SectionHeader.tsx`** — Consistent editorial heading with optional Sanskrit/Devanagari kicker and action slot.
5. **`Badge.tsx`** — Color-coded semantic pills (*Yantra*, *Shastra*, *Ashtavidha*, *Para-Surgical*, evidence grades).
6. **`LoadingSpinner.tsx`** — Full-page and inline loading states used by `React.Suspense` and TanStack Query fetches.
7. **`EmptyState.tsx`** — Graceful empty/no-results placeholder with reset-filter action.

### 22.3 Specialized Viewer & Visualization Components (`frontend/src/components/viewer/`)
1. **`ThreeDViewer.tsx`** — React Three Fiber `<Canvas>` host with lighting, camera presets, `OrbitControls`, and material finish selectors for surgical instruments.
2. **`ArticulatedInstrument.tsx`** — Procedural 3D mesh builder modeling hinged forceps (*Svastika*, *Sandamsha*), tubular specula (*Nadi*), probes (*Shalaka*, *Eshani*), and blades (*Vriddhipatra*, *Mandalagra*).
3. **`HeritageMap.tsx`** — Interactive SVG/GeoJSON map of India rendering `india_states.geojson` (with complete Jammu & Kashmir boundaries) and plotting geolocated *Acharya* and *Dravya* pins.
4. **`FormulationBodyMap.tsx`** — Visual anatomical region selector mapping classical *Yoga* formulations to target body systems.
5. **`ShlokaViewer.tsx`** — Multi-layered verse reader displaying Devanagari, IAST transliteration, *Padaccheda* word meanings, English/Hindi translations, and *Dalhana*/*Gayadasa* commentaries.
6. **`ProcedureGallery.tsx`** — Categorized lightbox gallery rendering historical surgical engravings and bandaging plates from `procedure_images.json`.
7. **`DravyaPhotoCard.tsx`** — Botanical specimen card with Wikimedia/herbarium attribution and license metadata.
8. **`ClinicalStudy.tsx`** — Structured clinical correlation card bridging classical *Nidana–Chikitsa* with modern pathology and evidence.

---

## 23. Complete Page-by-Page Functional Breakdown (`frontend/src/pages/`)

1. **`HomePage.tsx` (`/`)** — Landing dashboard fetching `/api/knowledge/stats` to display live entity counts, quick-launch domain cards, and featured surgical topics.
2. **`KnowledgePage.tsx` (`/knowledge`)** — Filterable encyclopedia of Shalya Tantra concepts (`history`, `samhita`, `trividha`, `ashtavidha`, `marma`, `para-surgical`).
3. **`SamhitaPage.tsx` (`/samhita`)** — Dual-mode *Sushruta Samhita* reader: hierarchical *Grantha → Sthana → Adhyaya → Shloka* browser + Digitized Manuscript Explorer.
4. **`ProceduresPage.tsx` (`/procedures`)** — Catalog of *Ashtavidha Shastra Karma* and parasurgical procedures with category filters.
5. **`ProcedureDetailPage.tsx` (`/procedures/:slug`)** — Step-by-step *Purvakarma–Pradhanakarma–Paschatkarma* protocol, historical engraving gallery, linked instruments, and wound-healing *Dravyas*.
6. **`InstrumentsPage.tsx` (`/instruments`)** — Searchable catalog of *Yantras* and *Shastras* with embedded identification quiz mode.
7. **`InstrumentDetailPage.tsx` (`/instruments/:slug`)** — Interactive 3D WebGL viewer, classical dimensions/material, modern surgical equivalent, and linked procedures/diseases.
8. **`InstrumentComparePage.tsx` (`/instruments/compare`)** — Side-by-side comparison matrix across 8 standardized clinical and physical attributes.
9. **`InstrumentPlatePage.tsx` (`/instruments/plate/:slug`)** — Dedicated high-resolution archival plate view for individual surgical instruments.
10. **`RhinoplastyPage.tsx` (`/rhinoplasty`)** — Interactive 5-stage *Nasa Sandhana* reconstruction walkthrough based on *Sutrasthana* Chapter 16.
11. **`DiseasesPage.tsx` (`/diseases`)** — *Vyadhi* directory with category filters and A–Z alphabetical index.
12. **`DiseaseDetailPage.tsx` (`/diseases/:slug`)** — Complete Ayurvedic pathological profile (*Nirukti* through *Pathya-Apathya*), modern correlation, and linked tools/procedures/medicines.
13. **`PlantsPage.tsx` (`/plants`)** — Medicinal *Dravya* catalog with *Rasa–Guna–Virya–Vipaka* filters.
14. **`DravyaDetailPage.tsx` (`/plants/:slug`)** — Detailed monograph for each medicinal plant including pharmacological research, safety notes, and regional names.
15. **`DravyaOriginsPage.tsx` (`/plants/origins`)** — Interactive India geographical distribution map showing native habitats of surgical *Dravyas*.
16. **`FormulationsPage.tsx` (`/formulations`)** — Compound *Yoga* / *Kalpana* directory, ingredient reverse-lookup (`FormulationIngredientPage`), and detail view (`FormulationDetailPage`).
17. **`AcharyasPage.tsx` (`/acharyas`) & `AcharyaDetailPage.tsx` (`/acharyas/:slug`)** — Scholar directory, *Guru-Shishya* lineage, contributions, and historical evidence.
18. **`HeritageAtlasPage.tsx` (`/heritage`)** — Geospatial heritage explorer mapping *Acharya* centers of surgical learning across South Asia / India.
19. **`KnowledgeGraphPage.tsx` (`/relations`)** — Interactive DBMS node-edge graph visualizing live M:N relationships across all clinical entities.
20. **`ResearchPage.tsx` (`/research`)** — Modern PubMed / AYUSH / CTRI evidence explorer with abstracts, DOIs, and evidence grades.
21. **`GlossaryPage.tsx` (`/glossary`)** — Searchable Sanskrit surgical terminology and definitions.
22. **`MultimediaPage.tsx` (`/multimedia`)** — Curated archival diagrams, audio/video resources, and attribution metadata.
23. **`BookmarksPage.tsx` (`/bookmarks`)** — Personal study workspace for saved bookmarks, custom collections, recent views, and `localStorage` study notes.
24. **`NotFoundPage.tsx` (`*`)** — Clean 404 fallback route with navigation back to Home.

---

## 24. PostgreSQL Configuration & Production Readiness Guide

SUSHRUTA runs on **PostgreSQL** via dialect-agnostic **SQLAlchemy 2.0** (`backend/app/core/database.py` and `backend/app/core/config.py`).

### 24.1 Environment Variables (`backend/.env`)
| Variable | Default (`config.py`) | Production / Custom PostgreSQL Value |
|---|---|---|
| `PROJECT_NAME` | `"SUSHRUTA"` | `"SUSHRUTA"` |
| `API_V1_PREFIX` | `"/api"` | `"/api"` |
| `DATABASE_URL` | `"postgresql://postgres:postgres@localhost:5432/sushruta"` | `"postgresql://<user>:<password>@<host>:5432/<dbname>"` |
| `SECRET_KEY` | `"sushruta-secret-key-change-in-production"` | Strong random 256-bit hex secret |
| `ALGORITHM` | `"HS256"` | `"HS256"` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | `1440` (or shorter for strict security) |

### 24.2 SQLAlchemy-to-PostgreSQL Type Mapping
| SQLAlchemy Type | PostgreSQL Storage |
|---|---|
| `Integer` (`primary_key=True`) | `SERIAL` / `INTEGER GENERATED BY DEFAULT AS IDENTITY` |
| `String(n)` | `VARCHAR(n)` |
| `Text` | `TEXT` |
| `Boolean` | `BOOLEAN` (`true`/`false`) |
| `DateTime(timezone=True)` | `TIMESTAMPTZ` (timezone-aware UTC) |
| `JSON` | `JSON` (or `JSONB` if indexed) |

### 24.3 PostgreSQL Provisioning & Verification Steps
1. **Provision Database:**
   ```sql
   CREATE DATABASE sushruta;
   CREATE USER sushruta_user WITH PASSWORD 'strong_password';
   GRANT ALL PRIVILEGES ON DATABASE sushruta TO sushruta_user;
   ```
2. **Configure `backend/.env`:**
   ```env
   DATABASE_URL=postgresql://sushruta_user:strong_password@localhost:5432/sushruta
   ```
3. **Verify Driver:** Run `python -m pip install psycopg2-binary`.
4. **Create Schema & Seed Data:**
   ```powershell
   cd C:\Users\Tentan\OneDrive\Desktop\salya\backend
   python -m seed.seed_all
   ```
5. **Verify Tables in PostgreSQL:**
   Open **pgAdmin 4** (`sushruta` → `Schemas` → `public` → `Tables`) or run `\dt` in **psql**. All 36 tables (`29` entity tables + `7` M:N association tables) will be listed under `public`.

---

## 25. End-to-End Request Lifecycle Walkthrough

To illustrate how all layers collaborate at runtime, below is the exact trace of two representative user journeys:

### 25.1 Exploring a Surgical Disease (`GET /diseases/:slug` → `/api/diseases/{id}`)
1. **User Action:** User clicks a disease card (e.g., *Bhagandara*) on `DiseasesPage.tsx`.
2. **Client Routing:** React Router navigates to `/diseases/1`, lazy-loading `DiseaseDetailPage.tsx` inside `<Suspense>`.
3. **Query Execution:** TanStack Query checks its 5-minute cache for `['disease', '1']`. On a cache miss, it issues `GET /api/diseases/1`.
4. **Dev Proxy:** Vite forwards `/api/diseases/1` to `http://localhost:8000/api/diseases/1`.
5. **FastAPI Dependency Injection:** `get_db()` opens a `SessionLocal` transaction (`pool_pre_ping=True`).
6. **ORM Eager Loading:** `diseases.py` queries `Disease` with `joinedload` across `category`, `instruments`, `medicines`, `procedures`, and `research_papers` (traversing `disease_instruments`, `disease_medicines`, `disease_procedures`, and `research_diseases`).
7. **Serialization & Response:** FastAPI returns the structured JSON payload including `bheda` (JSON subtypes) and linked entities.
8. **Rendering:** `DiseaseDetailPage.tsx` renders the Ayurvedic pathology tabs (*Nidana* through *Chikitsa*), `ClinicalStudy.tsx`, and clickable cross-links to `/instruments/:id`, `/procedures/:id`, and `/plants`.

### 25.2 Saving a Study Bookmark (`POST /api/bookmarks/`)
1. **User Action:** Authenticated user clicks "Bookmark" on an instrument or shloka.
2. **Auth Header:** Frontend attaches `Authorization: Bearer <jwt_token>` obtained from `POST /api/auth/login`.
3. **JWT Verification:** `get_current_user()` in `security.py` decodes the `HS256` token, verifies expiration (`exp`), and loads the active `User` from `users`.
4. **Persistence:** `bookmarks.py` inserts a new `Bookmark(user_id=user.id, entity_type=..., entity_id=..., note=...)` row into `bookmarks` and commits.
5. **Cache Invalidation:** TanStack Query invalidates `['bookmarks']`, immediately updating `BookmarksPage.tsx`.
