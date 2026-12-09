"""The line at the head of a study: whose hand, roughly when, who kept it, when it was read.
Each part shows only if the family gave it. Run: python -I tests/provenance_test.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
from study import provenance

full = {"hand": "Dr. Zoltán Rényi", "source": "notebook", "date": "probably 1950s",
        "kept_by": "the family", "read_on": "19–20 Nov 2026"}
assert provenance(full) == "Dr. Zoltán Rényi, notebook, probably 1950s · kept by the family · read 19–20 Nov 2026"
assert provenance({**full, "lang": "sk", "kept_by": "rodina", "read_on": "19.–20. 11. 2026"}) == \
    "Dr. Zoltán Rényi, notebook, probably 1950s · uchováva rodina · prepísané 19.–20. 11. 2026"
assert provenance({"hand": "Grandma", "read_on": "3 Dec 2026"}) == "Grandma · read 3 Dec 2026"
assert provenance({"kept_by": "Aunt Eva"}) == "kept by Aunt Eva"
assert provenance({"hand": "  ", "lang": "xx"}) == ""   # nothing given, nothing shown; unknown language → English words
print("provenance: ok")
