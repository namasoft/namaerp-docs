select b.code branchCode, b.name1 branchName1, b.name2 branchName2, count(*) invoices, sum(i.netValue) netValue
from SalesInvoice i
join Branch b on b.id = i.branch_id
where i.commitedBefore = 1
  and {[xBetween],i.valueDate,fromDate,toDate}
  and {xIN,i.legalEntity_id,accessibleLegalEntityIds}
  and {xIN,i.branch_id,accessibleBranchIds}
group by b.code, b.name1, b.name2
order by netValue desc
