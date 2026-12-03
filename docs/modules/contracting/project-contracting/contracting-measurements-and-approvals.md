---
description: "Records around the contracting billing chain: Application Form (the customer's fit-out request), Measurements Request (site visit before pricing), Customer Submittal (material approval) and Project Deliver Letter (handover); none of them books anything."
entities: [MeasurementsRequest, ApplicationForm, AppFormElement, CustomerSubmittal, ProjectDeliverLetter]
---
# Measurements, Submittals and Handover

Three documents sit around the edges of the billing chain: one before the contract is even priced, one that governs what materials may be bought, and one that records the day the keys change hands. None of them books anything, and — importantly — none of them blocks the [execution](/modules/contracting/project-contracting/contracting-project-execution.md) or the [extract](/modules/contracting/project-contracting/contracting-project-extracts.md). They are records of approvals that happen in the real world, kept in the system so they can be found, reported on, and pointed at when somebody asks who agreed to what.

Because two of them are filed in an unexpected place in the menu, each section says plainly where to click.

Finishing and fit-out businesses that sell marble and stone work often start one step earlier still,
with an **Application Form** that writes down what the customer wants before anyone is sent to
measure. It comes first below.

## Application Form — what the customer is asking for

A customer walks into the showroom wanting a marble kitchen counter, a staircase in granite and a
water-jet medallion in the hall floor. Before the measuring visit is booked, the salesperson writes
that down area by area: which zone, which finish, roughly what price was quoted. The **Application
Form** (نموذج طلب) is that sheet.

| | |
|---|---|
| Menu | Sales → Documents → Application Form |
| Kind | Document — no document term |
| Licence | `contracting` |

::: info It is under Sales in the menu
Although it belongs to the contracting module, the Application Form and its **ApplForm Element**
list sit under **Sales → Documents**, next to the sales invoice.
:::

