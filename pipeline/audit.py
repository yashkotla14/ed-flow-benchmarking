import duckdb
from pathlib import Path

db = duckdb.connect()


def run(file):
    db.execute(Path("sql", file + ".sql").read_text())


run("audit")
run("normalize")


def report(name, query):
    db.execute(f"copy ({query}) to '{name}.csv' (header)")


report(
    "coverage",
    """select vintage,metric,begins,ends,volume_start,volume_end,description,count(*) total,count(distinct state) jurisdictions,countif(kind is null) unmatched,countif(in_scope) acute_ed,count(score) clean,count(score) filter(volume is not null) grouped,count(distinct state) filter(score is not null and volume is not null) states_with_dc from audited group by all order by 1,2""",
)
report(
    "missing",
    """select vintage,metric,status,footnote,in_scope,count(*) n,countif(try_cast(sample as int) is null) missing_sample,countif(volume is null) missing_volume from audited group by all order by 1,2,3""",
)
