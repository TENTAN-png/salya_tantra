# Viewing the PostgreSQL Database (`sushruta`)

The **SUSHRUTA** application stores its data in **PostgreSQL** (`sushruta` database), configured via `DATABASE_URL` in `backend/.env` and `backend/app/core/config.py`:
```
postgresql://postgres:<password>@localhost:5432/sushruta
```

## Prerequisites
- **PostgreSQL** (with **pgAdmin 4** and **SQL Shell (`psql`)**).
- **`psycopg2-binary`** installed in your Python environment (`python -m pip install psycopg2-binary`).

## Option 1: Using pgAdmin 4 (GUI)
1. Open **pgAdmin 4** from the Windows Start Menu.
2. Expand **Servers** → **PostgreSQL** → **Databases** → **sushruta** → **Schemas** → **public** → **Tables**.
3. Right-click any table → **View/Edit Data** → **All Rows** to inspect records.

## Option 2: Using `psql` (Command Line)
Open **SQL Shell (`psql`)** or PowerShell and connect to `sushruta`:
```sql
-- Connect to the database
\c sushruta

-- List all 36 tables
\dt

-- Show the schema of a specific table (e.g., classical_texts)
\d classical_texts

-- Query the first few rows of a table
SELECT * FROM classical_texts LIMIT 10;
```

## Option 3: Quick PowerShell Check (via SQLAlchemy)
Run from `backend\`:
```powershell
python -c "from sqlalchemy import inspect, text; from app.core.database import engine; insp = inspect(engine); [print(f'{t}: {engine.connect().execute(text(f\"SELECT COUNT(*) FROM {t}\")).scalar()}') for t in sorted(insp.get_table_names())]"
```

## Quick Reference of Core Tables
| Table | Description |
|-------|-------------|
| `classical_texts` | Classical Ayurvedic treatises (*Samhitas*) |
| `sthanas` | Major sections within texts |
| `adhyayas` | Chapters within *Sthanas* |
| `shlokas` | Sanskrit verses with translations & commentary |
| `instruments` | Surgical instruments (*Yantras* & *Shastras*) |
| `procedures` | Surgical & parasurgical procedures (*Karmas*) |
| `diseases` | Surgical pathologies (*Vyadhi*) |
| `medicines` | Medicinal *Dravyas* |
| ... | See `backend/app/models/` and `DATABASE_SCHEMA_AND_DFD.md` for all 36 tables |