**The header.** **Raise Format Request** says what kind of job this is: *Supply*, *Supply And
Installation* or *Factory Recieving*. Then the **Client**, the **Client Interior** (the engineer on
the customer's side, typed as text), the **Adress**, and three of your own employees: the **Sales
Responsible**, the **Interior Engineer** and the **Site Engineer**.

**Four tabs, one per kind of work.** Each tab repeats the header and holds one grid:

| Tab | What a line records |
|---|---|
| Zones | An area of the job: Type, Price, finishing Code, height, and whether there is a Galaya (*Found* / *Not Found*). |
| Stairs | A staircase: the stair, thickness, Price, finishing Code. |
| Waterjet | A water-jet cut piece: description, place or region, Price. |
| Conters | A counter top: its Type, thickness, eltakhana (edge thickness), Price and finishing Code, whether there is a Curtain or Mirrors, and where the Basin Slot is cut (*Water Jet* / *In Site*). |

A fifth tab, **Another requests**, takes anything that fits none of the four (Type, Description,
Price) and two free-text reports — one from the sales responsible and one from the site engineer.

**ApplForm Elements fill the lines for you.** An **ApplForm Element** (بند نموذج طلب) is a small
master file: a name, an **Element Type** (*Zone*, *Stairs*, *Waterjet* or *Conter*) and a
**Details** list of titles. A "Kitchen" zone element might list *Floor*, *Walls* and *Back splash*.
Each grid's **Element** column only offers elements of its own type, and picking one adds a line
under it for every title in the element's list, ready for the price and finish. Set up one element
per room or piece you sell often, and the form becomes a checklist instead of a blank page.

**What saving does.** Nothing beyond storing the sheet — no ledger entry, no stock, no prices
anywhere else. Its one link is forward: a [Measurements Request](#Measurements-Request----the-site-visit-before-the-price)
can name the Application Form as its source, and once one does, the form is locked. Trying to
save it again is refused with:

*Cannot be updated, there is measurements request on it* — «لا يمكن التعديل حيث هناك طلب رفع مقاسات عليه»

Correct the form before the measuring visit is booked, or remove the source from the measurements
request first.

## Measurements Request — the site visit before the price

You cannot price a fit-out contract from a drawing. Somebody has to go to the customer's premises with a tape measure and establish how many square metres of floor there actually are, how many openings, how many metres of skirting. The **Measurements Request** (طلب رفع مقاسات) is the document that asks for that visit and records that it happened.

| | |
|---|---|
| Menu | Contracting → **Contractor Contracting** → Measurements Request |
| Kind | Document — no document term, and nothing to configure on one |
| Licence | `contracting` |

::: info It is under Contractor Contracting in the menu
The measurements request is a customer-facing document — it is the front door of the sales cycle for finishing and fit-out businesses — but it is filed under the sub-contractor branch of the menu. Look for it there.
:::

![The measurements request: who is measuring, when, the delivery promise, and the customer's address](../../../ar/modules/contracting/images/project-contracting/measurements-request-main-en.png)

**What is on it.** The **Project** and **Customer**. Four people: the supervisor who will do the measuring, the responsible engineer, the sales responsible and the salesman. Two appointments, each a date and a time — when the measuring will be done, and when the results are promised back. A **Recipient**, a **Status**, two attachments, and a description. Below that, a full address block including a map location, because somebody has to actually find the place.

**Starting from an Application Form.** Fill the **Customer** first, then pick the customer's
[Application Form](#Application-Form----what-the-customer-is-asking-for) in **From Document** — the
list offers only that customer's forms. The request takes the form's sales responsible as its
**Salesman**. From then on that form can no longer be changed.

The grid at the bottom has just two columns, an attachment and a description. That is deliberate: **the measurement sheets are attached as files, not typed in as data.** The supervisor comes back with photographs of a marked-up drawing and a sketch on squared paper, and those go on as attachments, one row each.

**Status** offers *Initial*, *In Progress*, *Measurements Taken*, *Confirmed* and *Re-Raise*, and is maintained by hand — nothing in the module advances it for you. Treat it as the tracking field a coordinator updates, and use a list view with a [quick filter](/platform/list-views/quick-filters.md) on status as the day's worklist. The *Converted To Contract* flag beside it is system-maintained: it is ticked when a project contract or subcontract built from an assay on this request is committed, and cleared when that contract is deleted or its *Source* changed (see [the assay's status](/modules/contracting/project-contracting/contracting-assays#Status)).

**What it gates.** The request's own save has one rule: once a [contracting assay](/modules/contracting/project-contracting/contracting-assays.md) names the request, the request can no longer be re-saved, and the save is refused with:

*Cannot be updated, there is assay on it* — «لا يمكن التعديل حيث توجد مقايسة عليه»

**Where it leads.** Measurements request → assay (the priced take-off) → [project contract](/modules/contracting/project-contracting/contracting-project-contract.md). It sits *before* the contract, not before the execution, and it plays no part in billing. A reader who expects it somewhere in the certificate chain is looking in the wrong place.

## Customer Submittal — approving the material before it is bought

On a specified job, the contractor does not simply buy tiles. He submits a specific tile — this manufacturer, this model, this price — to the client or the consultant, who approves it, rejects it, or asks for something else. Only then may it be purchased and installed. **Customer Submittal** (اعتماد العميل للصنف) is that round trip, and the approved quantity becomes a ceiling on how much of the item may be requested afterwards.

| | |
|---|---|
| Menu | Contracting → Project Contracting → Customer Submittal |
| Kind | Document, with a document term |
| Licence | `contracting` |

![The customer submittal: the item, separate quantity and price approval, and the round-trip log](../../../ar/modules/contracting/images/project-contracting/customer-submittal-main-en.png)

### Only the executive budget generates them

This is the fact to get right. Submittals are not created by hand in normal use — they are **generated from the [executive budget](/modules/contracting/budgets/contracting-executive-budget.md)** when it is committed, and only from the executive one. The [estimated budget](/modules/contracting/budgets/contracting-estimated-budget.md) produces none, even though a budget item request will accept either as its source. A submittal entered by hand may name an executive budget, an estimated budget or a contracting project in **From Document** `fromDoc`, or leave it empty.

The generation has three conditions:

1. **A module option must be on** — the one that creates submittals for executive budget lines, in [module configuration](/modules/contracting/contracting-configuration.md). With it off, nothing is generated at all.
2. **Only budget term lines that name an item** produce a submittal. A line for "blockwork" as a labour-and-material package, with no specific item on it, is skipped — there is nothing to submit.
3. **The book and the document term** of the generated submittals come from two more module configuration settings, so those must be filled before the first budget is committed.

What is copied across is the quantity, the unit, the description, the unit price, the unit cost and the term code, and the generated submittal is linked back onto the budget line. Re-committing the budget refreshes them, and a submittal that no longer matches any line is removed — unless the budget is flagged not to edit saved submittals, which freezes the set. Deleting the budget deletes its submittals.

### The two approvals, and the log

The header carries **two independent approval decisions**, each with its own status of *Approved*, *Rejected* or *Change Requested*:

- **quantity** — with an *approved quantity* beside it;
- **price** — with an *agreed price* beside it.

They behave the same way: approve, and the approved figure is taken from the submitted one; reject or leave blank, and it is zeroed; ask for a change, and you must type the figure you are willing to accept. Splitting the two matters because consultants routinely approve a product and argue about its price, or the reverse.

The **Details** grid below is the round-trip log — one row per submission and response, each with its own approval status, approval date, attachment and note. The header's overall status is taken from the last row of that log, so the log is not decoration: it is what decides whether the submittal counts as approved. The statuses are the consultant submittal letter codes *A*, *B*, *C* and *D*, and the submittal counts as approved when the last row reads *A* or *B*. One rule follows from that: **once a row carries status *A*, no further row can be added.** The submittal is finished.

### What a submittal actually gates

A submittal constrains **procurement**, not billing. Neither the execution nor the extract reads it.

What reads it is the [executive budget item request](/modules/contracting/budgets/contracting-budget-item-requests.md), where the approved figures become real ceilings:

- **the price ceiling** — a line's unit price may not exceed what the submittal approved, unless the request's document term has *Allow To Exceed Approved Price* on;
- **the quantity ceiling** — the total quantity requested for an item across *all* requests raised on the same budget may not exceed the submittal's approved quantity, unless the term has *Allow To Exceed Approved Qty* on;
- **and the submittal must be approved at all** — a request against an unapproved submittal is refused.

The available quantity on the submittal is maintained as requests consume it: approved quantity, less everything already requested.

::: warning A request line with no submittal is unconstrained
Both ceilings are skipped entirely for any request line that has no submittal picked on it. If the point of the exercise is to stop unapproved buying, the discipline has to be that every request line names its submittal — the system will not insist on it.
:::

The submittal also cannot be edited down below what has already been requested against it, which stops the ceiling being moved under a request that has already been raised.

## Project Deliver Letter — the handover

The **Project Deliver Letter** (خطاب تسليم مشروع) is the formal record that the finished project was delivered to the client or the consultant on a particular date. It closes the project file.

| | |
|---|---|
| Menu | Contracting → **Contractor Contracting** → Project Deliver Letter |
| Kind | Document, with a document term |
| Licence | `contracting` |

Like the measurements request, it is filed under the sub-contractor branch of the menu although it is a project-level document.

It is a short screen: the document code and term, the issue and value dates, the **Project**, the **Consultant** who received the handover, the responsible engineer, the handover date, a description, and the Dimensions group. There is no grid and there is nothing to calculate.

**What it does.** Committing the letter writes itself onto the project as that project's delivery letter, and cancelling it clears the reference. That is the whole effect: it is the answer to "has this project been handed over, and on what paper?".

**What it does not do**, and this is the important half:

- **it books nothing** — no journal entry, no business request;
- **it does not close the contract.** Finalising a contract is done by an [extract of type Final](/modules/contracting/project-contracting/contracting-project-extracts.md), and only by that. The letter records the physical handover; the Final extract closes the money. A project can perfectly well be handed over with a certificate still to issue, and a contract can be financially closed on paper before the site is formally delivered;
- **it validates almost nothing**, including whether a project has been named. A letter saved without a project commits successfully and simply records nothing, so make filling the project part of the procedure rather than relying on the system to insist.

## Where to go next

- [Contracting Assays](/modules/contracting/project-contracting/contracting-assays.md) — where a measurements request goes next.
- [The Executive Budget](/modules/contracting/budgets/contracting-executive-budget.md) — the only document that generates submittals.
- [Budget Item Requests](/modules/contracting/budgets/contracting-budget-item-requests.md) — the document the submittal's ceilings act on.
- [Project Extracts](/modules/contracting/project-contracting/contracting-project-extracts.md) — including what a Final extract closes.
