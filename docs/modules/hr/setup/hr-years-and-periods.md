---
entities: [HRYear, HRPeriod, HRSalaryIssuance]
---
# HR Years, Periods & Salary Issuance

Before any salary can be calculated, Nama needs to know two things: **which time slice** the run belongs to, and **which pay stream** it belongs to. The first question is answered by the payroll calendar — HR Year and HR Period. The second is answered by a small but easily misunderstood setting called Salary Issuance.

## The payroll calendar: HR Year and HR Period

An **HR Year** (سنة رواتب) is a payroll-only calendar year — it is deliberately separate from the accounting fiscal year, because a company's pay cycle doesn't have to line up with its financial year. You find it at **Payroll > Settings > HR Year**.

| Field | Purpose |
|---|---|
| Code / Group / Arabic Name / English Name | Identification, as with any master file. |
| Start Date / End Date (تاريخ البداية / تاريخ النهاية) | The boundaries of the payroll year. |
| HR Calendar (تقويم الرواتب) | Which [HR Calendar](hr-calendar-and-holidays.md) this year's math runs against — a company can maintain more than one calendar, so this is where a year picks its own. |

![HR Year, with its embedded periods grid and Open/Close Periods actions](../../../ar/modules/hr/images/setup/hr-year-en.png)

An HR Year owns an embedded grid of **HR Periods** (فترات الرواتب) — typically twelve, one per month, though nothing forces that shape. Each period line carries its own Code, Arabic Name/English Name, Start/End Date, **Days In Month** (عدد أيام الشهر — the day-count convention used for daily-rate math; it comes before the HR Calendar's and the HR configuration's value, in the order given on [HR Calendar](hr-calendar-and-holidays.md)), an **Aggregated Period Code** (كود الفترة المجمعة), and a **Period Status** (حالة الفترة) of either **Opened** (مفتوح) or **Closed** (مغلقة).

The same period record also exists as its own standalone entity at **Payroll > Settings > HR Period**, with identical fields plus a reference back to its HR Year — useful when you need to look up or report on a single period without opening the whole year. HR Periods are created only by saving an HR Year; a period entered on the HR Period screen itself is refused with *HR Periods are system entities, you can create them only using HR year master file* — «فترات الموارد يتم إنشاؤها من النظام ، يمكن إنشاؤها من سنوات الموارد البشرية فقط».

::: tip Aggregated Period Code
Two ordinary periods can share the same **Aggregated Period Code**, which lets reports and aggregated documents roll several periods up under one label — for example, treating two half-month runs as a single reporting month. It doesn't change how salary is calculated; it only affects how periods are grouped afterwards.
:::

### Actions on this screen

Three buttons sit on the HR Year screen, above the periods grid. The first two act on **every** period in the grid at once; to close or reopen a single month, change that line's **Period Status** by hand instead. Either way, the change only counts once you save the year.

- **Close Periods** (غلق الفترات) — sets every period's status to Closed, which blocks further salary generation against them. This is the safety switch once the year's payroll is finalized. Every payroll document that names a closed period is refused with *Hr period {0} is closed* — «فترة الرواتب {0} حالتها مغلقة» — salary sheets, payslips, loans and increases alike, so this one message on a payroll screen almost always means "someone closed the month".
- **Open Periods** (فتح الفترات) — sets every period back to Opened.
- **Create Next HR Year** (إنشاء سنة الرواتب التالية) — opens a new HR Year one year on: same HR calendar, start and end dates moved forward a year, coded with the new year's number, and a copy of every period (dates, days in month and aggregated period code carried over, codes and names regenerated). The new periods start **Closed**, so open the ones you are about to use before running payroll. The current year must be saved first, and the new one is not stored until you save it.

## Effects Period

**Use Effects Period In Salary Calculation** (`value.useEffectsPeriodInSalaryCalc`, «استعمال فترة المؤثرات في حساب الراتب») in [HR Configuration](/modules/hr/setup/hr-configuration) lets attendance and performance indicators be measured over dates other than the salary period (for example, the 21st to the 20th for a salary month of the 1st to the 30th). Off by default. While it is ticked:

- **HR Year**: **Effects From Date** / **Effects To Date** (`effectsFromDate` / `effectsToDate`, «من تاريخ مؤثرات» / «إلى تاريخ مؤثرات») appear on the header, where they are required, and on each period line. Saving the year copies each line's effects dates to its HR Period. Save refuses an effects range that ends before it starts, period lines whose effects ranges overlap or leave a gap, a first or last line that does not start or end on the year's effects dates, an effects range that overlaps another year of the same HR calendar, and a gap between this year's effects dates and those of the year right before or after it.
- **Salary Document**: **Effects From Date** is the later of the period's effects from date and the employee's commencement date; **Effects To Date** is the period's effects to date, or the document's **To Date** when that is earlier and the salary ends before the period end.
- **Performance Indicator**: **Dates Basis** (`datesBasis`, «طريقة اعتبار التواريخ») appears, with `Salary Period` («فترة الراتب») or `Effects Period` («فترة المؤثرات»). Empty counts as Salary Period. When the HR Period has both effects dates, salary generation calculates attendance from the earlier of the two start dates to the later of the two end dates, and each indicator takes its value from the range its Dates Basis names.
- **Match Manual Measures Value Date With Effects Dates** (`value.matchManualMeasuresWithEffectsDates`, «مطابقة تاريخ قيم المؤشرات اليدوية مع تواريخ المؤثرات»), which works only with the option above: on save, a **Manual Measure** or **Performance Measure** takes the HR Period whose effects dates contain its value date, and on commit its value date must lie inside that period's effects dates instead of its salary dates (*The value date {0} is not in the range of the HR Period {1} - {2} - {3}*).

