from zipfile import ZipFile
from pathlib import Path
import json

inventory = {}
for path in sorted(Path("raw").glob("20*.zip")):
    z = ZipFile(path)
    files = inventory[path.stem] = {}
    manifest = next(
        (
            n
            for n in z.namelist()
            if n.endswith("manifest.json") and not n.startswith("__")
        ),
        None,
    )
    for key, name in [
        ("yv7e-xc69", "Timely_and_Effective_Care-Hospital.csv"),
        ("xubh-q36u", "Hospital_General_Information.csv"),
    ]:
        if manifest:
            names = [
                r["filename"]
                for d in json.loads(z.read(manifest))
                if d["dataset_id"] == key
                for r in d["resources"]
            ]
        else:
            names = [name]
        if names:
            (n,) = [f for f in z.namelist() if Path(f).name in names]
            files[key] = n
            b = z.read(n)
            if path.stem == "2026-11-12":
                assert b == Path("raw", key).read_bytes()
            try:
                s = b.decode("utf-8-sig")
            except UnicodeError:
                s = b.decode("cp1252")
            Path("raw", path.stem + key[:1] + ".csv").write_text(s)
    assert len(files) in [0, 2]
Path("inventory.json").write_text(json.dumps(inventory, indent=2))
