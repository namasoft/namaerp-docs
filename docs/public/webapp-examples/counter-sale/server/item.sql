-- The item of a scanned barcode, or of a typed item code
select top (1) i.code, i.name1, i.name2
from InvItem i
left join InvItemCode b on b.item_id = i.id and b.code = {code}
where i.commitedBefore = 1 and isnull(i.preventUsage, 0) = 0 and (i.code = {code} or b.id is not null)
order by case when i.code = {code} then 0 else 1 end
