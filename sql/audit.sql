create table profiles as
select regexp_extract(filename,'[0-9-]+') vintage,"Facility ID" id,"Facility Name" hospital,state,"City/Town" city,"Hospital Type" kind,"Emergency Services" emergency
from read_csv('raw/*x.csv',all_varchar=true,union_by_name=true,filename=true);
create table observations as
select regexp_extract(filename,'[0-9-]+') vintage,"Facility ID" id,"Measure ID" metric,"Measure Name" description,score raw, sample,footnote,
strptime("Start Date",'%m/%d/%Y')::date begins,strptime("End Date",'%m/%d/%Y')::date ends
from read_csv('raw/*y.csv',all_varchar=true,filename=true)
where "Measure ID" in ('OP_18b','OP_22','EDV');
alter table profiles add primary key(vintage,id);
alter table observations add primary key(vintage,id,metric);
