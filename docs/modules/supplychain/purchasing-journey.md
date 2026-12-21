---
description: "The purchasing cycle step by step: Item Request and consolidated requests, quotation requests and price comparison, the Purchase Order and proforma, receiving goods, the Purchase Invoice and three-way matching, payment, and purchase returns."
entities: [PurchaseOrder, PurchaseInvoice, ItemRequest, PurchaseQuotation, PurchaseQuotationRequest, PurchasePriceComparing, ConsolidatedPurchaseReq, PurchaseReturn, PurchaseReturnReq, ProformaPurchaseInvoice, PurchaseDocumentUpdate, ManufacturerCertificate]
---
# The Purchasing Journey

Let's follow the complete story of how items get purchased - from "we need something" to "it's in our warehouse and we've paid for it." This journey involves many people, documents, and decisions. Understanding the flow helps you know which document to use when.

## The Full Picture

Before diving into details, here's the typical purchase path:

```
Need → Request → Quotations → Comparison → Purchase Order → Receipt → Invoice → Payment
```

Not every purchase passes through every step (sometimes you jump straight to the purchase order), but understanding the full path helps you choose the right level of process for each case.

![Purchase order list in NaMa ERP](../../ar/modules/supplychain/images/purchasing/purchase-order-list-en.png)

## Step One: Identifying the Need

Every purchase begins with a need. Someone in your organization realizes they need something.

### Item Request (ItemRequest)

The **Item Request** is the starting point. Think of it as a formal "shopping list" that says: "we need 500 kg of steel, 200 nails, and 50 liters of paint for the production line next week." It includes the requested items and their quantities, when they're needed, the reason (production order, project, stock replenishment), and the urgency.

These requests are created by production planners, department heads, project managers, and warehouse keepers. They then pass through an approval workflow where managers review necessity, budget compliance, whether some is already in stock, or whether to consolidate with other requests.

### Consolidating Requests (ConsolidatedPurchaseReq)

Multiple small requests can be consolidated. The **Consolidated Purchase Request** gathers different departments' needs by supplier, by category, or by urgency. Why consolidate? Because it reduces shipping costs, raises negotiating power (larger orders = better prices), reduces administrative overhead, and simplifies supplier management.

## Step Two: Getting Quotations

Now you know what you need. It's time to find out who can supply it and at what price.

### Quotation Request (PurchaseQuotationRequest)

The **Purchase Quotation Request** is sent to potential suppliers asking: Can you supply these items? At what price? In what delivery timeframe? On what payment terms? It's usually sent to several suppliers (3-5 is common) to get competitive prices, including clear item specifications so everyone quotes on the same thing.

Its **Status** (`status`) is picked by hand: In Progress, Expired, Canceled, Satisfied, Unsatisfied, Received, Other1, Other2. **Status Change Date** (`statusChangeDate`, read-only) is set to the current date and time on every save that changes the status.

### Receiving Quotations (PurchaseQuotation)

Suppliers reply with their quotes, recorded as **Purchase Quotation** documents. Each captures the offered prices per item, the promised delivery time, payment terms, a validity period, and any notes. The reality is that not all suppliers reply on time, some prices are high, and some quotes have hidden conditions - which is where comparison helps.

Its **Status** (`status`) is picked by hand: Submitted, Expired, Canceled, Disqualified, Qualified, Rejected, Received, Other1, Other2; **Status Change Date** (`statusChangeDate`) is stamped the same way. The status decides whether the price comparison collects the quotation (below).

### Comparing Quotations (PurchasePriceComparing)

The **Purchase Price Comparing** document places all quotes side by side for analysis:

| Item | Supplier A | Supplier B | Supplier C | Delivery A | Delivery B | Delivery C |
|------|-----------|-----------|-----------|-----------|-----------|-----------|
| Steel | 2.50/kg | 2.30/kg | 2.60/kg | 5 days | 7 days | 3 days |
| Nails | 0.10/pc | 0.12/pc | 0.09/pc | 5 days | 7 days | 3 days |

