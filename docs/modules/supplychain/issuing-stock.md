---
description: "Issuing stock: the Stock Issue for internal use, samples, losses and damage, the Stock Issue Request, cutting two-dimensional materials, batch and serial selection, the accounting effect and corrections."
entities: [StockIssue, StockIssueReq, ItemCuttingDoc]
menu: Inventory → Issue Documents → Stock Issue
---
# Issuing Stock

What goes in must come out! While [receiving stock](./receiving-stock.md) is about bringing items into your warehouse, issuing is about releasing them for use. Let's explore when, why, and how items leave your inventory.

## The Stock Issue: Your Inventory's Exit Point

The **Stock Issue** (StockIssue) is the official record proving that items left the warehouse at a specific time for a specific purpose. Just like receipt documents, different scenarios call for different handling.

![Stock issue list in NaMa ERP](../../ar/modules/supplychain/images/issuing/stock-issue-list-en.png)

## The General Stock Issue: Your Primary Tool

The stock issue document is your multipurpose tool for taking items out of inventory for any reason other than a direct sale (which has its own path in [The Sales Journey](./sales-journey.md)).

### Common Scenarios

**Internal department use**
The IT department needs 10 laptops for a new project. Create a stock issue to move them from "available" into the department's custody, reduce available stock (so you don't accidentally sell them), and know their location later.

**Samples and demos**
The sales team needs samples for a trade show. Issue them with notes about the purpose, to track what's been distributed vs. available for sale, and book their cost as a marketing expense.

**Shortages, losses, and damage**
During stock taking you discovered a shortage of 5 pieces, or some goods were damaged in storage. The system has no standalone "damage voucher"; the correct way to record any incidental loss or damage is a **stock issue** directed to an appropriate loss account. This formally removes the items from tracked inventory and records the loss in accounting, with the reason documented.

::: warning Natural loss and periodic differences
If the shortage results from natural loss or periodic differences discovered during counting (not a specific damage event), it's better settled through [Stock Taking](./stock-taking.md), not a manual issue.
:::

**Donations**
You donate old equipment to a charity. Issue the items with proper documentation for tax purposes, recording the fair value and the recipient's information.

### How It Works

Every issue document needs:
1. **Source location**: Where are the items taken from? Which warehouse and specific locator?
2. **Items and quantities**: What's leaving and how much? With the unit of measure specified.
3. **Purpose / destination**: Where is it going? A department? A project? A loss account?
4. **Costing method**: Usually automatic, based on the adopted costing method.

The system then reduces the inventory quantity at the source location, decreases inventory asset value, creates accounting entries (crediting inventory, debiting the expense or target account), records the specific serials or batches issued, and updates available quantities.

The Stock Issue and the Stock Issue Request carry a **Shipping Company - shippingCompany** header field (a third party). It is copied with From Document between documents that have it (these two and the sales documents), unless it is listed in the term's fields not copied, and it is a column and a criteria field of the Stock Issue list.

## The Request-First Approach: Stock Issue Request (StockIssueReq)

In many organizations, items aren't issued at random - someone requests them first. The **Stock Issue Request** records what is wanted before anything leaves the warehouse; it moves no stock itself.

**Workflow:**
1. **Request**: The department creates an issue request: "we need 100 kg of material, 50 pieces for work order #12345."
2. **Review**: The warehouse supervisor checks availability, the request's validity, and the reasonableness of quantities.
3. **Approval**: When an [approval definition](/platform/approvals/approvals-system) covers the Stock Issue Request, the request waits for its approvers before it becomes live.
4. **Execution**: The warehouse creates the actual issue document linked to the request.

**Why the extra step?** Because it gives you control (no one takes items without a request and approval), planning (preparing items in advance), visibility (management sees consumption before it happens), and a clear audit trail. This is critical for high-value items, controlled materials, and budget-restricted items.

::: info Issuing to production and specialized departments
Issuing raw materials to production orders has its documents in the **Manufacturing** and **Manufacturing Components (MC)** modules; issuing supplies to patient wards is in **Hospital Management**; and issuing site materials is in **Contracting**. Each of these tracks its cost its own way, so see each module's documentation for those paths. The general stock issue here remains your tool for non-specialized purposes.
:::

## Cutting Two-Dimensional Materials (ItemCuttingDoc)

The **Item Cutting Doc** handles a special case for items whose measures type is **Two Dimensions** (steel, glass and wood sheets, measured by length and width) or **Single Dimension** (bars and profiles, measured by length): when you don't just issue the material, but cut it into smaller pieces of specific dimensions. Any other measures type is refused on the line.

Each line gives the measures of the piece you take from stock and the measures and number of the pieces you want. When the document's term names a **Generated Assembly Doc Book** and a **Generated Assembly Doc Term**, saving the cutting document creates an **Assembly Document** that consumes as many source pieces as the cut needs and receives the requested pieces and the leftover offcuts back into stock, each with its own dimensions.

