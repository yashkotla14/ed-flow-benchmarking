create table peers as
with annual as (
select *,case metric when 'OP_22' then 1 else 30 end threshold
from audited where vintage in ('2025-11-26','2026-11-12') and in_scope),
stats as (
select id,vintage,metric,
count(*) over cohort n,median(score) over cohort typical,
quantile_cont(score,.25) over cohort q1,quantile_cont(score,.75) over cohort q3,
median(score) over broad national
from annual where score is not null and volume is not null
window broad as (partition by vintage,metric,description,begins,ends,volume_start,volume_end
 rows between unbounded preceding and unbounded following exclude current row),
cohort as (partition by vintage,metric,description,begins,ends,volume_start,volume_end,volume
 rows between unbounded preceding and unbounded following exclude current row))
select a.*,s.n,s.q1,s.q3,s.national,case when n>=20 then typical end reference,
score-reference gap,case when n>=50 then gap>=threshold end at50,
score-national>=threshold pooled
from annual a left join stats s using(id,vintage,metric);
create table cards as
select a.*,b.vintage prior,b.score previous,b.gap prior_gap,b.volume prior_volume,
case when a.gap is null then 'Insufficient data'
when b.gap is null then 'No eligible baseline'
when b.ends>=a.begins then 'Overlapping periods'
when b.description<>a.description then 'Measure wording changed'
when a.volume<>b.volume then 'Volume group changed'
when a.gap>=a.threshold and b.gap>=a.threshold then 'Persistent gap'
else 'No persistent gap' end signal,
b.pooled prior_pooled,b.at50 prior_at50
from peers a left join peers b on a.id=b.id and a.metric=b.metric and b.vintage<a.vintage;
