---
entities: [ContractingAssay]
menu: Contracting → Project Contracting → Contracting Assay
---
# Contracting Assays

The document this page describes is **مقايسة مقاولات** — a *priced bill of quantities*, the classic Arabic construction term for a measured schedule of works with quantities and rates. Its English name in Nama is *Contracting Assay*, and that name is a poor transliteration rather than a translation: nothing is being assayed, nothing is tested in a laboratory. If you read the English screens, read *assay* as *priced bill of quantities* and the document will make immediate sense.

You will find it at **Contracting > Project Contracting > Contracting Assay**, under licence `contracting`.

Our worked example continues the **Tower A** project for **Al-Fanar Development**: a bill of quantities totalling **230,000** across four items of work, carried from the tender documents through to signature as contract `PC-2026-001`.

![The contracting assay screen](../../../ar/modules/contracting/images/project-contracting/contracting-assay-main-en.png)

## What it is for, and how it differs from an offer

The مقايسة and the [contracting offer](/modules/contracting/project-contracting/contracting-offers.md) are siblings. They are built on the same foundation, so the header fields are the same, the terms grid is the same, and both carry a **Convert Contract** button that turns them into a project contract. Four things separate them:

| | Contracting assay (مقايسة) | Contracting offer |
|---|---|---|
| Who it is for | internal — the priced bill of quantities the company works from | the customer — the quotation you submit |
| Cost build-up | no cost-analysis grids | four grids: material, labour, subcontractors, expenses |
| Instalment plan | none | payment template plus a payments grid |
| Accounting | **can create a journal entry**, when its document term carries accounts | creates no journal entry, ever |

In practice organisations use them in one of two ways. Either the estimating department builds the مقايسة straight from the tender's [term sheet](/modules/contracting/setup/contracting-term-sheets.md) and it becomes the internal record of what was bid, with the offer produced from it for the client; or the offer is priced first and **Convert to Assay** produces the مقايسة afterwards as the record that goes forward to contract. Both routes are supported and the module does not prefer either.

## Populating it from a term sheet

The single field that does most of the work is **Term Sheet** (كراسة الشروط). Choosing it copies the sheet's project and customer onto the header, then clones **every** term line and **every** condition line from the sheet into this document. Nothing is left behind and nothing is filtered — you get the whole bill of quantities and then edit it down.

For Tower A, tender sheet in hand, the terms grid arrives as:

| Code | Standard term | Type | UOM | Quantity | Unit price | Total price |
|---|---|---|---|---|---|---|
| `1` | Earthworks | Parent | | | | **50,000** |
| `1.01` | Excavation | Leaf | m³ | 1,000 | 50.00 | 50,000 |
| `2` | Structure | Parent | | | | **54,000** |
| `2.01` | Reinforced concrete | Leaf | m³ | 60 | 900.00 | 54,000 |
| `3` | Masonry and finishes | Parent | | | | **126,000** |
| `3.01` | Blockwork | Leaf | m² | 2,000 | 46.00 | 92,000 |
| `3.02` | Plastering | Leaf | m² | 1,000 | 34.00 | 34,000 |

with the header totalling **230,000**. Parent rows carry no rates of their own — the system zeroes them and re-totals them from their children on every save, so line `1` reads 50,000 because line `1.01` does, and line `3` reads 126,000 because its two children add up to that, and the *Totals* block reports 230,000 before tax and, at 15% VAT, 264,500 after.

The **From Document** (بناءً على) field is the alternative route in: point it at a term sheet, at another مقايسة, or at a contracting offer, and the same copy happens from there. Use *From Document* when you are re-pricing something that already exists, and *Term Sheet* when you are pricing a tender for the first time.

The term-sheet picker is filtered by the document's customer and project, so once you have named the client you only see that client's sheets.

## The terms grid

The columns are the ones you already know from the rest of the module: term code, term categories, the **standard term** that supplies the unit, the default rate and the accounts the eventual entry uses, *Treat As Detail* for a heading term you want to price as an ordinary line here, work area as a reporting dimension, the physical dimensions and the quantity derived from them, unit cost and total cost, unit price, discount, taxes, profit and total price.

**Filled on save.** Saving from the screen or through import fills empty values on every leaf line (the
[estimated budget](/modules/contracting/budgets/contracting-estimated-budget) does the same, dated by its **Start In**):

- **Unit price**, when empty or zero: the [contracting price list](/modules/contracting/setup/contracting-price-lists) price for the line, else the standard term's **Default Unit Price** (only when the line's **UOM** is empty). Price before discount = unit price × quantity. A line with zero quantity is left alone.
- **Unit cost**, when empty or zero, or when the standard term was changed and the unit cost was not: the sum over the standard term's [Contracting Items](/modules/contracting/setup/contracting-standard-terms) rows of (**Productivity**, or the row quantity when empty) × (1 + **Qty Waste Percentage** ÷ 100) ÷ **Executed Contract Quantity** × (the row's unit cost, or the cost element's **Default Purchase Price** when empty). **Total Cost** = unit cost × quantity + **Additional Costs**.
- **Tax 1 / Tax 2 percentage**, only on the document's first save, when the line's percentage and the header's **Tax 1 %** / **Tax 2 %** are both empty: from the standard term's **Tax Plan** for the company and date, else the standard term's **Tax 1** / **Tax 2**.