**Example**: You have a steel sheet measuring 2×3 meters and need several 1×1 pieces. The generated assembly document issues the sheet, receives the 1×1 pieces, and receives what is left of the sheet as offcut pieces of their actual sizes, so the remainder stays in stock rather than disappearing.

::: tip Not for weight loss
The cutting document is for the geometric transformation of items measured by length or by length and width, not for handling weight loss or natural shrinkage (such as meat losing weight); that's handled through [Stock Taking](./stock-taking.md).
:::

## Batch Selection: Which Items Are Issued?

When you have several batches of the same item, which one is issued? When the user enters an item on an issue line, the system lists the lots and other properties that have stock, each with its available quantity, and the user picks one. The order of that list is the stock-rotation policy. It is set once, on the **Qty Suggestion** tab of supply chain configuration, by three keys: **First**, **Second** and **Third Suggestion Order**. Each key is set to *Expiry Date*, *First Receipt Date* or *Search Property*, and each can be ascending or descending.

- The default order is Expiry Date, then First Receipt Date, then Search Property, all ascending. This is **FEFO** (First Expiry First Out): the lot nearest to expiry is offered first.
- To get **FIFO** (First In First Out), put First Receipt Date first.
- To offer the newest stock first, set First Receipt Date to descending.
- To sort one property differently, such as lots, give it its own line in the per-property table on the same tab.

