from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user_optional, get_db
from app.core.image_catalog import get_procedure_gallery, pick_image
from app.models.acharya import Acharya
from app.models.bookmark import RecentView
from app.models.procedure import Procedure
from app.models.research import ResearchPaper
from app.models.user import User

router = APIRouter()

CATEGORY_LABEL_MAP = {
    "shastra_karma": "Ashtavidha Shastra Karma",
    "para_surgical": "Anushastra Karma",
    "trividha_karma": "Trividha Karma",
    "reconstructive": "Reconstructive",
}

PROCEDURE_ENRICHMENT: dict[str, dict[str, Any]] = {
    "chedana": {
        "sanskrit_definition": "छेदनं नाम शरीरार्श-भगन्दर-ग्रन्थ्यादीनां समूलमुत्पाटनम् ।",
        "etymology": "Derived from √chid (to sever completely or excise from the root).",
        "yogya_vidhi": "Sutrasthana 9.4 prescribes practicing Chedana (excision) on bottle gourds (Alabu), pumpkins (Kushmanda), cucumbers (Trapusa), and watermelons.",
        "relevant_anatomy": "Subcutaneous fascia, Mamsa Dhatu, pedunculated growths, and perianal vascular cushions; requires strict avoidance of Sadya-pranahara Marmas.",
        "complications_safety": "Excessive bleeding (Atipravritti), incomplete root excision leading to recurrence, or inadvertent Marma injury.",
        "evidence_summary": "Corresponds directly to wide local excision and fistulectomy in modern surgical practice.",
    },
    "bhedana": {
        "sanskrit_definition": "भेदनं नाम पक्वविद्रध्यादीनां दारणम् ।",
        "etymology": "Derived from √bhid (to split open, incise, or breach a cavity wall).",
        "yogya_vidhi": "Sutrasthana 9.4 instructs students to practice Bhedana (incision) on water-filled leather bags (Driti) and animal bladders (Basti) without puncturing the deep base.",
        "relevant_anatomy": "Superficial fascia, abscess cavities (Pakva Vidradhi), and subcutaneous tissue planes.",
        "complications_safety": "Premature incision in Apakva (unripe) inflammation spreads infection; over-deep incision risks neurovascular injury.",
        "evidence_summary": "Directly analogous to surgical incision and drainage (I&D) along relaxed skin tension lines.",
    },
    "lekhana": {
        "sanskrit_definition": "लेखनं नाम त्वगादीनामनावश्यकमांसोत्कर्षणम् ।",
        "etymology": "Derived from √likh (to scrape, pare, or plane smoothly layer by layer).",
        "yogya_vidhi": "Sutrasthana 9.4 prescribes practicing Lekhana (scraping) on stretched hairy animal hide (Saroma Charma) to develop controlled superficial depth.",
        "relevant_anatomy": "Epidermis, mucosal plaques, granulation tissue, and hyperkeratotic surfaces.",
        "complications_safety": "Deep scraping causes excessive scarring, mucosal perforation, or secondary stricture.",
        "evidence_summary": "Parallel to modern surgical curettage, wound debridement, and dermabrasion.",
    },
    "vedhana": {
        "sanskrit_definition": "वेधनं नाम सिरा-जलौदरादीनां विध्यनम् ।",
        "etymology": "Derived from √vyadh (to pierce or puncture cleanly to enter a lumen or cavity).",
        "yogya_vidhi": "Sutrasthana 9.4 instructs practicing Vedhana on hollow lotus stalks (Utpala Nala) and vessels of deceased animals.",
        "relevant_anatomy": "Superficial veins (Sira), peritoneal cavity (Udara), and tunica vaginalis.",
        "complications_safety": "Arterial puncture (Dhamani Vedha), excessive decompression shock in ascites, or nerve injury.",
        "evidence_summary": "Corresponds to venipuncture, therapeutic phlebotomy, and diagnostic/therapeutic paracentesis.",
    },
    "eshana": {
        "sanskrit_definition": "एषणं नाम नाडीव्रण-शल्यमार्गाणां परीक्षणम् ।",
        "etymology": "Derived from √ish (to search, explore, or trace a hidden tract).",
        "yogya_vidhi": "Sutrasthana 9.4 prescribes probing (Eshana) into termite-mound tunnels (Valmika) and perforated decayed wood (GhungHuna-khadita kashtha).",
        "relevant_anatomy": "Sinus tracts (Nadi Vrana), perianal fistulous tracks (Bhagandara), and soft-tissue missile paths.",
        "complications_safety": "Creation of false passages (Unmarga) through forceful probing near fragile viscera.",
        "evidence_summary": "Equivalent to surgical probing with a malleable director or fistula probe.",
    },
    "aharana": {
        "sanskrit_definition": "आहरणं नाम अश्मरी-शल्य-मूढगर्भादीनां निष्कासनम् ।",
        "etymology": "Derived from ā + √hri (to draw out or extract cleanly).",
        "yogya_vidhi": "Sutrasthana 9.4 describes extracting seeds and pits from Panasa (jackfruit), Bimbi, and Bilva fruits, and impacted objects from animal teeth.",
        "relevant_anatomy": "Urinary bladder (Basti for Ashmari), osseous canals, ear/nasal cavities, and soft-tissue foreign body beds.",
        "complications_safety": "Fragmentation of calculi, collateral mucosal tearing, or incomplete foreign body removal.",
        "evidence_summary": "Precursor to modern lithotomy, forceps extraction, and foreign body retrieval.",
    },
    "visravana": {
        "sanskrit_definition": "विस्रावणं नाम दुष्टरक्त-पूयादीनां निर्हरणम् ।",
        "etymology": "Derived from vi + √sru (to cause controlled outflow or evacuate).",
        "yogya_vidhi": "Sutrasthana 9.4 teaches Visravana on wax-coated Shalmali wood planks to control shallow scarification depth.",
        "relevant_anatomy": "Subcutaneous purulent collections, localized vascular congestion, and cellulitic compartments.",
        "complications_safety": "Incomplete drainage leading to loculated recurrence or transient bacteremia.",
        "evidence_summary": "Corresponds to dependent surgical drainage, scarification, and evacuation.",
    },
    "sivana": {
        "sanskrit_definition": "सीवनं नाम सद्योव्रणौष्ठयोः सन्धानार्थं ग्रथनम् ।",
        "etymology": "Derived from √siv (to sew, stitch, or approximate cleanly).",
        "yogya_vidhi": "Sutrasthana 9.4 prescribes suturing fine cloth edges and soft leather strips using round, triangular, and curved needles.",
        "relevant_anatomy": "Clean-incised dermis and subcutaneous planes of Sadyovrana (fresh surgical/traumatic wounds).",
        "complications_safety": "Suturing contaminated wounds traps pus; Sutrasthana 25 classifies 4 suture patterns (Vellitaka, Gophanika, Tunnasevani, Rijugranthi).",
        "evidence_summary": "Direct counterpart to interrupted, continuous, subcuticular, and blanket surgical suturing.",
    },
    "kshara": {
        "sanskrit_definition": "क्षारणात् क्षारः — तन्त्रे शस्त्रानुशस्त्रेभ्यः प्रधानतमः ।",
        "etymology": "From √kshar (that which dissolves, scrapes, and debrides morbid tissue alkalinely).",
        "yogya_vidhi": "Sutrasthana Ch. 11 describes preparing Mridu, Madhyama, and Tikshna Kshara from Apamarga, Palasha, and Mushkaka ash filtered repeatedly.",
        "relevant_anatomy": "Hemorrhoidal cushions (Arsha), fistulous tracts (Bhagandara), and hypertrophic granulation tissue.",
        "complications_safety": "Excessive chemical burn neutralized immediately with acidic liquids (Amla/Kanji/lemon juice) and Yashtimadhu-Ghrita.",
        "evidence_summary": "Ksharasutra therapy has extensive CTRI/PubMed RCT evidence showing reduced recurrence in high anal fistulas.",
    },
    "agni": {
        "sanskrit_definition": "क्षारादग्निर्गरीयान् — अपुनर्भावात् रोगाणाम् ।",
        "etymology": "Therapeutic application of controlled thermal energy (Agni) via heated Shalaka instruments.",
        "yogya_vidhi": "Sutrasthana Ch. 12 distinguishes four patterns: Valaya (ring), Bindu (dot), Vilekha (linear), and Pratisarana (flat).",
        "relevant_anatomy": "Corns (Kadara), warts (Charmakeela), localized ligamentous pain, and small bleeding vessels.",
        "complications_safety": "Avoid over-cauterization (Atidagdha) and apply Madhura/Sheeta Ghrita post-procedure.",
        "evidence_summary": "Equivalent to thermal electrocautery hemostasis and localized tissue ablation.",
    },
    "jalauka": {
        "sanskrit_definition": "परमसुकुमारोऽयं शोणितावसेचनोपायोऽभिहितो जलौकसः ।",
        "etymology": "From Jala + Auka (creatures dwelling in pure water used for gentle localized bloodletting).",
        "yogya_vidhi": "Sutrasthana Ch. 13 details 6 Savisha (poisonous) vs 6 Nirvisha (medicinal) species, turmeric-water activation, and milk/ghee detachment.",
        "relevant_anatomy": "Localized venous congestion, flaps with compromised outflow, and inflamed superficial swellings.",
        "complications_safety": "Must strictly identify non-venomous species; remove gently using Saindhava salt or turmeric at mouthparts.",
        "evidence_summary": "Modern FDA-cleared hirudotherapy leverages hirudin (salivary anticoagulant) for microvascular flap salvage.",
    },
    "rhinoplasty": {
        "sanskrit_definition": "विश्लेषितायास्तु नासायाः प्रमाणं पत्रमाहरेत् — गण्डपार्श्वात् छित्त्वा संदध्यात् ।",
        "etymology": "Nasa (nose) + Sandhana (reconstructive joining/restoration).",
        "yogya_vidhi": "Sutrasthana Ch. 16 demonstrates exact leaf-template measurement (Patra Pramana) before incising the vascularized cheek flap.",
        "relevant_anatomy": "Nasal dorsum/alae, facial artery angular branches supplying cheek/forehead pedicled flaps, and nasal vestibule.",
        "complications_safety": "Kinking of the vascular pedicle or omission of twin Eranda stalks causes flap ischemia or nostril stenosis.",
        "evidence_summary": "Documented globally as the foundation of pedicled-flap reconstructive plastic surgery ('Indian Method').",
    },
}


