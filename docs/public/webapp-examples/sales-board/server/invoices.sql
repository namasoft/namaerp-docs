select top (50) i.id, i.code, i.valueDate, c.name1 customerName1, c.name2 customerName2, i.netValue
from SalesInvoice i
join Branch b on b.id = i.branch_id
left join Customer c on c.id = i.customer_id
where i.commitedBefore = 1
  and {[xBetween],i.valueDate,fromDate,toDate}
  and {x=,b.code,branchCode}
  and ({legalEntityNotUsedInSecurity} = 1 or {xIN,i.legalEntity_id,accessibleLegalEntityIds})
  and ({branchNotUsedInSecurity} = 1 or {xIN,i.branch_id,accessibleBranchIds})
order by i.valueDate desc, i.code desc