These columns exist here that the contract's grid does not have:

- **Manual Level** lets you force a line's outline depth instead of letting position decide it.
- **Initial Quantity** (*الكمية المبدئية* - `terms.initialQuantity`) is typed; **Quantity Difference** (`terms.quantityDifference`, read-only) = quantity − initial quantity, recalculated as you type and on save.
- **Term Status** marks a line as *Accepted* or *Rejected* during negotiation. It takes effect in one place: when a contract picks this document in its **Source** field, the **rejected lines are not copied**. The four convert buttons on this screen do not look at the status — they carry every line, or every ticked line. So to keep the client's deletions visible on the bid record and out of the signed contract, either build the contract from its *Source* field, or tick the accepted lines and use a *Selected Lines Only* button.

Term codes behave as everywhere else — **Update Codes** renumbers the whole grid, **Update Empty Term Codes Only** fills the blanks safely, and *Manual Terms Codes* in the header switches automatic coding off. The [standard terms page](/modules/contracting/setup/contracting-standard-terms.md) explains the parent/leaf model and the dotted-code convention in full.

The **Conditions** grid holds the commercial clauses — our 10% retention line, for example. On this document they are a record and a carrier: nothing here calculates from them, and the values in their addition/deduction columns are not maintained by this screen. They earn their keep when the document becomes a contract, because the conversion copies them and on the contract they become live. The **Tasks** grid is likewise a documentary checklist of who does what.

## Two buttons whose names mislead

Both of these do useful work; both are named in a way that sends readers looking for the wrong behaviour.

**تجميع التحليلات** — labelled *Collect Terms* on English screens — does **not** collect terms. It pushes the analysed costs from [term analysis cards](/modules/contracting/setup/contracting-term-analysis-cards.md) onto the term lines this document already has, filling in their unit cost from the analysis. Use it after the terms are in place, when you want the cost side to reflect the analysis cards rather than whatever came off the term sheet. The Arabic label is the accurate one.

**تحديث الأرباح من كراسة الشروط** (*update Profits From Term Sheet*) copies profit percentage, unit price and total price from the matching term sheet line, matched by term code. It is how a company governs its margin centrally: the sheet is the sanctioned rate card, and this button re-imposes it on a document somebody has been editing.

