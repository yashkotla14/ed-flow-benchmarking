import gzip, json, subprocess, hashlib, datetime, concurrent.futures
from pathlib import Path

raw = Path("raw")
raw.mkdir(exist_ok=True)
lock = Path("sources.json")
urls = {
    "catalog": "https://data.cms.gov/provider-data/api/1/metastore/schemas/dataset/items",
    "hospitals.json": "https://data.cms.gov/provider-data/api/1/archive/aggregate/theme/hospitals/relative",
    "map.zip": "https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_state_20m.zip",
}


def fetch(item):
    name, url = item
    p = raw / name
    stored = Path("pipeline/pinned", name + ".gz")
    if not p.exists() and stored.exists():
        p.write_bytes(gzip.decompress(stored.read_bytes()))
    if not p.exists():
        tmp = p.with_suffix(".tmp")
        subprocess.run(["curl", "-fsSL", "--retry", "2", url, "-o", tmp], check=True)
        tmp.rename(p)
    return dict(
        url=url,
        sha256=hashlib.sha256(p.read_bytes()).hexdigest(),
        utc=datetime.datetime.fromtimestamp(
            p.stat().st_mtime, datetime.UTC
        ).isoformat(),
    )


if lock.exists():
    pinned = json.loads(lock.read_text())
    urls = {n: v["url"] for n, v in pinned.items()}
else:
    for k in urls:
        fetch((k, urls[k]))
    for x in json.load(open(raw / "catalog")):
        if x["identifier"] in ("yv7e-xc69", "xubh-q36u"):
            assert x["released"] == "2026-11-12"
            urls[x["identifier"]] = x["distribution"][0]["downloadURL"]
            urls["dictionary.pdf"] = x["distribution"][0]["describedBy"]
    for x in json.load(open(raw / "hospitals.json"))["data"]:
        if x["type"] == "theme" and "2024-12-16" <= x["date"] <= "2026-12-16":
            urls[x["date"] + ".zip"] = "https://data.cms.gov" + x["url"]
with concurrent.futures.ThreadPoolExecutor(4) as pool:
    result = dict(zip(urls, pool.map(fetch, urls.items())))
if lock.exists():
    for n, v in result.items():
        assert v["sha256"] == pinned[n]["sha256"], n
else:
    lock.write_text(json.dumps(result, indent=2))