def _split_list(value: Optional[str]) -> list[str]:
    if not value:
        return []
    return [part.strip() for part in value.split(",") if part.strip()]


def _infer_procedure_type(name: str) -> str:
    n = (name or "").lower()
    for key in (
        "chedana",
        "bhedana",
        "lekhana",
        "vedhana",
        "eshana",
        "aharana",
        "visravana",
        "sivana",
        "kshara",
        "agni",
        "jalauka",
        "rhinoplasty",
        "sandhana",
    ):
        if key in n:
            return "rhinoplasty" if key in ("rhinoplasty", "sandhana") else key
    if "purva" in n or "pradhana" in n or "paschat" in n:
        return "bandhana"
    return "chedana"


def _serialize_procedure(p: Procedure, include_relations: bool = False, db: Optional[Session] = None) -> dict[str, Any]:
    category_label = CATEGORY_LABEL_MAP.get((p.type or "").lower(), p.type or "Ashtavidha Shastra Karma")
    proc_key = _infer_procedure_type(p.name)
    name = p.name.lower()
    gallery_key = proc_key
    if "karna sandhana" in name:
        gallery_key = "otoplasty"
    elif "purva" in name or "pradhana" in name:
        gallery_key = "operation"
    gallery = get_procedure_gallery(gallery_key, fallback_index=p.id)
    primary_img = gallery[0]["url"] if gallery else (p.image_url or pick_image("manuscripts", p.id))
    enrichment = PROCEDURE_ENRICHMENT.get(proc_key, PROCEDURE_ENRICHMENT["chedana"])

    data: dict[str, Any] = {
        "id": str(p.id),
        "slug": str(p.id),
        "name": p.name,
        "sanskrit_name": p.devanagari or p.sanskrit_name or p.name,
        "transliteration": p.sanskrit_name,
        "type": p.type,
        "category": category_label,
        "procedure_3d_type": proc_key,
        "trividha_phase": "Pradhanakarma",
        "summary": p.description or "",
        "description": p.description or "",
        "classical_description": p.description or "",
        "sanskrit_definition": enrichment["sanskrit_definition"],
        "etymology": enrichment["etymology"],
        "yogya_vidhi": enrichment["yogya_vidhi"],
        "relevant_anatomy": enrichment["relevant_anatomy"],
        "complications_safety": enrichment["complications_safety"],
        "evidence_summary": enrichment["evidence_summary"],
        "geographical_origin": "Kashi (Varanasi) · Dhanvantariya Surgical Tradition",
        "indications": _split_list(p.indications),
        "contraindications": _split_list(p.contraindications),
        "classical_reference": p.historical_context or "Sushruta Samhita Sutrasthana",
        "modern_correlation": p.modern_comparison,
        "image_url": primary_img,
        "gallery_images": gallery,
        "educational_disclaimer": "Educational & historical Shalya Tantra study only. Not intended for unsupervised clinical or surgical practice.",
        "steps": [
            {
                "step_number": s.step_number,
                "title": s.title,
                "description": s.description or "",
                "image_url": gallery[min(idx, len(gallery) - 1)]["url"] if gallery else primary_img,
            }
            for idx, s in enumerate(p.steps or [])
        ],
    }
    if include_relations:
        data["instruments"] = [
            {
                "id": str(i.id),
                "slug": str(i.id),
                "name": i.name,
                "sanskrit_name": i.devanagari or i.sanskrit_name or i.name,
                "instrument_type": (i.type or "Shastra").capitalize(),
                "short_description": i.description or "",
                "image_url": i.image_url or pick_image("instruments", i.id, "manuscripts"),
            }
            for i in (p.instruments or [])
        ]
        data["related_diseases"] = [
            {
                "id": str(d.id),
                "slug": str(d.id),
                "name_english": d.english_name or d.sanskrit_name,
                "name_sanskrit": d.devanagari or d.sanskrit_name,
                "image_url": d.image_url or pick_image("anatomy", d.id, "manuscripts"),
            }
            for d in (p.diseases or [])
        ]
        data["related_medicines"] = [
            {
                "id": str(m.id),
                "sanskrit_name": m.sanskrit_name,
                "botanical_name": m.botanical_name or "",
                "english_name": m.english_name or "",
                "image_url": m.image_url or pick_image("plants", m.id),
            }
            for m in (p.medicines or [])
        ]
        if db is not None:
            acharyas = db.query(Acharya).limit(4).all()
            data["related_acharyas"] = [
                {
                    "id": str(a.id),
                    "name": a.name,
                    "sanskrit_name": a.devanagari or a.sanskrit_name,
                    "birthplace": a.birthplace,
                }
                for a in acharyas
            ]
            papers = db.query(ResearchPaper).limit(3).all()
            data["related_research"] = [
                {
                    "id": str(rp.id),
                    "title": rp.title,
                    "source": rp.source or "PubMed",
                    "year": rp.year,
                    "url": rp.url,
                }
                for rp in papers
            ]
    return data


