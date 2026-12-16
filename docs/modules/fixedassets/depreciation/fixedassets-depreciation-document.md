---
entities: [FADepreciation]
menu: Assets → Documents → Depreciation Document
---
# The Depreciation Document

The depreciation document is the period-end run: one document per fiscal period, holding one line
per asset, each line carrying that asset's charge for the period. It is the only document in the
module that books depreciation, and for most sites it is the single most routine thing anybody does
in Fixed Assets — twelve of them a year, each taking a couple of minutes.

You will find it at **Assets → Documents → Depreciation Document** (`الأصول > المستندات > سند إهلاك`).
It needs the `fixedassets` licence and nothing else.

![The depreciation document — period, value date, the filter block and the details grid](../../../ar/modules/fixedassets/images/depreciation/fa-depreciation-main-en.png)

## Running January 2026 for Al-Waha

Al-Waha Industries closes its books monthly, so on the last working day of January somebody opens a
new depreciation document and does this:

1. **Choose the book and the fiscal period.** The period is the whole point of the document; almost
   nothing else works until it is filled.
2. **Check the value date.** The system fills it from the period, and it must be the period's **last
   day** — 31 January 2026 here. A value date that is not the period end is refused on commit. The
   issue date is a plain document date and can be whatever day you are actually working on.
3. **Narrow the run, if you want to.** The header carries a long block of paired *from … to* fields:
   asset, fixed asset type, master group, branch, sector, department, analysis set and asset
   classifications 1 to 5. Each pair is a **code range** — everything from this code up to that code
   — so they are for slicing the register, not for picking individual assets. Leave them all empty
   and the run covers everything.
4. **Press *Collect Assets*** (تجميع الأصول). The system finds every asset that is due in this
   period and fills the grid with one line each, already carrying the computed instalment. For
   `MCH-0007` that line reads **3,600**.
5. **Review, and delete anything you do not want.** More on this below.
6. **Save and commit.**

The header total sums the lines. Its currency is forced to the legal entity's currency, so it is
always a local-currency figure.

## The Details Grid Is Read-Only by Design

![The details grid — asset, instalment amount, location and dimensions](../../../ar/modules/fixedassets/images/depreciation/fa-depreciation-lines-grid-en.png)

