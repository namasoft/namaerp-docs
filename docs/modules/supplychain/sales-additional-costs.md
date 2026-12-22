---
description: "The Sales Additional Cost document: recording selling expenses such as transport, installation and commission on a quotation, order or invoice, how they move to the next sales document, their entry and their payment."
entities: [SalesAdditionalCost]
menu: Sales → Documents → Sales Additional Cost
---
# Sales Additional Costs

The **Sales Additional Cost** document records an expense the company bears to complete a sale, such as transport, installation or a commission. It changes neither the stock cost of the items nor the amount the customer owes. Charges that belong in the stock cost go in a [Receipt Additional Cost](./inventory-costing.md#Additional-Costs-on-Receipts-ReceiptAdditionalCost) instead.

## Setup

1. Open the **Expense item** (`AdditionalCost`) and tick **Works As Sales** (`worksAsSales`, off by default). The document's lines list and accept only ticked expense items. Receipt Additional Cost ignores the option.
2. Create a document term and a book for **Sales Additional Cost**. In the term:

| Option | Field ID | What it does |
|---|---|---|
| Cost Type | `termConfig.salesCostType` | **Actual** or **Estimated**. Empty means Actual. |
| Debit / Credit | `termConfig.config.debit` / `termConfig.config.credit` | The entry's account sides. Both are required unless the cost type is Estimated. A side set on the expense item takes precedence. |
| Tax Plan, Tax 1–4 Debit / Credit | `termConfig.taxPlan`, `termConfig.tax1Debit` … `termConfig.tax4Credit` | Tax calculation and its account sides. |
| Discount 1 Debit / Credit | `termConfig.discount1Debit` / `termConfig.discount1Credit` | Account sides of the line discount. |

## Actual and estimated costs

**Cost Type** (`salesCostType`) on the document is read-only and is copied from the term on **every** save, so changing the term affects an old document the next time that document is saved.

| | Actual | Estimated |
|---|---|---|
| Ledger entry | Yes, whatever the source document is, including a quotation | No |
| Payment voucher | Yes | Refused |
| Header total it is added to | **Actual Selling Expenses** | **Estimated Selling Expenses** |

Saving a document again after its term became Estimated removes its entry. It is refused if the document has payments.

## Recording a cost

1. Open the saved sales document and press **Create Sales Additional Cost** (`createSalesAdditionalCost`). A new cost document opens with **From Document** (`fromDoc`) and the dimensions filled in. You can also create it from the menu and pick **From Document** yourself.
2. Choose the book and term, and the header **Subsidiary** (`subsidiary`): the party the cost is owed to.
3. Add one line per expense item with its value. A line's own **Subsidiary** is used in the entry; a line without one uses the header's.
4. Save.

**From Document** is required and can be any sales document except returns: quotations, orders, invoices, and others such as a proforma invoice, a delivery or a car allocation. The page and button described here are on the screens of the Sales Quotation, Sales Order, Sales Invoice and their car equivalents; for other sales documents, create the cost from the menu. One sales document can have several cost documents.

## On the sales document

The **Sales Additional Costs** page of the six sales documents shows:

- **Actual Selling Expenses** (`actualSellingExpenses`) and **Estimated Selling Expenses** (`estimatedSellingExpenses`): read-only header fields with the totals of **Charged Value** (`chargedValue`), which is the line's value after its discount and before tax, in local currency.
- The **Sales Additional Costs** list view: one row per expense line, with its cost document, source document, date, expense item, cost type, value, tax and subsidiary. Expand it to load the rows. They are not fields of the sales document; reports read them from the `SalesAddCostSysEntry` table, where `target` is the sales document and `owner` is the cost document.

Both are updated when a cost document is saved, cancelled or deleted, without saving the sales document again.

## How costs move to the next document

A cost is recorded once, on the document where it happened. Every later quotation, order or invoice in the chain, normal or car, also shows it, with **Source Document** (`sourceDoc`) naming the document it came from. No new entry is made.

| Document | Cost recorded on it | Actual Selling Expenses |
|---|---|---|
| Sales Quotation | 100 | 100 |
| Sales Order from the quotation | 200 | 300 |
| Sales Invoice from the order | 300 | 600 |

- The chain follows **From Document**, including through a Stock Issue between the order and the invoice.
- A cost added to an order that is already invoiced reaches the invoice too.
- A sales document with costs can be used in **one** next quotation, order or invoice only. If that is a partial invoice, it carries the full cost.
- Other documents made from it, such as deliveries, reservations and car allocations, are not limited and do not receive its costs.
- A Sales Return does not reverse the costs.

## Paying a cost

**Total paid** (`totalPaid`) and **Remaining** (`remaining`) are on the cost document's header, for the whole document. Selecting the cost document as **From Document** in a Payment Voucher proposes its remaining amount, to the header **Subsidiary**. Only payment vouchers change the remaining.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *The expense item {0} can not be used in sales additional costs because it is not marked as Works As Sales* — «لا يمكن استخدام بند المصروف {0} في تكاليف المبيعات الإضافية لأنه غير معلم بخيار يعمل كمبيعات» | The expense item is not ticked **Works As Sales** | Tick it on the expense item, or use another one |
| *Document {0} can not be used in sales additional costs* — «لا يمكن استخدام المستند {0} في تكاليف المبيعات الإضافية» | **From Document** is a return, or is not a sales document | Choose the invoice, order or other sales document the expense belongs to |
| *Document {0} has sales additional costs and was already used in {1}, so it can not be used in another document* — «المستند {0} عليه تكاليف مبيعات إضافية وسبق استخدامه في {1}، لذلك لا يمكن استخدامه في مستند آخر» | A second order or invoice is being made from a document that has costs | Edit the existing document {1} instead |
| *Sales additional costs can not be added because document {0} was used in more than one document: {1} and {2}* — «لا يمكن إضافة تكاليف مبيعات لأن المستند {0} مستخدم في أكثر من مستند: {1} و {2}» | The document, or a later one in its chain, was already used in two sales documents | Record the cost on {1} or {2} |
| *Document {0} can not become an estimated cost because it has payments* — «لا يمكن تحويل المستند {0} إلى تكلفة متوقعة لأن عليه مدفوعات» | The term is now Estimated, but the document was paid | Set the term back to Actual, or remove the payment first |
| *Document {0} is an estimated cost and can not be paid* — «المستند {0} تكلفة متوقعة ولا يمكن سداده» | A payment voucher names an estimated cost document | Pay an actual cost document |