@router.get("/")
def list_procedures(
    type: Optional[str] = None,
    category: Optional[str] = None,
    q: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    """List surgical and parasurgical procedures with optional type/category and search filters."""
    query = db.query(Procedure).options(joinedload(Procedure.steps))

    effective_cat = category or type
    if effective_cat:
        cat_lower = effective_cat.strip().lower()
        reverse_map = {v.lower(): k for k, v in CATEGORY_LABEL_MAP.items()}
        mapped = reverse_map.get(cat_lower, cat_lower)
        query = query.filter(
            or_(
                Procedure.type.ilike(f"%{mapped}%"),
                Procedure.type.ilike(f"%{cat_lower}%"),
            )
        )
    term = search or q
    if term:
        pattern = f"%{term.strip()}%"
        query = query.filter(
            or_(
                Procedure.name.ilike(pattern),
                Procedure.sanskrit_name.ilike(pattern),
                Procedure.description.ilike(pattern),
                Procedure.indications.ilike(pattern),
            )
        )

    items = query.order_by(Procedure.id.asc()).offset(skip).limit(limit).all()
    return [_serialize_procedure(p) for p in items]


@router.get("/{procedure_id}")
def get_procedure(
    procedure_id: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
) -> dict[str, Any]:
    """Retrieve complete Section 2.2 / 2.8 procedure encyclopedia entry with historical plates & DBMS relations."""
    q = db.query(Procedure).options(
        joinedload(Procedure.steps),
        joinedload(Procedure.instruments),
        joinedload(Procedure.diseases),
        joinedload(Procedure.medicines),
    )
    if procedure_id.isdigit():
        procedure = q.filter(Procedure.id == int(procedure_id)).first()
    else:
        normalized = procedure_id.replace("-", " ").strip()
        procedure = q.filter(Procedure.name.ilike(f"%{normalized}%")).first()

    if procedure is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Procedure not found",
        )

    if current_user is not None:
        db.add(
            RecentView(
                user_id=current_user.id,
                entity_type="procedure",
                entity_id=procedure.id,
            )
        )
        db.commit()

    return _serialize_procedure(procedure, include_relations=True, db=db)
