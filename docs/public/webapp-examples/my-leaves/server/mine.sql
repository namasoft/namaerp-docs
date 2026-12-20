-- loginEmployeeId is filled by the server, so a page cannot ask for the leaves of somebody else
select top (100) v.id, v.code, v.documentFileStatus status, t.name1 typeName1, t.name2 typeName2, v.startDate, v.returnDate
from VacationDocument v
left join VacationType t on t.id = v.vacationType_id
where v.employee_id = {loginEmployeeId}
order by v.startDate desc
