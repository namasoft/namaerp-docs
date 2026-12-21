---
entities: [HRLoanDocument, HRLoanRequest, HRLoanPaymentDocument, AggHRLoanDocument]
---
# Loan Documents & Payments

This page covers the three screens that turn a loan from a request into money in an employee's pocket, and eventually back out again: the **Loan Request** (طلب سلفة) and **Loan Document** (سند سلفة) pair, and the **Loan Payment Document** (سند سداد سلفة) used to record a manual repayment. All three read their limits and their recovery rules from the [Loan Type](hr-loan-types.md) the loan belongs to.

## The request → document flow

A **Loan Request** and a **Loan Document** follow the general request/document pattern used across HR — see **[HR Requests, Documents & Aggregated Documents](../concepts/hr-requests-and-documents.md)** for the full explanation. For loans specifically:

1. The employee (or HR on their behalf) fills in a **Loan Request**: employee, loan type, loan amount, and payment start date. Picking a loan type pre-fills the default amount and installment count from the [Loan Type](hr-loan-types.md); entering the amount or the installment count recalculates the other. The request starts in state Initial (مبدئي).
2. A reviewer clicks **Accept** (قبول) or **Reject** (رفض).
3. HR then creates a **Loan Document** and points its **From Document** (بناءا على) field at the accepted request, which copies the employee, loan type, amount, and dates across. Only **Accepted** requests are offered by that picker.
4. On the Loan Document, clicking **Generate Installments** (إنشاء الأقساط) builds the actual installment schedule — one line per installment, dated and valued according to the loan's period type (Weekly/Monthly), rounding rule, and any fixed/first/last-installment override. This is what the employee is actually disbursed against. With the document term's **Generate Installments With Save** ticked, saving a Loan Document whose grid is still empty builds the schedule for you.
5. Committing the Loan Document marks the request it came from as **Processed**.

**Where to find them:** Payroll > Loans / Installments > Loan Request / Loan Document.

### Key fields on the Loan Document

| Field (English) | Arabic | Notes |
|---|---|---|
| Loan Type | نوع السلفة | Which [loan type](hr-loan-types.md) this loan belongs to — drives the eligibility conditions, the recovery component, and the automatic/manual payment rule. |
| Loan Amount | قيمة السلفة | The amount actually disbursed. |
| Installments Count | عدد الأقساط | How many installments the loan is split into. |
| Payment Start / End Date | تاريخ بدء السداد / تاريخ نهاية السداد | The window over which the installments fall; the end date is computed once the count and period type are known. |
| Loan Period Type | نوع فترة القسط | Weekly (أسبوعي) or Monthly (شهرية) — how far apart installments are spaced. |
| Installment Fixed / First / Last Value | القيمة المثبته للقسط / قيمة أول قسط / قيمة أخر قسط | Optional overrides: a flat value for every regular installment, or a different value for just the first or last one (to absorb rounding). |
| Rounding Type / Value | نوع التقريب / قيمة التقريب | How installment values are rounded — ceiling, floor, nearest, or none — with an optional rounding increment. |
| Calc Installments From Payment Start Date Not Period Start Date | حساب الاقساط من تاريخ بدء السداد وليس من تاريخ بداية فترة الرواتب | Whether the schedule is anchored to the exact payment start date or to the start of the payroll period it falls in. |
| HR Calendar | تقويم الرواتب | The [calendar](../setup/hr-calendar-and-holidays.md) used when spacing installment dates. |
| From Document | بناءا على | Points back at the Loan Request the document was generated from, when applicable. |
| Manual Payment | يدوي | Ticked on this loan only, it has the same effect as **Manual Payment** on the loan type: the salary run does not deduct this loan's installments. |

Each installment line carries its own state — **Not Paid** (غير مُسَدّدْ), **Paid** (مسدد), **Exempt** (معفي), **Initial** (مبدئي), or **Payment Is Being Made** (جاري التسديد) — plus a live running total of what has actually been paid and what remains, so the whole schedule stays visible on the document at every point.

![Loan Document](../../../ar/modules/hr/images/loans/loan-document-en.png)

