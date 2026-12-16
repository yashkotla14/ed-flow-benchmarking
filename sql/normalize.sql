create table audited as
with parsed as (
select o.*,p.hospital,p.city,p.state,p.kind,p.emergency,v.raw volume_raw,v.begins volume_start,v.ends volume_end,
case when v.footnote is null and v.raw in ('low','medium','high','very high') then v.raw end volume,
try_cast(o.raw as double) num
from observations o left join profiles p using(vintage,id)
left join observations v on o.id=v.id and o.vintage=v.vintage and v.metric='EDV'
where o.metric!='EDV')
select *,case
 when regexp_matches(footnote,'(^|, )(1|4)($|,)') then 'Suppressed'
 when regexp_matches(footnote,'(^|, )(7|12)($|,)') then 'Not applicable'
 when raw is null or raw='Not Available' then 'Not reported'
 when num is null or not isfinite(num) or num<0 or (metric='OP_22' and num>100) then 'Invalid'
 when footnote is not null then 'Footnoted'
 else 'Reported' end status,
coalesce(kind='Acute Care Hospitals' and emergency='Yes' and state not in ('PR','VI','GU','AS','MP'),false) in_scope,
case when status='Reported' and in_scope then num end score
from parsed;
