<div align="center">

**RV College of Engineering®, Bengaluru – 59**  
**Department of Information Science and Engineering**  
**Database Management Systems (CD252IA)**

### **Synopsis**

</div>

| **TITLE** | **SUSHRUTA – A Digital Knowledge & Research Explorer for Shalya Tantra** | |
| :--- | :--- | :--- |
| **TEAM** | **USN:** `[Enter USN]` | **Name:** `[Enter Name]` |
| | **USN:** `[Enter USN]` | **Name:** `[Enter Name]` |
| | **USN:** `[Enter USN]` | **Name:** `[Enter Name]` |

---

### **1. Introduction**
**SUSHRUTA** is a full-stack digital knowledge repository, encyclopedia, and research explorer dedicated to **Shalya Tantra** (the classical surgical branch of Ayurveda rooted in the *Sushruta Samhita*). Built with a **FastAPI + SQLAlchemy** backend and a **React 19 + TypeScript + Three.js** frontend, the platform unifies classical Sanskrit surgical literature (6 *Sthanas*, 24 *Adhyayas*, *Shlokas* with *Padaccheda*, *Anvaya*, and *Dalhana/Gayadasa* commentaries), 101 *Yantras* and 20 *Shastras* with interactive 3D reconstructions, *Ashtavidha Shastra Karma* procedures, *Vyadhi* pathology, medicinal *Dravyas*, historical *Acharyas*, and modern AYUSH/PubMed/CTRI research into a single interconnected relational database.

### **2. Existing System**
- **Fragmented & Static Resources:** Classical surgical knowledge is scattered across physical textbooks, scanned PDFs, and isolated websites without cross-referencing between instruments, diseases, procedures, and verses.
- **No Relational Querying:** Existing portals lack normalized entity relationships, preventing users from tracing how a specific *Shastra* (e.g., *Mandalagra*) connects to a procedure (*Lekhana Karma*), a disease (*Dushta Vrana*), or supporting botanical *Dravyas*.
- **Limited Visualization:** Traditional texts provide static 2D line drawings without interactive 3D instrument inspection or kinetic procedure simulations.

### **3. Proposed System**
- **Unified Relational Knowledge Graph:** A normalized 36-table RDBMS schema connecting *Classical Texts → Sthanas → Adhyayas → Shlokas*, *Procedures ↔ Instruments ↔ Diseases ↔ Medicines*, *Acharyas ↔ Timeline Events*, and *Research Papers* via foreign keys and many-to-many (M:M) junction tables.
- **Interactive 3D & Archival Exploration:** Real-time **Three.js / React Three Fiber** 3D viewer for surgical instruments (*Tamra*, *Steel*, *Loha* finishes) and animated *Ashtavidha Shastra Karma* simulations, paired with 86+ verified Wikimedia Commons / Wellcome Collection manuscript and botanical images.
- **Global Search & Comparative Tools:** Cross-entity full-text search (`/api/search`), side-by-side instrument comparison (`/instruments/compare`), an interactive **DBMS Relation Graph** (`/relations`), and an **Indian Geographical Heritage Atlas** (`/heritage`).

### **4. Relational Database Structure**
The application persists structured domain data across **36 normalized tables** (SQLAlchemy 2.0 / SQLite dev, PostgreSQL-ready):
- **Core Entities:** `users`, `categories`, `topics`, `classical_texts`, `sthanas`, `adhyayas`, `shlokas`, `instruments`, `instrument_images`, `procedures`, `procedure_steps`, `diseases`, `disease_categories`, `medicines`, `formulations`, `acharyas`, `timeline_events`, `anatomy_systems`, `anatomy_structures`, `marma_points`, `research_papers`, `media_items`.
- **User & Activity Tables:** `bookmarks`, `collections`, `collection_items`, `recent_views`.
- **Many-to-Many (M:M) Junction Tables:** `instrument_procedures`, `disease_instruments`, `disease_medicines`, `disease_procedures`, `procedure_medicines`, `research_topics`, `research_diseases`, plus `topic_relationships` and `topic_references`.

### **5. RDBMS / NoSQL Integration**
- **RDBMS Layer (SQLite / PostgreSQL):** Stores all strongly typed, normalized entities, foreign-key hierarchies (*Text → Sthana → Adhyaya → Shloka*), M:M clinical relationships, and user authentication/bookmarks with ACID integrity.
- **NoSQL / Document-Oriented Layer:** Semi-structured and variable-schema attributes—such as disease subtype arrays (`bheda` JSON column in `diseases`), regional plant name dictionaries (`regional_names` JSON in `medicines`), formulation ingredient lists (`ingredients` JSON in `formulations`), and external Wikimedia Commons image manifests (`wikimedia_images.json`, `procedure_images.json`)—are stored as **JSON documents** alongside client-side `localStorage` personal study notes (`sushruta_note_<id>`), seamlessly joined with RDBMS records at the FastAPI serialization layer.

### **6. Societal Concern**
- **Preservation of Indigenous Medical Heritage:** Digitizes endangered palm-leaf and birch-bark surgical knowledge (*Sushruta Samhita*, *Bower Manuscript*) into an accessible, open academic format.
- **Educational Safety & Academic Integrity:** Enforces explicit educational disclaimers clarifying that historical surgical reconstructions are for academic study only, while transparently separating classical textual attribution from modern peer-reviewed clinical evidence (PubMed/CTRI/AYUSH).

### **7. Innovative Experiment**
- **Procedural 3D WebGL Reconstruction & Kinetic Simulation:** Uses **Three.js / React Three Fiber** to procedurally model classical *Yantras* and *Shastras* and animate the eight *Ashtavidha Shastra Karmas* in the browser without external 3D asset dependencies.
- **Interactive DBMS Knowledge Graph & Heritage Atlas:** Visualizes live M:M SQL joins as an interactive node-edge graph (`/relations`) and maps ancient *Acharya* origins across India (`/heritage`).
- **Automated Archival Media Pipeline:** Queries Wikimedia Commons APIs to curate, attribute, and cache verified manuscript folios and botanical plates directly into the relational catalog.
