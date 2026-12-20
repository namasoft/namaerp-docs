-- FOR JSON writes a binary id in base64, so the ids of the lines are converted to hex.
-- The documents given to this driver that are not confirmed yet. date1 holds the day of the confirmation (see confirm.groovy)
select d.id, d.code, d.valueDate, c.name1 customerName1, c.name2 customerName2, c.mobile,
       (select convert(varchar(32), l.id, 2) id, l.itemCode, l.itemName1, l.itemName2, l.quantityPValue quantity
        from DeliveryLine l where l.deliveryDocument_id = d.id order by l.lineNumber for json path) lines
from DeliveryDocument d
left join Customer c on c.id = d.customer_id
where d.commitedBefore = 1 and d.driver_id = {loginEmployeeId} and d.date1 is null
order by d.valueDate, d.code