| Column | |
|---|---|
| **Fixed Asset** | the asset being depreciated |
| **Amount** | its instalment for this period |
| **Additional Depreciation** (`details.additionalDepreciation`) | an extra amount charged on top of the instalment, typed by hand; see [Depreciation Booked Outside Nama](#Depreciation-Booked-Outside-Nama) |
| **Asset Location** | copied from the asset |
| **Legal Entity / Analysis set / Branch / Sector / Department** | the asset's dimensions, copied onto the line |

You cannot type in this grid. The asset column and the amount column are locked, and the dimensions
and location are copied from the asset when the document is saved. Apart from the **Additional
Depreciation** column described below, the only editing action available is deleting a line.

That is deliberate, and it is the right model: the instalment is not an opinion, it is the output of
the formula on
[How Depreciation Works](/modules/fixedassets/depreciation/fixedassets-depreciation-concepts.md).
If a figure is wrong, the input is wrong — the asset's remaining life, its salvage value or its
carrying amount — and the way to change it is a
[properties document](/modules/fixedassets/depreciation/fixedassets-properties-document.md) or an
[addition or deduction](/modules/fixedassets/depreciation/fixedassets-additions-and-deductions.md),
not a typed override here.

Deleting a line, on the other hand, is a real tool: it takes that asset out of *this* run. Be aware
of what that means, though — the asset then has a gap in its series, and the consecutiveness rule
will refuse to depreciate it in February until the gap is either filled or documented with a
[prevent depreciation document](/modules/fixedassets/depreciation/fixedassets-prevent-depreciation.md).

## Which Assets Turn Up

*Collect Assets* applies your from/to filters and then a fixed set of conditions that you cannot
change: status **Running**, method **Straight Line**, depreciation start date on or before the
period end, the period immediately following the asset's last depreciation, and no prevention
covering it. The full list, with the reasoning behind each condition,
is on the concepts page.

The practical version: if an asset you expected is missing, look at its status first, then at its
last depreciation period, then at its depreciation start date. Those three explain almost every
absence.

## What Committing Books

Committing creates an accounting business request (`طلب أعمال`) that is processed in the background,
so the document saves instantly and the entry appears a moment later. Per line, for the instalment
amount:

| | Account |
|---|---|
| **Debit** | the asset's **depreciation account** (حساب الإهلاك) — the expense |
| **Credit** | the asset's **accumulated depreciation account** (حساب الإهلاك التراكمي) |

For January 2026, `MCH-0007` contributes a debit and a credit of 3,600 each; the document as a whole
books the sum of all its lines.

The important detail is where those two accounts come from: **the asset**, through the accounts on
its master file (which it usually inherited from its
[fixed asset type](/modules/fixedassets/master-files/fixedassets-asset-types.md)). They are not
configurable on the term, which is why two assets on the same document can hit different accounts
and why setting the type's accounts up correctly at the start matters so much.

Alongside the entry, committing also:

- writes a dated entry onto each asset's value timeline;
- reduces each asset's remaining life by one;
- recomputes each asset's current instalment for next period;
- flips any asset that has now reached its salvage value to *Depreciated*.

If the accounting request fails, it is retried from the **Business Requests** list view — filter for
failed requests, select the rows and use the **More** menu → *Reprocess* / *Recommit*. The document
itself does not need to be touched.

## Depreciation Booked Outside Nama

The **Additional Depreciation** (إهلاك إضافي) column loads depreciation that was taken outside the
module onto the asset. The usual case: running assets were bought with purchase documents, their
depreciation for past years was booked with manual journal entries, and their accumulated depreciation
in the module is therefore zero. An opening document cannot fix that, because it accepts only assets
in **Initial** status.

The column is refused unless the module option
[Allow Additional Depreciation In Fixed Asset Depreciation](/modules/fixedassets/fixedassets-configuration.md#Additional-Depreciation)
is on, and only a Namasoft support session can turn that option on.

A line with an additional depreciation **E** charges:

**Instalment = E + (current value − salvage value − E) ÷ remaining life**

A line with the column empty or zero uses the normal formula on
[How Depreciation Works](/modules/fixedassets/depreciation/fixedassets-depreciation-concepts.md).
The instalment is recalculated when the document is saved.

Example: an asset has a current value of 240,000, a salvage value of 3,000, 36 periods of remaining
life, and 57,000 of depreciation booked outside Nama. With E = 57,000 the January line charges
57,000 + (240,000 − 3,000 − 57,000) ÷ 36 = 57,000 + 5,000 = **62,000**. From February the asset
charges its normal instalment of 5,000 a period.

The whole instalment, E included, is booked like any other line: debit the depreciation account,
credit the accumulated depreciation account. It also reduces the asset's current value and its
remaining life by one period, exactly as a normal line does.

Rules checked on save:

- E cannot be negative.
- E cannot exceed the asset's current value minus its salvage value on the document's value date.
- E cannot be changed on a line that was already committed. Delete the document and create it again.
- A committed line keeps its E even if the module option is later turned off.

The [aggregated depreciation document](/modules/fixedassets/depreciation/fixedassets-aggregated-depreciation.md)
has no additional depreciation column.

### Moving Past Depreciation onto the Assets

1. Issue a [properties document](/modules/fixedassets/depreciation/fixedassets-properties-document.md)
   for each asset, dated on the first day of the first period to depreciate in Nama. Set the
   **Useful Life**, the real **Salvage Value**, and the **Remaining Life** the asset has left on that
   date.
2. Create the depreciation document for that period and press **Collect Assets**. On each line,
   type the depreciation already taken on that asset into **Additional Depreciation**. Save and
   commit.
3. Step 2 books the past depreciation as expense a second time, because the journal entries already
   booked it. Reverse that with one journal entry in the same period, for the total of the
   **Additional Depreciation** column: debit the account that holds the past accumulated
   depreciation, credit the depreciation expense account.

## The Term, and the One Option Worth Knowing

This document does **not** require a term — it commits perfectly well without one, because it takes
its accounts from the asset. A term adds narration templates and a handful of options; the one that
changes behaviour for ordinary users is **Allow Previous FA Depreciation Document For (Addition,
Deduction, Transfer, and Partial Disposal Documents)** (السماح بعمل مستندات إهلاك سابقا لتاريخ سندات
(إضافة واستبعاد و تخلص جزئي و نقل)).

Normally the module insists you work strictly forwards: once an addition, deduction, transfer or
partial disposal exists on an asset, you cannot slip a depreciation run in behind it. With this
option on, a depreciation document can be dated before those four documents on the same asset; any
other later document still blocks it. With it on, the run also re-derives each line's instalment
when the document is saved and drops any line whose instalment has fallen to zero or below.

Sites that also run Contracting get depreciation as a project cost source; those options live on the
same term and are covered with the rest of the module's accounting wiring in
[Depreciation and Disposal Terms](/modules/fixedassets/document-terms/fixedassets-terms-depreciation-and-disposal.md).

## Correcting a Run

There is no reversing document and no credit note. A wrong run is cancelled or deleted, and
re-entered.

Three rules govern that:

- **Newest first.** An asset's value timeline is a chain, and you cannot pull a link out of the
  middle. If `MCH-0007` has been depreciated in January, February and March, the January document
  will not come apart until March and February have been undone. The message names the document that
  is in the way.
- **The fiscal period cannot be changed on an existing document.** The system says so plainly and
  asks you to delete and re-insert instead. Do that rather than looking for a way round it.
- **Cancelling or deleting puts everything back.** The dated entry is removed, the asset's previous values are
  restored, remaining life goes back up, the instalment is recomputed, an asset that had flipped to
  *Depreciated* returns to *Running*, and the accounting entry is withdrawn through a business
  request of its own.

::: warning Deleting a run is a real reversal
Cancelling or deleting a depreciation document does not just remove a piece of paper — it removes
that period's charge from every asset on it and rewinds each asset's remaining life. On a document
covering four hundred assets that is four hundred rewinds. Make sure you mean it, and re-run the
period afterwards.
:::

## Period Closing Depends on This Document

Fixed Assets takes part in year-end closing: a **Closing Entry** is refused while any running asset
of its legal entity whose depreciation start date falls before the end of the closing entry's
period has not been depreciated in the period just before it. The refusal names the asset and that
period:

*Asset {0} is not depreciated in period {1}* — «الأصل {0} غير مُهلك في الفترة {1}»

That check is the main reason to run depreciation as part of the
month-end routine rather than when somebody remembers.

Two options on the
[module configuration](/modules/fixedassets/fixedassets-configuration.md) relax it — one allows
closing with un-depreciated assets outstanding, the other allows closing for assets that carry a
prevention record. Turn them on only if you have decided, deliberately, that the register may lag
the ledger.

## Finding Runs Afterwards

![The depreciation document list — one row per period per book](../../../ar/modules/fixedassets/images/depreciation/fa-depreciation-list-en.png)

The list view is where you check that a period has been run at all, and it is the fastest way to see
the shape of a month: one row, one period, one total. To see the same information asset by asset,
use the module's
[reports](/modules/fixedassets/reports/fixedassets-reports.md), or the asset's own Statistics page.

If the register and the ledger have genuinely diverged — usually after documents were removed
directly in the database, or after a bad import — there are administrator utilities for rebuilding
an asset's depreciation history; see
[Fixed Assets Module Utilities](/admin/reprocessing/fixed-asset-utilities.md). That is a repair
tool, not part of normal operation.

## When There Are Many Periods to Run

If you have twelve months of arrears to work through, you do not have to create twelve documents by
hand. The
[aggregated depreciation document](/modules/fixedassets/depreciation/fixedassets-aggregated-depreciation.md)
takes a period range and creates the individual runs for you.

## In practice

- **Depreciation is run monthly, on the last day of each month.** Where the module is in use, there is a run for practically every month that has passed.
- **One run per period is not the rule on larger registers.** It is common to issue several documents for the same month — one per company, or one per asset type or branch using the *from … to* ranges described in [Running January 2026 for Al-Waha](#Running-January-2026-for-Al-Waha). Each document collects only the assets in its slice, so the slices together cover the register once.
- **Most runs are entered within two weeks of the month end**, and a smaller share a month or two later. Catching up several months at once is common straight after go-live; that is what the [aggregated depreciation document](/modules/fixedassets/depreciation/fixedassets-aggregated-depreciation.md) is for.
- **Cancelling a run is rare.** When a figure is wrong, the usual fix is on the document that changed the asset, followed by a fresh run — see [Correcting a Run](#Correcting-a-Run).

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Asset {0} is not depreciated in period {1}* — «الأصل {0} غير مُهلك في الفترة {1}» | Saving a **Closing Entry** found a running asset that has not been depreciated in the period before the closing period. | Run this document for the period the message names, then save the closing entry again — or use one of the two configuration options above. |
| *You can not change fiscal period in Depreciation Documents, please delete and re-insert* — «لا يمكنك التغيير في الفترة في مستندات الإهلاك الرجاء مسح وإعادة الإدخال» | You reopened a saved depreciation document and changed its **Fiscal Period**. | Delete the document and enter a new one for the period you want. The period is fixed once the run exists. |
| *Fixed asset {0} is repeated* — «الأصل {0} مكرر» | The same asset appears on two lines of the details grid. | Remove the duplicate line. Use the collect button rather than typing lines to avoid this. |
| *Can not depreciate asset {0} because it is undepreciable* — «لا يمكن إهلاك الأصل {0} لأنه أصل غير قابل للإهلاك» | A line names an asset flagged **Undepreciable** — land and the like are never depreciated. | Take the line for asset `{0}` off. |
| *Cannot Depreciation because the status is Initial* — «لا يمكن عمل إهلاك للأصل الثابت لأن الحالة ابتدائية» | A line's asset is still **Initial**: it has no cost, no life and nothing to write down. | Raise a purchase or opening document for that asset first, then run the depreciation. |
| *The Asset {0} Cannot depreciated by this document because the depreciation method is {1} use document {2} instead* — «لا يمكن إهلاك الأصل {0} باستخدام هذا المستند لأن طريقة إهلاك الأصل: {1} يجب استخدام المستند {2} بدلاً منه» | The asset's depreciation method is revaluation, and this document only handles straight line. | Take the asset off and use the revaluation document for it instead. |
| *Can not depreciate the fixed asset {0} in the period {1} because last depreciation was in period {2}* — «لا يمكن إهلاك الأصل {0} في الفترة {1} حيث أنه كان آخر إهلاك للأصل كان في الفترة {2}» | There is a gap between the asset's last depreciated period and the period on this document. | Run the missing periods first, or cover them with a prevent-depreciation document, then come back to this one. |
| *Value Date must be last date in Fiscal Period* — «التاريخ الفعلي يجب أن يكون آخر تاريخ في الفترة» | The value date is not the last day of the document's fiscal period. | Set the value date to the period's last day. |
| *Cannot Depreciate Asset {0} because of next document {1}* — «لا يمكن إهلاك الأصل {0} لوجود المستند {1}» | Another document dated after this run has already touched the asset. | Undo `{1}` first, or turn on the term option described above when `{1}` is an addition, deduction, transfer or partial disposal. |
| *Additional depreciation for asset {0} at line {1} is not allowed by the fixed assets configuration* — «الإهلاك الإضافي للأصل {0} في السطر {1} غير مسموح به في إعدادات الأصول الثابتة» | A new line has a value in **Additional Depreciation** and the module option is off. | Clear the column, or ask Namasoft support to turn the option on. |
| *Additional depreciation for asset {0} at line {1} can not be negative* — «الإهلاك الإضافي للأصل {0} في السطر {1} لا يمكن أن يكون سالبًا» | **Additional Depreciation** holds a negative amount. | Enter zero or a positive amount. |
| *Additional depreciation {0} for asset {1} at line {2} exceeds its depreciable value {3}* — «الإهلاك الإضافي {0} للأصل {1} في السطر {2} أكبر من القيمة القابلة للإهلاك {3}» | **Additional Depreciation** is larger than the asset's current value minus its salvage value. | Enter at most `{3}`, or correct the salvage value with a properties document first. |
| *The additional depreciation of asset {0} can not be changed after the document is committed, delete the document and create it again* — «لا يمكن تعديل الإهلاك الإضافي للأصل {0} بعد اعتماد المستند، احذف المستند وأنشئه من جديد» | **Additional Depreciation** was changed on a committed line. | Delete the document and create it again with the right amount. |