The fields, defaults and the per-property table are documented in [Quantity Suggestion Configuration](./configuration/quantity-suggestion-configuration.md#Suggestion-Order).

## Serial Number Management

For serialized items, issuing requires specifying exactly which serials are leaving. The system displays available serials at the source location, the user selects (or scans) which to issue, the system verifies availability, and on save those serials move from "available" to "issued." Future tracing stays possible: "where is serial #12345?" shows it was issued on such a date to such a destination. This is essential for warranty tracking, recall management, and asset management.

![Stock issue screen in NaMa ERP](../../ar/modules/supplychain/images/issuing/stock-issue-edit-en.png)

## The Accounting Effect of Issuing

Every issue has accounting consequences that depend on the purpose:

- **Issue to a department (internal use)**: credit inventory / debit department expense
- **Issue for samples (marketing)**: credit inventory / debit marketing expense
- **Issue for losses/damage**: credit inventory / debit loss account
- **Issue for repair (returned later)**: credit inventory / debit inventory-under-repair (still an asset!)

The system creates these entries automatically based on the accounting setup you configured for the item and the issue's purpose.

## Correcting Issue Errors

What if you issued too much? Too little? The wrong item?
- **Return via receipt**: if items are returned, create a receipt to bring them back into available stock.
- **Adjustment issue**: if you issued too little, create an additional issue for the remaining quantity.
- **Cancel and re-issue**: clearer audit trail but the most effort.

Choose based on your organization's controls, the time elapsed, and whether downstream operations (like production costing) have already used the issue data.

## Actions on this screen

**Collect Returns** (`CollectReturns`) and **Collect Sub Items Returns** (`CollectSIReturns`) add the lines of saved Sales Returns (or Car Sales Returns) as issue lines. They ask **Date**, **To Date**, **Return Reason**, **From Return**, **To Return** (by code), **Warehouse** and the dimensions; **Date** or **From Return** is required, otherwise *You Should Specify At Least From Date Or From Return* — «يجب إدخال من تاريخ أو من مردود على الأقل». A return line is skipped when its **Return Reason** differs from the one asked, or when an earlier stock issue already took it. **Collect Returns** is also on the Stock Transfer, Issue Stock Transfer and Receipt Stock Transfer.

**Collect Lots** fills the batch on every detail line from what the header warehouse and locator actually hold, following the document's term, instead of picking a batch line by line. It asks first whether to clear the batches already entered — answer no and it only fills the blanks.

## Frequently Asked Questions

**Q: Can we issue items not in stock (go negative)?**

A: It depends on the item's **Over Draft Policy**: **Yes** lets it go negative, **No** refuses the issue, and **Inherited** leaves the decision to the item section and then the company-wide policy. See [Understanding Inventory Items](./understanding-items.md#Inventory-Control-How-Does-Stock-Behave).

**Q: What's the difference between an issue and a transfer?**

A: An **issue** reduces total inventory (items left the organization's control). A **transfer** moves items between locations while the total stays the same. Moving from one warehouse to another is a transfer, covered in [Moving Stock](./moving-stock.md).

**Q: How do we record damaged goods without a "damage voucher"?**

A: Use a stock issue directed to a loss account. This is the system's adopted way to record incidental damage, with the reason documented in the notes.

## In practice

- **Most stock issues are created by another document.** About 4 in 5 companies issue stock, and nearly 9 in 10 of them also issue sales invoices. The commonest chain by far is the sales invoice creating its own stock issue when saved — at least half of companies work this way. Fewer, at least 1 in 15, issue the goods first and invoice later from the issues; the selling styles are compared in [The Sales Journey](./sales-journey.md#In-practice).
- **Purchase returns** send goods back to the supplier through a stock issue too: nearly every company that issues purchase returns also issues stock.
- **Assembly**: about a third of companies that issue stock also run assembly documents, and each one generates its own stock issue for the components it consumes — see [what saving an assembly document creates](./assembly-and-packaging/assembly-documents-and-requests.md#What-saving-creates).
- **The request-first approach** is a minority choice: about 1 in 7 companies raise Stock Issue Requests in a typical year, and among them Stock Issue Request → Stock Issue is a common chain.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Can not save stock document {0} because the document cost effects are frozen by the record {1}* — «لا يمكن تعديل السند {0} بسبب السجل {1}» | A **Freeze Of Cost Effects On Accounts** record covers the document's company and a date range that contains its value date, and that record is set to prevent saving frozen documents. Moving a document *into* the frozen range or *out* of it both count. | Use a value date outside the frozen range, or ask whoever owns the freeze to narrow it or to allow saving. |
| *The document {0} supplier is {1}, while the invoice supplier is {2}* — «المورد بالمستند {0} هو {1} بينما المورد بالفاتورة هو {2}» | The issue names a supplier, and the purchase return it was generated from names a different one. | Make the two agree, or clear the supplier on the issue. |
| *The document {0} customer is {1}, while the invoice customer is {2}* — «العميل بالمستند {0} هو {1} بينما العميل بالفاتورة هو {2}» | The issue names a customer, and the sales invoice it was generated from names a different one. | Make the two agree, or clear the customer on the issue. |
| *The system document {0} is not linked to its invoice {1}* — «المستند الآلي {0} غير مرتبط بفاتورته {1}» | A stock issue (or stock receipt) that an invoice generated as its system document has lost its link back to that invoice, so its stock effect would no longer belong to any invoice. It is refused when it is processed. | Save the invoice named in the message again so it brings its stock document back in line; if the message repeats, have support check the pair. |
| *Item {0} measures type must be single dimension or two dimensions* — «الصنف {0} يجب أن يكون أحادي أو ثنائي الأبعاد» | A cutting document line names an item whose measures type is neither single dimension nor two dimensions — cutting only makes sense for material measured by length, or by length and width. | Remove the line, or fix the item's measures type on its file. |
| *Required length and required width must be bigger than zero* — «الطول و العرض المطلوبين يجب أن يكون أكبر من صفر» | The line's item is two-dimensional and one of the required length or required width is empty or zero. | Enter both required measures on the line. |
| *Required length must be bigger than zero* — «الطول المطلوب يجب أن يكون أكبر من صفر» | The line's item is measured by length only, and the required length is empty or zero. | Enter the length you want cut. |
| *Required length {0} is greater than issue length for item {1}* — «الطول المطلوب {0} أكبر من الطول المصروف للصنف {1}» | You are asking for a cut piece longer than the piece being issued. The message gives the length you asked for. | Reduce the required length, or issue a longer piece. |
| *Required width {0} is greater than issue width for item {1}* — «العرض المطلوب {0} أكبر من العرض المصروف للصنف {1}» | The same check on the width, for a two-dimensional item. | Reduce the required width, or issue a wider piece. |
| *The Length must be greater than zero* — «الطول يجب أن يكون أكبر من الصفر» | The item is measured by length only and the line's length is still empty or zero — the same gap as above, reported by the second of the two checks the screen runs. | Fill the length on the line. |
| *Error while creating account of {0} side for subsidiary {1}  - source type {2} - entity type {3} - account type {4} {5} {6}* — «خطأ أثناء إنشاء التأثير المحاسبي للجانب {0} للذمة {1} - نوع المصدر {2} - نوع المرجع {3} - الحافظة (الحساب) {4} {5} {6}» | The issue's inventory request could not build its entry. With `null` as the subsidiary and `DocumentSubsidiary` as the entity type, the term reads the issue's **Subsidiary** field and that field is empty. An invoice's stock effect is the stock issue it generates, so an invoice's failure shows up on that issue. With a party named instead of `null`, that party's account slot named in the message is empty. | Fill the issue's **Subsidiary**, or the slot named in the message in the party's **Subsidiary Accounts**, then **Reprocess** the issue's inventory request. See [Fixing a Failed Business Request](/admin/troubleshooting/failed-business-requests#The-account-the-term-asks-for-is-missing). |

## Next Steps

Now that you understand receiving and issuing together, learn about:
- [Moving Stock Between Warehouses](./moving-stock.md) - transfers and consolidations
- [Stock Taking](./stock-taking.md) - reconciling differences and natural loss
- [The Sales Journey](./sales-journey.md) - how sold items leave (leading to issues)
