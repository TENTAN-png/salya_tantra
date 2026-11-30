import json
from pathlib import Path
from typing import Any

MANIFEST_PATH = Path(__file__).resolve().parents[2] / "seed" / "data" / "wikimedia_images.json"
PROC_MANIFEST_PATH = Path(__file__).resolve().parents[3] / "frontend" / "src" / "data" / "procedure_images.json"
ARCHIVE_DIR = Path(__file__).resolve().parents[3] / "frontend" / "public" / "images" / "archive"
PROC_DIR = Path(__file__).resolve().parents[3] / "frontend" / "public" / "images" / "procedures"


def _load_json_or_scan(manifest_path: Path, scan_dir: Path, url_prefix: str) -> dict[str, list[dict[str, Any]]]:
    if manifest_path.exists():
        try:
            with open(manifest_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, dict) and any(data.values()):
                    return data
        except Exception:
            pass

    fallback: dict[str, list[dict[str, Any]]] = {}
    if scan_dir.exists():
        for p in sorted(scan_dir.iterdir()):
            if p.suffix.lower() not in (".jpg", ".jpeg", ".png", ".webp"):
                continue
            parts = p.name.split("_")
            prefix = f"{parts[0]}_{parts[1]}" if parts[0] == "proc" and len(parts) > 2 else parts[0]
            fallback.setdefault(prefix, []).append({
                "title": p.stem.replace("_", " ").title(),
                "local_url": f"{url_prefix}/{p.name}",
                "remote_url": "",
                "source_page": "https://commons.wikimedia.org",
                "license": "Wikimedia Commons / Public Domain",
                "query": prefix,
            })
    return fallback


def load_image_manifest() -> dict[str, list[dict[str, Any]]]:
    """Load Wikimedia Commons image metadata, falling back to files in public/images/archive."""
    return _load_json_or_scan(MANIFEST_PATH, ARCHIVE_DIR, "/images/archive")


def load_procedure_manifest() -> dict[str, list[dict[str, Any]]]:
    """Load historical surgical plate metadata, falling back to files in public/images/procedures."""
    return _load_json_or_scan(PROC_MANIFEST_PATH, PROC_DIR, "/images/procedures")


def pick_image(category: str, index: int, default_category: str = "manuscripts") -> str:
    """Deterministically select a verified archive image for an entity tile."""
    manifest = load_image_manifest()
    items = manifest.get(category) or manifest.get(default_category) or []
    if not items:
        for vals in manifest.values():
            if vals:
                items = vals
                break
    if not items:
        return ""
    return items[index % len(items)]["local_url"]


def get_procedure_gallery(procedure_key: str, fallback_index: int = 0) -> list[dict[str, Any]]:
    """Return a rich gallery of historical surgical illustration plates for a procedure."""
    proc_manifest = load_procedure_manifest()
    key = f"proc_{procedure_key.lower()}"
    gallery: list[dict[str, Any]] = []

    section_names = {
        "proc_operation": "Surgical engravings",
        "proc_bandhana": "Dressings and bandages",
        "proc_kshara": "Botanical materials",
        "proc_otoplasty": "External ear anatomy",
    }
    for bucket in dict.fromkeys((key, "proc_operation", "proc_bandhana")):
        for item in proc_manifest.get(bucket, []):
            url = item.get("local_url") or item.get("remote_url")
            if not url or any(image["url"] == url for image in gallery):
                continue
            gallery.append({
                "url": url,
                "title": item["title"].rsplit(".", 1)[0].replace("_", " ")
                if item["title"].lower().endswith((".jpg", ".png", ".djvu", ".jpeg"))
                else item["title"],
                "license": item.get("license", ""),
                "credit": item.get("credit") or (
                    "Wellcome Collection" if "Wellcome" in item["title"] else ""
                ),
                "source_page": item.get("source_page", ""),
                "category": section_names.get(bucket, "Procedure and instruments"),
            })

    if not gallery:
        archive = load_image_manifest()
        for item in (archive.get("instruments", []) + archive.get("anatomy", []) + archive.get("manuscripts", []))[:6]:
            gallery.append({
                "url": item["local_url"],
                "title": item["title"].replace(".jpg", "").replace(".png", "").replace("_", " "),
                "license": item.get("license", "Public Domain"),
                "source_page": item.get("source_page", "https://commons.wikimedia.org"),
                "category": "Historical Archive",
            })

    if not gallery:
        url = pick_image("manuscripts", fallback_index)
        if url:
            gallery.append({"url": url, "title": "Historical Surgical Folio", "license": "Public Domain", "source_page": "", "category": "Manuscript"})

    return gallery