::: tip Automatic vs. manual recovery
Unless **Manual Payment** is ticked on the [loan type](hr-loan-types.md#Key-fields) or on this document, the salary engine reads the outstanding installment for the period through the loan type's own salary component and deducts it as part of the ordinary [salary document](../payroll/salary-documents.md) — no separate action needed. With **Manual Payment** ticked (or for an early or off-cycle repayment), someone records a **Loan Payment Document** instead.
:::

## Aggregated Loan Document

The **Aggregated Loan Document** (سند سلفة مجمعة) grants loans to many employees in one document: each line of its **Loan Documents** grid creates and commits one ordinary Loan Document, with its installment schedule already built. It has no buttons of its own.

**Where to find it:** Payroll > Loans / Installments > Aggregated Loan Document.

| Field | Arabic | Notes |
|---|---|---|
| Loan Type, Salary Component, Loan Period Type, Issuance | نوع السلفة، مفرد راتب، نوع فترة القسط، الصرفية | Header defaults: when filled, saving copies the value onto every line. |
| Loan Amount (amount and currency), Payment start Date, Payment End Date, Installments Count, First / Last Installment Value, Installment Fixed Value | قيمة السلفة، تاريخ بدء السداد، تاريخ نهاية السداد، عدد الأقساط، قيمة أول قسط / قيمة آخر قسط، القيمة المثبتة للقسط | Same: a filled header value overwrites the lines on save. Leave it empty to type a different value per line. |
| Rounding Type / Rounding Value, HR Calendar | نوع التقريب / قيمة التقريب، تقويم الرواتب | Header only; used for every line's schedule. |
| Total Loan Amount | إجمالي مبلغ السلف | Sum of the lines' loan amounts, computed on save. |
| Employee, Loan Type, Salary Component, Loan Amount, Installments Count, Payment start Date (grid) | الموظف، نوع السلفة، مفرد راتب، قيمة السلفة، عدد الأقساط، تاريخ بدء السداد | Required on every line. Picking the employee fills Employee Department and Department Section; picking the loan type fills the salary component. |
| Manual Payment, Subsidiary (grid) | يدوي، الذمة | Copied to the line's Loan Document. Subsidiary accepts an employee, bank, bank account or account. |
| Generated HR Loan Document (grid) | سند السلفة المنشأ | The Loan Document the line created. Read-only. |

On save:

1. Each line is checked against its loan type's conditions, as on the Loan Document ([Loan Types](hr-loan-types.md)).
2. Each line creates (or updates) its Loan Document in the **Generated HR Loan Doc Book / Term** of the aggregated document's [term](../document-terms/hr-terms-loans-rewards-and-penalties.md), with **From Document** pointing at the aggregated document, builds its installments the way **Generate Installments** does, and commits it. That Loan Document runs its own checks; if one fails, the aggregated document is refused with its message.
3. A removed line deletes its Loan Document. Cancelling or deleting the aggregated document deletes all of them.

**Accounting.** When the aggregated term has both **Payment Amount Debit** and **Payment Amount Credit**, the aggregated document processes one entry with a debit and a credit per line for the line's loan amount, against the line's employee and subsidiary. Each generated Loan Document also processes its own entry from its own term (see below). Put the accounts on one of the two terms only: tick **Without Accounting Effect** on the generated Loan Document term, or leave the aggregated term's two sides empty. With both set, every loan is recorded twice.

## Loan Payment Document

The **Loan Payment Document** (سند سداد سلفة) records money collected from the employee for a loan outside of, or ahead of, the normal payroll deduction — for example, a lump-sum early repayment, or recovering a loan for an employee whose loan type is not set to deduct automatically.

**Where to find it:** Payroll > Loans / Installments > Loan Payment Document.

| Field | Arabic | Notes |
|---|---|---|
| Employee | الموظف | Who is repaying. |
| From Document | بناءا على | The [Loan Document](hr-loan-documents.md) being paid down; only loans that are not [disabled](hr-loan-adjustments.md) are offered here. |
| Installment Code (grid) | كود القسط | Which installment line of the loan document this payment applies to; picking one auto-fills its payment date and its remaining unpaid value (installment value minus whatever has already been paid or relieved on it). |
| Paid Amount (grid) | المبلغ المسدد | The amount actually being collected for that installment on this document — can be less than the full remaining value for a partial payment. |

![Loan Payment Document](../../../ar/modules/hr/images/loans/loan-payment-document-en.png)

## Actions on this screen

The schedule is generated, not typed, and repayment can start from the loan itself.

**On the Loan Request:**

- **Accept** / **Reject** — set the request's status to Accepted or Rejected (step 2 above). The request must be saved first, and a request that is already Processed can no longer be accepted or rejected.
- **Generate Installments** — builds a provisional installment schedule on the request from the same figures the Loan Document uses, so the employee and the reviewer can see what the deductions will look like.

**On the Loan Document:**

- **Generate Installments** — builds the installment schedule (step 4 above). Press it again after changing the amount, count, start date or rounding; it rebuilds the grid.
- **Select All Installment Lines** / **Unselect All Installment Lines** — tick or clear every installment line. Select All only ticks installments that still have something left to pay; paid and exempted ones stay clear.
- **Create Loan Payment From Selected Lines** — opens a new **Loan Payment Document** in a popup, pointed at this loan, with one line per ticked installment and its remaining value as the paid amount. Check it and save. The loan must be saved first, at least one line must be ticked, and every ticked line must still have a remaining balance.

The **Loan Payment Document** has no buttons of its own.

## How it's processed / its accounting effect

Both documents generate their ledger effect as a background **business request** with a **processing status**, retryable from the **Business Requests** view if it fails.

- **Loan Document** — on commit, the full **Loan Amount** is recorded as a single line, debited and credited to whichever accounts are configured as the *debit* and *credit* sides on the document's own term (التوجيه), tied to the employee's subsidiary accounts. In a typical setup this debits an employee-loans/advances account (an asset — the company now has a receivable from the employee) and credits cash/bank (the money actually handed out). No entry is made when the term has **Without Accounting Effect** ticked or lacks either side. Cancelling or deleting the document reverses the same entry.
- **Loan Payment Document** — on commit, each installment line records its own **Paid Amount** on the debit/credit sides configured on the *payment* document's own term — normally the mirror of the disbursement, crediting down the employee-loans account by the amount collected and debiting cash/bank (or whichever account the repayment channel uses).

::: info Automatic payroll recovery is recorded through the salary document, not here
When a loan's installment is recovered automatically, no Loan Payment Document is created at all — the outstanding amount is simply picked up as a deduction line on the employee's ordinary [salary document](../payroll/salary-documents.md) for the period, and is recorded through that deduction component's own account lines exactly like any other salary component.
:::

## Where this fits

- **[Loan Types](hr-loan-types.md)** — the eligibility rules and the recovery component every loan here follows.
- **[HR Requests, Documents & Aggregated Documents](../concepts/hr-requests-and-documents.md)** — the general request → document pattern this page applies.
- **[Salary Documents](../payroll/salary-documents.md)** — where an automatically-recovered installment actually shows up and reaches the ledger.
- **[Loan Adjustments](hr-loan-adjustments.md)** — writing off, rescheduling, or pausing a loan that is already running.