**Decision factors beyond price:** quality (cheapest isn't always best), reliability (do they deliver on time?), payment terms (the difference between 30 and 60 days of credit affects cash flow), existing relationships, and service and support. The document supports an approval workflow to approve the chosen supplier.

## Step Three: Issuing the Purchase Order (PurchaseOrder)

After comparing quotes, choosing the supplier, and getting approval, it's time for the formal order! The **Purchase Order** is the document that says: "Dear supplier, please supply these items on these terms."

What makes it formal? It's a commitment between both parties, specifying the items and quantities, the agreed prices, delivery terms (where and when), payment terms (when and how), and an order number that's a reference for you and the supplier. It includes your details (company, delivery address, billing address, contact), the supplier's details, item lines with descriptions, quantities, units, and prices, terms (delivery date and location, shipping method, currency, tax handling), and totals (subtotal, discounts, taxes, grand total).

![Purchase order screen in NaMa ERP](../../ar/modules/supplychain/images/purchasing/purchase-order-edit-en.png)

### The Proforma Alternative (ProformaPurchaseInvoice)

Sometimes you need a not-quite-binding purchase order - perhaps for budget approval, preliminary sign-off, or requesting a letter of credit. Use the **Proforma Purchase Invoice** for these "semi-formal" orders not yet committed.

### After Sending the Order

Once sent, the supplier confirms receipt, the order enters an "open" state, and you await delivery while the system tracks: what's been received? What's still pending? You can track the order's status: open (nothing received), partially received, fully received, cancelled.

## Step Four: Receiving the Goods

The truck has arrived! Time to receive what you ordered. Physically: the truck delivers the goods, the receiving clerk counts and inspects them, compares the received quantity to the packing list, and the packing list to the purchase order. In the system: you create a stock receipt linked to the purchase order, enter the actually-received quantities, and record any discrepancies.

**Common discrepancies:** ordered 100 but received 95 (shortage), or received 105 (surplus), or received the wrong item, or damaged items, or the correct quantity with wrong specifications. Each case needs handling: accept partial and wait, accept all, reject and return, or accept the good and reject the damaged. Receiving details are in [Receiving Stock](./receiving-stock.md).

For critical items, use two-step receiving via [Receipt Inspection](./quality-control.md): an initial receipt into the inspection area, then a quality check, then a final decision to accept, reject, or partially accept.

## Step Five: Receiving the Invoice (PurchaseInvoice)

After days or weeks (or sometimes with the goods), the supplier sends the **Purchase Invoice**: "I delivered these goods, pay us this amount." It includes the supplier's invoice number, its date, due date, payment terms, your purchase order reference, the received item lines with prices and taxes, and a summary of subtotal, discounts, freight, other charges, taxes, and total.

### Three-Way Matching

Best practice is to match three documents:
1. **Purchase order**: what you agreed to buy
2. **Receipt document**: what you actually received
3. **Purchase invoice**: what the supplier bills

Verify that quantities match (or differences are explained), prices match the agreement, the arithmetic is correct, and terms are as agreed. Pay only invoices that pass three-way matching; discrepancies warrant investigation and resolution.

### What the System Does

When the purchase invoice is saved (not as a draft): if no receipt was created yet, the system can create one automatically so stock increases; accounting entries are made (debit inventory asset or expense, debit recoverable input tax, credit supplier payables); and a payment schedule is created based on the payment terms with due-date reminders.

## Step Six: Payment

Eventually you pay the supplier via bank transfer, cheque, cash, or other means. The system tracks which invoices are paid, when, how much, by what method, and the remaining balance. **Payment schedules** on the invoice (a payment after 30 days, another after 60) are tracked via schedule lines, while **external payment lines** link the invoice to payment vouchers in accounting, completing the link between payables and cash/bank. (Payment and scheduling details are in the Invoicing and Accounting modules.)

## Handling Returns (PurchaseReturn)

Things can go wrong, and you need to return items. The **Purchase Return** reverses the purchase in cases of defective items arriving, wrong items shipped, failing quality inspection, or ordering excess that the supplier accepts back.

**The process:** obtain return authorization from the supplier, then create a return linked to the original purchase, issue the items from your warehouse and ship them to the supplier, await the credit note, and apply it to the payables balance. **Accounting effect:** credit inventory (reducing the asset), debit payables (reducing the liability). And if you've already paid, you may get a credit note for future purchases or a cash refund.

Most returns are entered directly as a Purchase Return. A **Purchase Return Request** (PurchaseReturnReq) is optional - use it when returns need an approval step: the warehouse identifies the items, purchasing contacts the supplier for authorization, then the actual return is created from the request.

## Special Scenarios and Tools

- **Import purchases**: For international purchases with their customs, freight, and payment guarantees, the path is managed via [Letters of Credit](./letters-of-credit.md) with their documents (the LC proforma invoice and shipment invoices within it).
- **Post-purchase adjustments**: When you need to adjust a purchase after the fact (a late supplier discount, a quantity correction, additional charges, a tax adjustment), the **Purchase Document Update** (PurchaseDocumentUpdate) handles it - think of it as "adjustments" to the original purchase.
- **Purchase forecasting**: To turn purchasing from reactive to proactive, see [Purchase Forecast](./purchase-forecast.md).
- **Manufacturer certificates**: The **Manufacturer Certificate** (*Purchases → Master Files → Manufacturer Certificate*) is a filing place for the certificates a supplier provides — conformity, origin, analysis. You pick the supplier, then list the items with up to five attached files and a remark each. It is reference only: no purchase document checks it.

## Actions on this screen

The purchase documents follow the same two habits as the sales side: a **Collect** button that gathers what already exists, and an **Apply** button that turns what was gathered into priced lines.

**On the Purchase Invoice:**

- **Collect** — asks for a **from date** and a **to date** and fills the stock-documents grid with the receipts already taken from this supplier, in the invoice's warehouse when it has one, that have been committed at least once, are not flagged *Do Not Auto Collect In Invoices*, and have not been invoiced yet. Contact and subsidiary narrow the search too, but only when the term has *Consider Contact In Collecting Stock Documents Inside Invoices* / *Consider Subsidiary In Collecting Stock Documents Inside Invoices* switched on.
- **Apply Receipts** — turns those receipts into priced invoice lines, using the invoice's price classifiers, tax settings, classification and term.
- **Create Inventory Doc.** — for an invoice typed by hand, generates the Stock Receipt and opens it.
- **Generate payment voucher** — the invoice must be saved; creates a payment voucher for the whole remaining value against the supplier and opens it as a new record. **Generate Payment Voucher For Selected Payments** does the same for only the instalment lines you ticked that still have something remaining. **Collect Payment Vouchers** brings existing vouchers onto the invoice instead.
- **Generate Payments** — splits the remaining value into an instalment schedule, asking for the number of payments, the period between them and its unit, the start date, a grace period, a day of the week, down / first / second / last payment values, and a rounding mode.

**On the Purchase Order and the Proforma Purchase Invoice:**

- **Copy Lines To Receipt Lines** — copies the order's detail lines into its receipts grid, so the expected deliveries start from what was ordered instead of being typed again.
- **Generate Payments** — the same scheduling dialog as on the invoice. It is also on the Purchase Quotation and the Purchase Quotation Request.

**On the Consolidated Purchase Request:**

- **Collect Requests** — gathers the open item requests that fall inside the ranges you set on the header (dates, item request, requester, supplier, legal entity, analysis set, branch, sector, department) and fills both the requests grid and its lines.
- **Generate Purchase Quotations For Selected Suppliers** — the document must be saved; it asks whether to take quantities from the **approved quantity** on the request lines or the **remaining quantity** on the details (remaining is the default), and then creates one purchase quotation per selected supplier.
- **Generate Purchase Order** — also needs the document saved, and builds a single purchase order from it, carrying the detail lines over.

**On the Purchase Price Comparing:**

- **Collect Quotations Based On Request Or From Doc** — fills the comparison grid with the lines of the purchase quotations whose **Quotation Request** is the one on the header; when the header has no quotation request, it takes the quotations whose **From Document** (`fromDoc`) is the comparing document's **From Document**. With neither filled it refuses with *Select a quotation request or specify the based-on document* — «اختر طلب عرض أسعار أو حدد بناءً على». A quotation is skipped when it was never committed (a draft), when its **Prevent Usage** is ticked, or when its status is in the term option **Quotation Statuses Excluded From Collecting** (`termConfig.excludedQuotationStatuses`; empty = Rejected, Canceled, Disqualified, Expired; see [Purchase Price Comparing options](/modules/supplychain/document-terms/doc-term-document-specific#Purchase-Price-Comparing)).
- **Generate Purchase Orders For Best Prices** — creates the purchase orders that follow from the comparison, one per supplier holding a best price.

**On the Purchase Return:**

- **Collect** and **Apply Receipts** — the same pair, but pointed at stock issues, because a purchase return sends goods back out.
- **collect Installments By From Doc** rebuilds the return's instalment grid from the unpaid instalments of the invoice it was built on, taking the return value from the earliest instalment onward; **Distribute Return Value On All Unpaid installments** spreads it evenly over the unpaid ones instead. Both need a **based on** document.

**On the Purchase Document Update:** **Apply Changes To Purchase Documents** — the document must be saved first; it pushes the changes it carries onto the purchase documents it targets in one run.

**On the Purchase Price List:** **Collect Items**, **Update Details**, **Update Prices** and **calculate Price from Average Cost** are described in [Filling the Lines Without Typing Them](/modules/supplychain/purchase-pricing#Filling-the-Lines-Without-Typing-Them).

## Tips for Effective Purchasing

::: tip Best Practices
**Standardize requests**: Use standardized item requests with clear specifications that prevent misunderstandings and ease comparison.

**Compare before ordering**: Even with preferred suppliers, get competitive quotes periodically; markets change and relationships can become too comfortable.

**Apply three-way matching strictly**: Don't skip matching; it catches errors, prevents fraud, and ensures you pay what you should.

**Track supplier performance**: Note who delivers on time, who has quality issues, and who handles problems well - this data guides your decisions.

**Negotiate payment terms**: Price isn't everything; an extra 30 days to pay can outweigh a 2% discount if cash flow is tight.

**Communicate realistic lead times**: Under-promise and over-deliver beats the opposite.
:::

## Frequently Asked Questions

**Q: Can we create a purchase invoice before receiving the goods?**

A: Yes, but it's not recommended. Best practice is to receive first to verify, then match the invoice to the receipt. Still, invoices sometimes arrive first - the system can create the receipt automatically from the invoice.

**Q: What if the supplier bills a higher price than the purchase order?**

A: The system usually alerts you to price differences, so you either reject the invoice and contact the supplier, accept it if the difference is small and documented, or update the purchase order if prices were renegotiated.

**Q: How do we handle partial deliveries?**

A: Create a receipt for what arrived; the purchase order tracks what's still pending, and when the rest arrives you create another receipt against the same order.

**Q: What happens if we cancel a purchase order after receiving part of it?**

A: You can close the order on the remaining quantities; what was received stays received, and the system no longer waits for the balance.

## In practice

Across Nama installations about 4 in 5 companies record purchase invoices, and nearly all of them receive stock through stock receipts as well. What sets companies apart is which of the two comes first:

| Style | Document chain | How common |
|---|---|---|
| Invoice-first | **Purchase Invoice**, which creates its own Stock Receipt when saved | The most common chain — at least half of companies work this way |
| Receipt-first | **Stock Receipt** first, then a Purchase Invoice built from it with **Collect** and **Apply Receipts** | At least 1 in 4 companies |
| Full order cycle | **Purchase Order** → Stock Receipt → Purchase Invoice | Less common; used where each delivery is checked against an order before it is billed |

- **Purchase orders** are issued by roughly half of companies, and almost all of those go on to invoice; Purchase Order → Purchase Invoice is a common chain.
- **The earlier steps are a minority choice.** About 3 in 10 companies raise Item Requests; where they do, the usual chain is Item Request → approval → Purchase Order → receipt. Purchase quotations are kept by about 1 in 5 companies, and price comparisons and consolidated requests by fewer than 1 in 10 — most companies go straight to the order or the invoice.
- **Returns** are issued by about half of companies in a typical year. Most create the Purchase Return directly; fewer than 1 in 20 put a Purchase Return Request in front of it.
- **Imports**: about 1 in 3 companies spread freight, customs and clearance over their receipts with the [Additional Cost document](./inventory-costing.md#Additional-Costs-on-Receipts-ReceiptAdditionalCost) — where imports are routine, typically one purchase invoice in five carries one. About 1 in 7 companies also follow their imports through [Letters of Credit](./letters-of-credit.md).
- **Inspection before stock**: fewer than 1 in 10 companies route deliveries through [Receipt Inspection](./quality-control.md) first — mostly food and technical goods, where a quality check decides what reaches available stock.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Term: {0} selected for generation document not of type: {1}* — «التوجيه: {0} المختار لإنشاء المستند ليس من نوع: {1}» | The **Consolidated Purchase Request** is generating documents, and the generation term named in its own term belongs to a different document type than the type it is told to generate. | In the request's term, pick a generation term that belongs to the generated document type — a purchase order term for purchase orders, and so on. |
| *Book: {0} selected for generation document not of type: {1}* — «الدفتر: {0} المختار لإنشاء المستند ليس من نوع: {1}» | The same mismatch on the book side: the generation book belongs to another document type. | Pick a book of the generated document type in the request's term. |
| *Could not generate documents for {0}, there are no lines with quantities in the field {1}* — «لايمكن إنشاء مستندات بناءا علي المستند {0}, لايوجد اي سطر به كمية في الحقل {1}» | Generation reads quantities from one nominated field — the remaining quantity on the purchase lines, or the approved quantity on the request lines — and every line has that field empty or zero. The message names the field it read. | Fill the field the message names, or change which field the term generates from. |
| *Error while editing purchase document {0}* — «{0} خطأ اثناء تعديل مستند الشراء» | **Apply Changes To Purchase Documents** on a Purchase Document Update failed on one of its target documents; the message names that document and the real reason follows it, as the messages the document itself raised. | Read the messages underneath this one — they belong to the named document — and open it to fix what they describe. The run stops at the first document that fails. |

## Next Steps

- [The Sales Journey](./sales-journey.md) - the mirror process for selling
- [Purchase Forecast](./purchase-forecast.md) - planning purchases proactively
- [Receiving Stock](./receiving-stock.md) - detailed receiving operations
- [Letters of Credit](./letters-of-credit.md) - import purchases
