import json
from pathlib import Path
from sqlalchemy.orm import Session

from app.core.database import Base, engine, SessionLocal
from app.models.topic import Category, Topic
from app.models.instrument import Instrument
from app.models.disease import DiseaseCategory, Disease
from app.models.text import ClassicalText, Sthana, Adhyaya, Shloka
from app.models.procedure import Procedure, ProcedureStep
from app.models.medicine import Medicine, Formulation
from app.models.anatomy import AnatomySystem, MarmaPoint
from app.models.acharya import Acharya
from app.models.research import ResearchPaper
from app.models.timeline import TimelineEvent
from app.models.media import MediaItem
from app.core.image_catalog import load_image_manifest, pick_image

DATA_DIR = Path(__file__).parent / "data"


def load_json(filename: str):
    path = DATA_DIR / filename
    if not path.exists():
        return []
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def seed_all():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    try:
        # 1. Categories (upsert by slug)
        existing_cats = {c.slug: c for c in db.query(Category).all()}
        for item in load_json("categories.json"):
            if item["slug"] not in existing_cats:
                c = Category(**item)
                db.add(c)
                db.flush()
                existing_cats[c.slug] = c
        # Ensure filter slugs used in KnowledgePage exist
        for slug, name in [
            ("history", "History & Origins"),
            ("samhita", "Sushruta Samhita"),
            ("trividha", "Trividha Karma"),
            ("ashtavidha", "Ashtavidha Karma"),
            ("marma", "Marma Sharira"),
            ("para-surgical", "Para-Surgical"),
        ]:
            if slug not in existing_cats:
                c = Category(name=name, slug=slug, description=name, sort_order=len(existing_cats) + 1)
                db.add(c)
                db.flush()
                existing_cats[slug] = c
        db.commit()

        # 2. Topics (upsert by title)
        existing_topics = {t.title: t for t in db.query(Topic).all()}
        default_cat_id = next(iter(existing_cats.values())).id
        for item in load_json("topics.json"):
            cat_slug = item.pop("category_slug", None)
            cat_id = existing_cats[cat_slug].id if cat_slug in existing_cats else default_cat_id
            if item["title"] not in existing_topics:
                t = Topic(category_id=cat_id, **item)
                db.add(t)
            else:
                existing_topics[item["title"]].category_id = cat_id
        db.commit()
        print(f"Topics total: {db.query(Topic).count()}")

        # 3. Instruments (upsert by name)
        existing_insts = {i.name: i for i in db.query(Instrument).all()}
        for item in load_json("instruments.json"):
            if item["name"] not in existing_insts:
                db.add(Instrument(**item))
        db.commit()
        print(f"Instruments total: {db.query(Instrument).count()}")

        # 4. Diseases (upsert by sanskrit_name)
        existing_diseases = {d.sanskrit_name: d for d in db.query(Disease).all()}
        for item in load_json("diseases.json"):
            if item["sanskrit_name"] not in existing_diseases:
                db.add(Disease(**item))
        db.commit()
        print(f"Diseases total: {db.query(Disease).count()}")

        # 5. Classical Texts, Sthanas, Adhyayas & Shlokas (upsert)
        existing_texts = {ct.name: ct for ct in db.query(ClassicalText).all()}
        for idx_t, t in enumerate(load_json("classical_texts.json")):
            sthanas_data = t.pop("sthanas", [])
            t.pop("category", None)
            if t["name"] not in existing_texts:
                ct = ClassicalText(**t)
                if not ct.image_url or ct.image_url.startswith("/images/texts"):
                    ct.image_url = pick_image("manuscripts", idx_t)
                db.add(ct)
                db.flush()
                existing_texts[ct.name] = ct
            else:
                ct = existing_texts[t["name"]]
                if not ct.image_url or ct.image_url.startswith("/images/texts"):
                    ct.image_url = pick_image("manuscripts", idx_t)

            existing_sthanas = {s.name: s for s in ct.sthanas}
            for idx_s, s_data in enumerate(sthanas_data, start=1):
                adhyayas_data = s_data.get("adhyayas", [])
                if s_data["name"] not in existing_sthanas:
                    st = Sthana(
                        text_id=ct.id,
                        name=s_data["name"],
                        description=s_data.get("description", ""),
                        sort_order=s_data.get("sort_order", idx_s),
                    )
                    db.add(st)
                    db.flush()
                    existing_sthanas[st.name] = st
                else:
                    st = existing_sthanas[s_data["name"]]

                existing_adhyayas = {a.number: a for a in st.adhyayas}
                for idx_a, a_data in enumerate(adhyayas_data, start=1):
                    if a_data["number"] not in existing_adhyayas:
                        ad = Adhyaya(
                            sthana_id=st.id,
                            number=a_data["number"],
                            name=a_data["name"],
                            topic_summary=a_data.get("topic_summary", ""),
                            sort_order=a_data.get("sort_order", idx_a),
                        )
                        db.add(ad)
                        db.flush()
        db.commit()

        # Upsert Shlokas and link to Adhyaya
        valid_cols = {c.name for c in Shloka.__table__.columns}
        existing_shlokas = {s.verse_number: s for s in db.query(Shloka).all() if s.verse_number}
        for s in load_json("shlokas.json"):
            sthana_name = s.get("sthana", "Sutrasthana")
            adhyaya_num = s.get("adhyaya_number")
            text_name = s.get("text_name", "Sushruta Samhita")
            adhyaya_obj = None
            if adhyaya_num:
                adhyaya_obj = (
                    db.query(Adhyaya)
                    .join(Adhyaya.sthana)
                    .join(Sthana.classical_text)
                    .filter(
                        ClassicalText.name == text_name,
                        Sthana.name == sthana_name,
                        Adhyaya.number == adhyaya_num,
                    )
                    .first()
                )
            filtered = {k: v for k, v in s.items() if k in valid_cols}
            if adhyaya_obj:
                filtered["adhyaya_id"] = adhyaya_obj.id
            vnum = filtered.get("verse_number")
            if vnum not in existing_shlokas:
                db.add(Shloka(**filtered))
            elif adhyaya_obj and not existing_shlokas[vnum].adhyaya_id:
                existing_shlokas[vnum].adhyaya_id = adhyaya_obj.id
        db.commit()
        print(f"Granthas: {db.query(ClassicalText).count()}, Adhyayas: {db.query(Adhyaya).count()}, Shlokas: {db.query(Shloka).count()}")

        # Seed MediaItem archive entries from Wikimedia Commons manifest
        if db.query(MediaItem).count() == 0:
            manifest = load_image_manifest()
            for cat, entries in manifest.items():
                mtype = "diagram" if cat in ("anatomy", "manuscripts") else "diagram"
                for e in entries[:6]:
                    db.add(MediaItem(
                        title=e["title"].replace(".jpg", "").replace(".png", "").replace("_", " ")[:250],
                        type=mtype,
                        url=e["local_url"],
                        caption=f"Wikimedia Commons ({cat}) archival visual — {e.get('query', '')}",
                        source="Wikimedia Commons",
                        attribution=e.get("source_page", "https://commons.wikimedia.org"),
                        licence=e.get("license", "Public Domain"),
                    ))
            db.commit()
            print(f"Seeded MediaItems: {db.query(MediaItem).count()}")

        # 6. Procedures & ProcedureSteps
        existing_procs = {p.name: p for p in db.query(Procedure).all()}
        for p in load_json("procedures.json"):
            if p["name"] not in existing_procs:
                db.add(Procedure(**p))
        db.commit()

        for proc in db.query(Procedure).all():
            if not proc.steps:
                steps = [
                    ProcedureStep(procedure_id=proc.id, step_number=1, title="Purvakarma (Pre-operative Preparation)", description=f"Prepare the patient, instruments, and aseptic field prior to {proc.name}."),
                    ProcedureStep(procedure_id=proc.id, step_number=2, title=f"Pradhanakarma ({proc.name})", description=proc.description or f"Execute {proc.name} with precision avoiding Marma points."),
                    ProcedureStep(procedure_id=proc.id, step_number=3, title="Paschatkarma (Post-operative Care)", description="Cleanse wound with Triphala/Nimba decoction, apply medicated dressing (Vrana Ropana), and monitor healing."),
                ]
                db.add_all(steps)
        db.commit()
        print(f"Procedures total: {db.query(Procedure).count()}")

        # 7. Medicines (upsert by sanskrit_name)
        existing_meds = {m.sanskrit_name: m for m in db.query(Medicine).all()}
        for m in load_json("medicines.json"):
            if m["sanskrit_name"] not in existing_meds:
                db.add(Medicine(**m))
        db.commit()
        print(f"Medicines total: {db.query(Medicine).count()}")

        # 8. Acharyas
        if db.query(Acharya).count() == 0:
            for a in load_json("acharyas.json"):
                db.add(Acharya(**a))
            db.commit()

        # 9. Anatomy & Marma
        if db.query(AnatomySystem).count() == 0:
            for sys_item in load_json("anatomy_systems.json"):
                db.add(AnatomySystem(**sys_item))
            db.commit()

        if db.query(MarmaPoint).count() == 0:
            for mp in load_json("marma_points.json"):
                db.add(MarmaPoint(**mp))
            db.commit()

        # 10. Research Papers
        if db.query(ResearchPaper).count() == 0:
            for rp in load_json("research_papers.json"):
                db.add(ResearchPaper(**rp))
            db.commit()

        # 11. Timeline Events
        if db.query(TimelineEvent).count() == 0:
            for te in load_json("timeline.json"):
                db.add(TimelineEvent(**te))
            db.commit()

        # 12. Populate M:M Associations across all modules!
        inst_by_name = {i.name: i for i in db.query(Instrument).all()}
        proc_by_name = {p.name: p for p in db.query(Procedure).all()}
        dis_by_name = {d.sanskrit_name: d for d in db.query(Disease).all()}
        med_by_name = {m.sanskrit_name: m for m in db.query(Medicine).all()}
        topics_all = db.query(Topic).all()
        papers_all = db.query(ResearchPaper).all()

        proc_inst_links = {
            "Chedana Karma": ["Vriddhipatra Shastra", "Mandalagra Shastra", "Karapatra Shastra", "Ardhadhara Shastra"],
            "Bhedana Karma": ["Vriddhipatra Shastra", "Ardhadhara Shastra", "Sandamsha Yantra"],
            "Lekhana Karma": ["Mandalagra Shastra", "Karapatra Shastra"],
            "Vedhana Karma": ["Vrihimukha Shastra", "Kutharika Shastra", "Suchi Shastra"],
            "Eshana Karma": ["Eshani Shastra", "Shalaka Yantra"],
            "Aharana Karma": ["Svastika Yantra", "Sandamsha Yantra", "Badisha Shastra", "Tala Yantra"],
            "Visravana Karma": ["Nadi Yantra", "Vrihimukha Shastra", "Vriddhipatra Shastra"],
            "Sivana Karma": ["Suchi Shastra", "Sandamsha Yantra"],
            "Kshara Karma": ["Shalaka Yantra", "Nadi Yantra", "Upayantra (Kshara & Agni)"],
            "Agnikarma": ["Shalaka Yantra", "Upayantra (Kshara & Agni)"],
            "Jalaukavacharana": ["Upayantra (Kshara & Agni)"],
        }
        for pname, inames in proc_inst_links.items():
            proc = proc_by_name.get(pname)
            if proc:
                for iname in inames:
                    inst = inst_by_name.get(iname)
                    if inst and inst not in proc.instruments:
                        proc.instruments.append(inst)

        dis_links = {
            "Bhagandara": {
                "procs": ["Chedana Karma", "Eshana Karma", "Kshara Karma"],
                "insts": ["Eshani Shastra", "Shalaka Yantra", "Nadi Yantra", "Upayantra (Kshara & Agni)"],
                "meds": ["Apamarga", "Snuhi", "Haridra", "Jati", "Triphala"],
            },
            "Arsha": {
                "procs": ["Kshara Karma", "Agnikarma", "Chedana Karma"],
                "insts": ["Nadi Yantra", "Shalaka Yantra", "Vriddhipatra Shastra", "Upayantra (Kshara & Agni)"],
                "meds": ["Apamarga", "Snuhi", "Haridra", "Triphala"],
            },
            "Ashmari": {
                "procs": ["Aharana Karma", "Bhedana Karma"],
                "insts": ["Svastika Yantra", "Vriddhipatra Shastra", "Badisha Shastra"],
                "meds": ["Guggulu", "Triphala"],
            },
            "Dushta Vrana": {
                "procs": ["Lekhana Karma", "Visravana Karma", "Jalaukavacharana"],
                "insts": ["Mandalagra Shastra", "Sandamsha Yantra", "Upayantra (Kshara & Agni)"],
                "meds": ["Jati", "Nimba", "Haridra", "Tila", "Manjishtha", "Triphala"],
            },
            "Nadi Vrana": {
                "procs": ["Eshana Karma", "Kshara Karma", "Bhedana Karma"],
                "insts": ["Eshani Shastra", "Shalaka Yantra", "Upayantra (Kshara & Agni)"],
                "meds": ["Apamarga", "Snuhi", "Haridra", "Jati"],
            },
            "Vidradhi": {
                "procs": ["Bhedana Karma", "Visravana Karma", "Jalaukavacharana"],
                "insts": ["Vriddhipatra Shastra", "Vrihimukha Shastra", "Nadi Yantra"],
                "meds": ["Nimba", "Haridra", "Guggulu", "Triphala"],
            },
            "Bhagna": {
                "procs": ["Aharana Karma", "Sivana Karma"],
                "insts": ["Svastika Yantra", "Karapatra Shastra"],
                "meds": ["Guggulu", "Manjishtha", "Tila", "Yashtimadhu"],
            },
            "Granthi & Arbuda": {
                "procs": ["Chedana Karma", "Lekhana Karma", "Agnikarma"],
                "insts": ["Vriddhipatra Shastra", "Mandalagra Shastra", "Shalaka Yantra"],
                "meds": ["Guggulu", "Haridra", "Apamarga"],
            },
        }
        for dname, links in dis_links.items():
            dis = dis_by_name.get(dname)
            if not dis:
                continue
            for pname in links["procs"]:
                p = proc_by_name.get(pname)
                if p and p not in dis.procedures:
                    dis.procedures.append(p)
            for iname in links["insts"]:
                i = inst_by_name.get(iname)
                if i and i not in dis.instruments:
                    dis.instruments.append(i)
            for mname in links["meds"]:
                m = med_by_name.get(mname)
                if m and m not in dis.medicines:
                    dis.medicines.append(m)

        # Link procedures -> medicines
        for p in proc_by_name.values():
            for mname in ["Haridra", "Nimba", "Triphala", "Tila"]:
                m = med_by_name.get(mname)
                if m and m not in p.medicines:
                    p.medicines.append(m)

        # Link research papers -> topics & diseases
        for rp in papers_all:
            for t in topics_all[:3]:
                if t not in rp.topics:
                    rp.topics.append(t)
            for d in list(dis_by_name.values())[:3]:
                if d not in rp.diseases:
                    rp.diseases.append(d)

        db.commit()
        print("All seed data and M:M relationships populated successfully!")
    finally:
        db.close()


if __name__ == "__main__":
    seed_all()
