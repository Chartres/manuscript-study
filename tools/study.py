"""Load study.json from the study directory (argv[1] or the current directory)."""
import json, sys
from pathlib import Path


def load(argv=None):
    argv = sys.argv if argv is None else argv
    root = Path(argv[1] if len(argv) > 1 else ".").resolve()
    cfg = json.loads((root / "study.json").read_text())
    cfg["_root"] = root
    return cfg


# The line at the head of a study (Bartók's collections name who sang a tune, where and when):
# "Dr. Zoltán Rényi, notebook, probably 1950s · kept by the family · read 19–20 Nov 2026".
# Each part comes from study.json and shows only if the family gave it.
WORDS = {"en": ("kept by", "read"), "sk": ("uchováva", "prepísané")}


def provenance(cfg):
    kept, read = WORDS.get(cfg.get("lang"), WORDS["en"])
    f = {k: str(cfg.get(k) or "").strip() for k in ("hand", "source", "date", "kept_by", "read_on")}
    parts = [", ".join(v for v in (f["hand"], f["source"], f["date"]) if v),
             f["kept_by"] and f"{kept} {f['kept_by']}", f["read_on"] and f"{read} {f['read_on']}"]
    return " · ".join(p for p in parts if p)
