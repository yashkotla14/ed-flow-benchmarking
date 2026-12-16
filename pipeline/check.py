import csv, json
from pathlib import Path
import duckdb
from audit import db, run

run("peers")


def one(query):
    return db.execute(query).fetchone()


assert one("select count(*) from cards where id='010001'") == (4,)
assert (
    one("select count(*) from audited where status='Suppressed' and score is null")[0]
    > 0
)
assert one(
    "select count(*) from audited where footnote is not null and score is not null"
) == (0,)
assert one(
    "select count(*) from cards where metric='OP_18b' and signal='Persistent gap'"
) == (0,)
for day, count, reported in [("2025-11-26", 641, 6), ("2026-11-12", 668, 5)]:

    def rows(kind):
        with open(f"raw/{day}{kind}.csv") as f:
            yield from csv.DictReader(f)

    ids = {
        r["Facility ID"]
        for r in rows("x")
        if r["Hospital Type"] == "Acute Care Hospitals"
        and r["Emergency Services"] == "Yes"
        and r["State"] not in ("PR", "GU", "VI", "AS", "MP")
    }
    clean = [r for r in rows("y") if r["Facility ID"] in ids and not r["Footnote"]]
    volume = {
        r["Facility ID"]
        for r in clean
        if r["Measure ID"] == "EDV" and r["Score"] == "very high"
    }
    rates = {
        r["Facility ID"]: int(r["Score"])
        for r in clean
        if r["Measure ID"] == "OP_22" and r["Facility ID"] in volume
    }
    assert rates.pop("330013") == reported
    assert len(rates) == count and set(
        sorted(rates.values())[(count - 1) // 2 : count // 2 + 1]
    ) == {2}
    assert one(
        f"select n,score,reference,gap from cards where state='NY' and id='330013' and metric='OP_22' and vintage='{day}'"
    ) == (count, reported, 2, reported - 2)
for key, meta in json.load(open("src/catalog.json")).items():
    data = json.load(open(f"public/v1/{key}.json"))
    sql = db.execute(
        "select id,n,score,reference,gap,signal from cards where metric=? and vintage=? order by hospital,id",
        [meta["metric"], meta["vintage"]],
    ).fetchall()
    assert [
        tuple(r[k] for k in ["id", "n", "score", "reference", "gap", "signal"])
        for r in data
    ] == sql
assert one(
    "select score,gap,signal from cards where id='330019' and metric='OP_22' and vintage='2026-11-12'"
) == (None, None, "Insufficient data")
# Synthetic variations run only against the in-memory audit after export checks.
db.execute(
    "drop table cards; drop table peers; update audited set ends='2024-01-01' where vintage='2025-11-26' and metric='OP_22'; delete from audited where volume='very high' and id!='330013' and vintage='2026-11-12' and metric='OP_22' and id not in (select id from audited where volume='very high' limit 19)"
)
run("peers")
assert one(
    "select gap from cards where id='330013' and metric='OP_22' and vintage='2026-11-12'"
) == (None,)
assert one("select count(*) from cards where signal='Overlapping periods'")[0] > 0
assert one("select count(*) from cards where signal='Persistent gap'") == (0,)

# Removing neighbors from the matching date must not backfill from a different period.
db.execute("""drop table cards; drop table peers;
update audited set begins='2024-02-01' where vintage='2026-11-12' and metric='OP_22' and id='330235'""")
run("peers")
assert one(
    "select n,gap from cards where vintage='2026-11-12' and metric='OP_22' and id='330235'"
) == (0, None)

# Isolate malformed values and a revised observation in a miniature source.
db.execute("drop table audited; delete from observations; delete from profiles")
db.execute("""insert into profiles values ('2025-11-26','000001','Fixture','NY','City','Acute Care Hospitals','Yes'),
('2026-11-12','000001','Fixture','NY','City','Acute Care Hospitals','Yes')""")


def insert(vintage, facility, value, footnote=None, start="2023-01-01"):
    db.execute(
        "insert into observations values (?,?, 'OP_22','Fixture',?,null,?,?,'2023-12-31')",
        [vintage, facility, value, footnote, start],
    )


insert("2025-11-26", "000001", "0")
insert("2026-11-12", "000001", "3")
insert("2026-11-12", "000002", "101")
insert("2026-11-12", "000003", "bad")
insert("2026-11-12", "000004", "9", "4")
insert("2026-11-12", "000005", "4")
for facility, start, expected in [
    ("000001", "2023-01-01", duckdb.ConstraintException),
    ("000006", "2023-02-31", duckdb.ConversionException),
]:
    try:
        insert("2026-11-12", facility, "2", start=start)
    except expected:
        pass
    else:
        raise AssertionError(facility)
run("normalize")
assert db.execute(
    "select score from audited where id='000001' order by vintage"
).fetchall() == [(0,), (3,)]
assert one("select count(*) from audited where status='Invalid'") == (2,)
assert one("select status,score from audited where id='000004'") == ("Suppressed", None)
assert one("select kind,score from audited where id='000005'") == (None, None)
print("Data checks passed")
