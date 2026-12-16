import json, shapefile, subprocess
from pathlib import Path
from audit import db, run, report

run("peers")
out = Path("public/v1")
out.mkdir(parents=True, exist_ok=True)


def dump(path, obj):
    path.write_text(json.dumps(obj, separators=(",", ":"), allow_nan=False))


def records(query):
    result = db.execute(query)
    keys = [k[0].lower() for k in result.description]
    return [dict(zip(keys, row)) for row in result.fetchall()]


assert not db.execute(
    "select * from audited where ends<begins or begins is null or ends is null or length(id)!=6 or status='Invalid'"
).fetchall()
assert db.execute("select count(distinct description) from audited").fetchone() == (3,)
report("comparisons", "select * from cards order by vintage,metric,id")
report(
    "cohorts",
    "select vintage,metric,volume,count(*) hospitals,count(gap) eligible,min(n) min_peers,countif(volume!=prior_volume) changed from cards group by all order by 1,2,3",
)
sources = json.loads(Path("sources.json").read_text())
catalog = {}
for item in records(
    "select distinct metric,vintage,begins::varchar as start_date,ends::varchar as end_date,year(volume_start) volume_year,threshold,description from cards order by metric,vintage desc"
):
    key = item["metric"] + "-" + item["vintage"]
    assert key not in catalog
    item["url"] = sources[item["vintage"] + ".zip"]["url"]
    catalog[key] = item
    where = f"""where metric='{item["metric"]}' and vintage='{item["vintage"]}'"""
    rows = records(
        f"""select id,hospital,city,state,volume,score,status,n,reference,q1,q3,gap,signal from cards {where} order by hospital,id"""
    )
    for r in rows:
        for field in ["hospital", "city"]:
            r[field] = " ".join(r[field].title().split())
    dump(out / (key + ".json"), rows)
    details = {}
    for r in records(
        f"""select id,state,raw,sample,footnote,national,prior,previous,prior_gap,prior_volume,at50,pooled,prior_pooled,prior_at50 from cards {where} order by id"""
    ):
        details.setdefault(r.pop("state"), {})[r.pop("id")] = r
    for state, data in details.items():
        dump(out / (key + "-" + state + ".json"), data)
dump(Path("src/catalog.json"), catalog)
states = {
    s.record.STUSPS: [s.record.NAME, s.shape.__geo_interface__]
    for s in shapefile.Reader("raw/map.zip").shapeRecords()
    if s.record.STUSPS in details
}
assert len(states) == 51
dump(Path("raw/states.json"), states)
subprocess.run(["node", "pipeline/map.mjs"], check=True)
