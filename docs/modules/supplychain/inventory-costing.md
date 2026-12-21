---
description: "How Nama tracks inventory cost by FIFO or moving average, what to do when a receipt carries the wrong cost, and the documents that adjust cost: additional costs on receipts, Cost Revaluation, Finished Product Pricing and freezing cost at close."
entities: [ReceiptAdditionalCost, CostRevaluation, FinishedProductPricing, FrozenCostAccounts]
---
# Inventory Costing & Revaluation

Inventory quantity is only half the truth; the other half is its **value**. This guide gathers the documents that adjust your inventory's cost: distributing additional charges across receipts, revaluing cost, and freezing cost at period close.

## How the System Tracks Cost

The system keeps each item's cost and updates it with every movement according to the company's costing method. There are exactly two: **First In First Out (FIFO)** and **moving average cost**. The choice is made once for the whole company in the **Issue Cost Policy** of [Costing Configuration](/modules/supplychain/configuration/costing-configuration#Costing-Method); there is no per-item or per-sector method. Each receipt adds to the cost layers and each issue takes from them the same way, so cost of goods sold and inventory value stay consistent.

That work does not happen inside the save. Saving a stock document raises an **inventory transaction request**, and the costing runs when that request is processed, moments later. It is why a freshly saved issue can show no cost yet, and why a costing question is often really a processing question: the request is queued, or it failed. [Business Requests](/platform/background-processing/business-requests) is where you look at it, and [Costing Configuration](/modules/supplychain/configuration/costing-configuration) covers what the system does with a receipt whose own cost has not been settled yet — the usual reason an issue comes out at zero.

But reality imposes cases where this automatic tracking needs intervention: freight charges that arrive after the receipt, a market value that drops, or a monthly close at which cost must be fixed. Those are the cases this page covers.

## When a Receipt Carries the Wrong Cost

Most wrong costs start from a wrong entry rather than from the costing itself: a purchase entered at the wrong price, or against the wrong item. Issues are priced from the average that receipts build, and uncosted receipts can copy their cost from the latest purchase (see [Ignore Current Average for Uncosted Receipt](./configuration/costing-configuration.md#Uncosted-Receipts)), so one wrong line can spread across many documents.

**Correcting it.** Fix the source document — the price or the item on the purchase — and save it. Saving raises a new inventory transaction request, and processing it recalculates that item's cost from the document's position onwards: it starts from the balances stored for the movements before it and replays everything after, recalculating uncosted receipts, returns and stock-taking receipts on the way. If you change a costing setting to repair the damage, the change alone recalculates nothing; reprocess the inventory transaction request of a document of that item dated before the first wrong one from [Business Requests](/platform/background-processing/business-requests), and the recalculation runs forward from there. When many items are affected on an installation that costs by moving average, **Partial Reprocess of Average Cost (Fast)** on [Reprocessing Quantity, Cost, and Stock Ages](/admin/reprocessing/reprocess-qty-and-cost) reprocesses every item from a date.

**Where a recalculation keeps the old cost.** Uncosted receipts, returns and stock-taking receipts keep the cost they have:

- in a period that **When to recalculate cost of uncosted receipt, returns, and stock taking** treats as closed;
- when they covered an overdraft and **Do not Re-Calculate Sales Return and Stock Taking, Uncosted Receipt Cost From Overdraft** is on;
- when **Line Cost** is the cost source that answers for them.

In those cases, adjust the value with a [Cost Revaluation](#Cost-Revaluation-CostRevaluation).

**Telling a wrong first calculation from a later change.** For support staff who query the database: every cost line (the `CostInTransLine` and `CostOutTransLine` tables) keeps, beside its current `unitCost`, a `firstUnitCost` column — the first non-zero unit cost the line was ever given, never overwritten afterwards. If the two match, the line has carried this cost since it was first processed. If they differ, something processed later changed it: a back-dated document, a correction to a source document, or a change to the costing settings. Changing the **item** on a document line, as opposed to its price or quantity, removes the old cost line and creates a new one, so its `firstUnitCost` history goes with it — note the old cost before correcting if you still need to trace where it came from.

## Additional Costs on Receipts (ReceiptAdditionalCost)

The supplier's item price isn't the whole true cost. There's freight, insurance, customs, clearance, and commissions. The **Additional Cost** document distributes these charges across the receipt's items to arrive at the true **landed cost**.

![Additional cost screen in NaMa ERP](../../ar/modules/supplychain/images/inventory-costing/additional-cost-en.png)

### How It Works

You link the document to the relevant receipt (or purchase order), then enter the charge lines. Each charge line names an **Expense Item**, and the expense item's **Distribution on items** decides how that charge is spread across the items: on value, quantity, weight, volume, length, density or area, on N1, N2 or N3, on the total average sales price (assembly documents), or manually. Free item lines get no share and are left out of the totals unless the expense item has **Distribute On Free Items** (`distributeOnFreeItems`) ticked. The result is that each item's cost rises by its fair share of the charges, so inventory value - and therefore cost of sale - reflects the true cost, not the supplier price alone.

The document supports automatic, manual, and calculated lines, and supports scheduling payment of external charges via scheduling templates, linking charges to their payees over time.

Payments on the Receipt Additional Cost:

- Picking a supplier in **Subsidiary** fills **Payment Template** (`paymentTemplate`) from the supplier's own payment template, and the currency and rate from the supplier's account.
- On save, the template builds the **Payments** grid (`scheduleLines`: installment code, payment percentage, value, remaining) on **Net Rate in Doc Currency** (`netInDocCurrencyRate`): the lines' total less their discount, plus tax, in the document's currency. The rules are those of [payment schedules](/modules/invoicing/payment-schedules-user-guide).
- **Total paid** (`totalPaid`) is the sum of the **External Payment Lines** that count towards the balance, so it is zero until a payment is linked. **Remaining** (`remaining`) is the total after taxes in the document's currency less **Total paid**.

::: tip Additional Costs and Letters of Credit
In imports via letters of credit, the LC charges (freight, insurance, customs, bank commissions) are accumulated and loaded onto the goods within the LC path. See [Letters of Credit](./letters-of-credit.md).
:::

## Cost Revaluation (CostRevaluation)

Sometimes the quantity is right but the **value** needs adjusting. The **Cost Revaluation** document changes items' cost without changing their quantities - no physical movement, accounting effect only.

![Cost revaluation screen in NaMa ERP](../../ar/modules/supplychain/images/inventory-costing/cost-revaluation-en.png)

Use cases:
- **Market value decline**: electronics bought at a high price, then a newer model is released, so their value is reduced to match the market (lower of cost or market).
- **Obsolescence**: old stock that won't sell at full price, so its value is adjusted to the expected recoverable amount.
- **Correcting cost errors**: items received at the wrong cost, restored to the correct cost.

The location and quantity stay the same, and only the value balance in the books changes, with an accounting entry reflecting the value difference.

## Finished Product Pricing (FinishedProductPricing)

When you assemble or manufacture a finished product, its cost accumulates from its components. The **Finished Product Pricing** document captures this roll-up: it gathers component costs from the bill of materials (BOM) or the assembly document, allocates co-products and indirect additional costs, and arrives at the final cost of the assembled product. This document complements the [Assembly & Packaging](./assembly-and-packaging/) path from the costing side. Full production costing (labor and overhead for production orders), however, lives in the [Manufacturing module](/modules/manufacturing/).

## Freezing Cost at Close (FrozenCostAccounts)

When you close an accounting period (month-end, for example), you don't want late receipts or back-dated corrections to move the cost figures in the general ledger after statements are issued. A **Freeze Of Cost Effects On Accounts** record names one legal entity and a **From Date** to **To Date** range. While it exists, an inventory transaction request of that legal entity whose value date falls in the range raises no journal entry for its cost. The stock side still calculates and recalculates cost as usual; only the general-ledger effect of that cost is held back, so the statements built on the period keep their numbers.

To keep a batch from being used for a while (a recall or a quarantine), use **Prevent Using Batch**; see [Warehouses and Locators](/modules/supplychain/warehouses-and-locators#Taking-a-Batch-Out-of-Circulation-Prevent-Using-Batch).

## Actions on these screens

**On the Receipt Additional Cost:** **Collect Items** fills the cost lines from the receipt, letter of credit or shipment named on the header, so the cost is spread over what actually arrived; **Generate Payments** splits the document's value into an instalment schedule, asking for the number of payments, the period and its unit, the start date, a grace period, down / first / second / last payment values and a rounding mode.

**On the Finished Product Pricing:** **Collect Materials** fills the materials grid from the products being priced and the document's term; **Recalculate Materials Qty** re-derives those material quantities after the product quantities change; and **Collect CoProducts**, on the details page, fills the co-products grid from the products.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *No items found to distribute the additional cost on* — «لا توجد أصناف لتوزيع التكاليف الإضافية عليها» | The receipt, order or shipment named on the Additional Cost header carries no item lines for the charges to be spread over, and the document's term does not allow an empty system distribution grid. | Point the header at a document that really has item lines and run **Collect Items** again, or — if an empty distribution grid is intended — enable the term's *Allow Empty Sys Distribution Lines* option. |
| *You can only use one assembly document per receipt additional cost document* — «يمكنك استعمال سند تجميع واحد فقط في سند تكاليف استلام إضافية» | The document lists more than one costed document and one of them is an assembly document. | Give the assembly document an Additional Cost document of its own and enter the remaining charges on a separate document. |
| *You can not have more than one document type in receipt additional cost documents* — «لا يمكنك استعمال أكثر من نوع مستند في سند تكاليف استلام إضافية» | The costed documents listed on this document are of different types — a receipt and a shipment, for example. Purchase orders and purchase invoices count as one type. | Split the charges so each Additional Cost document distributes over one document type only. |
| *Line {0} has a different costed document {1} than expected {2}* — «السطر رقم {0} مرتبط بمستند تكلفة مختلف {1} عن المستند المتوقع {2}» | A manual or system cost line names a costed document other than the one on the header. | Clear the costed document on that line so it follows the header, or change it to the header's document. |
| *You can not use the order {0} as from doc for invoice {1} because it was used before with the invoice {2} and the order was found in the receipt additional cost {3}* — «لا يمكن استخدام المستند {0} كبناءً على للفاتورة {1} لأنه استخدم من قبل الفاتورة {2} ووجد في مستند تكاليف الاستلام الإضافية {3}» | Raised while saving a purchase invoice built on an order whose charges were already distributed by an Additional Cost document against a different invoice. One order's costs cannot follow two invoices. | Either build the invoice on the order that is still free, or open the Additional Cost document and repoint it at the invoice you are saving. |
| *FIFO is not supported for Cost Revaluation* — «التكلفة فيفو لا تدعم إعادة تقييم المخزون» | The costing method in Supply Chain configuration is First In First Out. Cost Revaluation works only with moving average cost. | Adjust value through a document the costing method supports (a stock adjustment, or an Additional Cost document on the receipt) instead of Cost Revaluation. |
| *You can not choose assembly BOM {0} twice in products lines* — «لا يمكن اختيار طريقة التجميع {0} مرتين في سطور المنتجات» | A product line on Finished Product Pricing names the same assembly method in two of its semi-finished assembly slots. | Name each assembly method once on the line. |
| *You can not choose BOM {0} twice in products lines* — «لا يمكن اختيار مكونات المنتج {0} مرتين في سطور المنتجات» | A product line on Finished Product Pricing names the same bill of materials in two of its semi-finished slots. | Name each bill of materials once on the line. |
| *Legal entity can not be PUBLIC* — «لا يمكن أن تكون الشركة عام» | Frozen Cost Accounts was saved with the legal entity left public (shared across companies) or set to a composite one. Freezing cost has to name one real company. | Choose a single legal entity, and make one record per company if you are freezing several. |
| *User {0} is not authorized to perform this action* — «المستخدم {0} غير مسموح له باتخاذ هذا الإجراء» | Frozen Cost Accounts may only be saved by `admin` or by a user whose settings allow editing frozen cost accounts. | Ask an administrator to save the record, or have that allowance added to your user's settings. |
| *You have disabled cost effect on the legal entity {0} from {1} to {2}. Please make sure you intended this* — «لقد قمت بإيقاف تأثير التكاليف على شركة {0} من {1} إلى {2}. برجاء التأكد من ذلك» | A warning rather than a refusal — it appears on every Frozen Cost Accounts save, restating the company and the date range whose cost effects will no longer reach the accounts. | Read back the dates and the company; if they are right, confirm and the record saves. |

## Next Steps

- [Receiving Stock](./receiving-stock.md) - where inventory cost begins
- [Stock Taking](./stock-taking.md) - reconciling quantities before fixing values
- [Assembly & Packaging](./assembly-and-packaging/) - building products and rolling up their costs
- [Letters of Credit](./letters-of-credit.md) - import costs via letters of credit