::: tip There is no "copy terms" button on a contract
This is worth stating here because it is the question the pair of buttons above provokes. Terms reach a project contract by **converting** a مقايسة or an offer (or by pointing the contract's *Source* field at one), by choosing a **contract template** on the contract, whose selection triggers the copy, or through the *Copied From Doc* column of a term line. There is no button that copies terms onto an existing contract on demand — see [How terms arrive on a contract](/modules/contracting/project-contracting/contracting-project-contract#How-terms-arrive-on-a-contract).
:::

## Status

The **Status** field has two values, *Initial* (مبدئي) and *Confirmed* (مؤكد), and it is system-maintained — you cannot type into it. A new document reads *Initial*. The contract built from it moves it:

- Committing a [project contract](/modules/contracting/project-contracting/contracting-project-contract) or a [subcontract](/modules/contracting/contractor-contracting/contracting-contractor-contract) whose **Source** is this document sets the status to *Confirmed*. The same commit ticks *Converted To Contract* on the document's term sheet and on its measurements request.
- Deleting that contract, or changing its *Source* to another document, sets the status back to *Initial* and clears the two ticks.

Once the status is *Confirmed*, these refusals follow from it:

| Message | Raised when |
|---|---|
| *Cannot update in confirmed assay* — «لا يمكن التعديل في مقايسة مؤكدة» | you save a change to the confirmed document, unless the contracting configuration option **Allow Making More Than Contractor Contract On The Same Contracting Assay And Editing It After Making Contractor Contract On It** is ticked |
| *Assay is confirmed* — «حالة المقايسة مؤكدة» | you save a contract that newly points its *Source* at the confirmed document: always for a project contract, and for a subcontract only while that same option is not ticked |
| *Sheet is Related to confirmed assay* — «كراسة الشروط مرتبطة بمقايسة مؤكدة» | you save another مقايسة, or a contracting offer, on a term sheet that a confirmed مقايسة already uses |
| *Measurements Request is Related to confirmed assay* — «طلب رفع المقاسات مرتبط بمقايسة مؤكدة» | the same, for the measurements request, when the document being saved has no term sheet |
| *Rejected assay* — «مقايسة مرفوضة» | you save a new project contract or subcontract whose *Source* is a مقايسة whose term sheet or measurements request already carries *Converted To Contract* |

## What it books

This is the one pre-contract document in the owner-side chain that can reach the ledger, and it is easy to miss because it does so **only if you configure it to**. The [document term](/modules/contracting/document-terms/contracting-terms-other.md) carries the accounts, and if none of them is filled the document creates no journal entry at all — which is how most installations run it.

When the accounts are configured, committing the document raises an accounting business request that is processed in the background, and produces one ledger line per priced (leaf) term line:

| Amount from the line | Recorded on |
|---|---|
| Total price | the primary debit and credit accounts on the term |
| Tax 1 value | the tax 1 debit and credit accounts |
| Tax 2 value | the tax 2 debit and credit accounts |

Each pair creates ledger lines only when both of its sides are configured. The subsidiary on the entry comes from the document — the customer, the project, and the main contract when the document is an addendum.

::: info "Debit 2" and "Credit 2" are the primary pair
On every contracting term screen the main accounts are labelled *Debit 2* (مدين 2) and *Credit 2* (دائن 2). There is no *Debit 1* to find — the numbering is historical. These are the accounts to set.
:::

If the document has accounts configured and you cannot see the entry immediately, that is expected: the effect is a background business request. Failed requests are visible in the **Business Requests** list view, where you filter by status and use **More → Reprocess / Recommit**.

## Actions on this screen

All of them sit above the terms grid; the first two need the assay saved.

- **Collect Terms** — despite the English label, it pushes the analysed costs from the committed term analysis cards that point at this assay onto its term lines, then saves the assay (see [Two buttons whose names mislead](#Two-buttons-whose-names-mislead)).
- **update Profits From Term Sheet** — copies profit percentage, unit price and total price from the matching term-sheet lines.
- **Update Codes** — renumbers every term line from scratch by walking the grid top to bottom (`1`, `1.1`, `1.2`, `2` …), following the parent/leaf type of each line. It overwrites codes you typed yourself.
- **Update Empty Term Codes Only** — the safe version: gives a code only to lines that have none, leaving existing codes alone.
- **Convert Contract**, **Convert Contract With Selected Lines Only**, **Convert Contractor Contract** and **Convert Contractor Contract With Selected Lines Only** — the four conversion buttons, described under [Carrying it to signature](#Carrying-it-to-signature).

![The assay's action bar](../../../ar/modules/contracting/images/project-contracting/contracting-assay-actions-en.png)

## Carrying it to signature

Four buttons turn the document into a contract:

- **Convert Contract** (تحويل لعقد) — builds a new, unsaved [project contract](/modules/contracting/project-contracting/contracting-project-contract.md) and opens it for you to review and save. The document must be saved first.
- **Convert Contract With Selected Lines Only** — the same, for the lines whose **Selected** box is ticked, which is what you use when the client awarded part of the scope. A line under a ticked heading line is carried too, ticked or not.
- **Convert Contractor Contract** (تحويل لعقد مقاول باطن) and its selected-lines twin — the same conversion, producing a [subcontract](/modules/contracting/contractor-contracting/contracting-contractor-contract.md) instead.

The generated contract carries the project, the customer, the price before discount and the discount, the contract type and the main-contract reference, the remarks, and the term lines with their quantities and prices. Its **Responsible Engineer** is filled from this document's **Responsible Employee** — or, when the document names a measurements request, from that request's responsible employee, and on a project contract the request's salesman is copied as well. The condition lines come from this document's **Conditions** grid (with a *Selected Lines Only* button, only the ticked ones); when that leaves none, the conditions of the document's term sheet are copied instead. The contract's **Source** field points back at this document, so the signed contract always names the bid it came from.

With **Do Not Copy Lines With Zero Quantity From Assay** (`doNotCopyZeroQuantityLinesFromAssay`) ticked in [Contracting Configuration](/modules/contracting/contracting-configuration), leaf lines with an empty or zero quantity are not copied by the four convert buttons, by a contract's **Source** field, by an assay or term analysis card built from this assay, or by a term line's *Copied From Doc* column pointing at it. Condition lines tied to an omitted term code are dropped, and the copied terms are renumbered from `1` (as **Update Codes** does) unless codes are manual — *Manual Terms Codes* on the target, manual coding for that document type in the configuration, or a contract whose assay contract type is *Modify To Contract*.

For Tower A, one press of **Convert Contract** produces project contract `PC-2026-001` of **230,000** with the same four priced lines and the 10% retention condition already in place. From that point on, the story continues on [the project contract page](/modules/contracting/project-contracting/contracting-project-contract.md).

## Where to read next

- [Contracting offers](/modules/contracting/project-contracting/contracting-offers.md) — the customer-facing sibling, and the place cost is analysed.
- [Term sheets](/modules/contracting/setup/contracting-term-sheets.md) — the reusable bill of quantities this document is filled from.
- [Term analysis cards](/modules/contracting/setup/contracting-term-analysis-cards.md) — the cost analysis the *تجميع التحليلات* button reads.
- [Project contracts](/modules/contracting/project-contracting/contracting-project-contract.md) — what the conversion produces.
- [Other contracting document terms](/modules/contracting/document-terms/contracting-terms-other.md) — where this document's accounts are configured.