## Salary Issuance: a payroll-stream tag, not a payment

::: warning Salary Issuance does not pay anyone
A **Salary Issuance** (صرفية راتب, **Payroll > Settings > Salary Issuance**) does **not** create any accounting entry and does **not** move money. It is a **classifier — a tag on a stream of pay** that lets the same period produce more than one parallel salary run. Think of it as a label, not a payment step; the money still flows entirely through the salary sheet and salary document described in [How Salary Is Calculated](../concepts/hr-salary-engine.md).
:::

![Salary Issuance, with its repeat-control flags](../../../ar/modules/hr/images/setup/salary-issuance-en.png)

Why would one period need more than one stream? A common case: a company runs its main monthly salary under one issuance ("Main Salary"), and a separate commissions or bonus run for the same month under a second issuance ("Commissions"). Both target the same HR Period, but they generate independent salary sheets and salary documents, and each employee's [salary component lines](employee-hr-information.md) can be tagged so they only feed the issuance they belong to.

Beyond the identification fields (Code, Group, Arabic Name, English Name), an issuance carries three repeat-control flags whose whole job is to stop a stream from accidentally running twice:

| Flag | What it prevents |
|---|---|
| Do Not Repeat Issuance In The Same Aggregated Period (عدم تكرار الصرفية خلال نفس فترة الرواتب المجمعة) | Saving a salary document with this issuance when a saved salary document of the same HR Year already carries it in a period with the same Aggregated Period Code (*Salary document {0} has the same issuance {1} and the same aggregated period code {2}* — «يوجد سند الراتب {0} له نفس الصرفية {1} ونفس كود الفترة المجمعة {2}»). The period must have an Aggregated Period Code, otherwise the document is refused with *The field {0} in period {1} can not be empty* — «لا يمكن ترك الحقل {0} في الفترة {1} فارغاً». |
| Do Not Repeat Issuance In The Same Year (عدم تكرار الصرفية خلال نفس السنة) | Saving a salary document with this issuance when a saved salary document of the same HR Year already carries it (*Salary document {0} has the same issuance {1} In the Same Year* — «يوجد سند الراتب {0} له نفس الصرفية {1} في نفس العام»). |
| Do Not Collect Employees That Do Not Have Components For This Issuance (عدم تجميع الموظفين الذين ليس لهم مفردات لهذه الصرفية) | Pulling in employees who have no salary component lines tagged for this issuance at all — keeps a "Commissions" run, say, from collecting every employee in the company. |

When a salary sheet is generated, it is built for one **HR Period + Issuance** combination at a time — which is exactly what makes parallel streams possible without them colliding.

## Putting it together

A typical year looks like this: an HR Year "2026" is created (via Create Next HR Year from 2025), carrying twelve HR Periods, January through December, all tied to one HR Calendar. Every month, payroll runs a salary sheet for that month's period under the "Main Salary" issuance; a separate team runs a second salary sheet for the same period under a "Commissions" issuance, restricted to sales staff. Once a month's numbers are confirmed, its period is closed, so no further generation can touch it by accident.

## In practice

- **About 2 in 3 companies have HR Years and Periods set up**, rising from a little under half of smaller companies to about 3 in 4 of mid-sized and larger ones.
- **Companies either run their payroll in Nama or use the HR module without it.** A little under 6 in 10 of the companies with an HR Year issued salary documents in the last year. The others use the HR module for other work — employee files, attendance, vacations — or run payroll outside Nama, so their HR Years exist without salary runs.
- **Monthly periods are the norm.** A typical company has about five HR Years on file — one a year, each with its monthly periods.
- **Salary sheets per period:** a typical payroll company generates one or two salary sheets a month. Large employers often run one sheet per branch or project; about 1 in 10 generates more than 20 a month.
- **Most companies run a single pay stream and never define a Salary Issuance.** Fewer than 1 in 5 of the companies running payroll have one, and those usually keep two.

## Related pages

- **[How Salary Is Calculated](../concepts/hr-salary-engine.md)** — the full five-step pipeline that a salary sheet actually runs.
- **[HR Calendar, Holidays & Weekends](hr-calendar-and-holidays.md)** — the calendar an HR Year points to.
- **[Employee HR Information](employee-hr-information.md)** — where per-employee component lines are tagged with an issuance.
