---
description: "Employee services in HR: Car Action, Car Problem and car insurance documents for company vehicles, the Pickup Plan for staff transport routes, and meal types and meal delivery plans."
entities: [CarAction, CarProblem, CarActionRequest, CarInfoUpdater, CarInfoUpdaterRequest, Car, CarBrand, CarModel, CarInsurancePolicy, CarInsuranceOfferDoc, CarInsuranceOfferReq, CarInsuranceAddingDoc, CarInsuranceAddingReq, CarInsuranceRemovingDoc, CarInsuranceRemovingReq, CarInsuranceInstallmentProofDoc, PickupPlan, MealType, MealsDetails, MealDeliveryPlan]
---
# Employee Services (Vehicles, Transport & Meals)

Beyond salary, most companies run a handful of side benefits for their staff — a car to do the job
with, a bus to get to the site, a hot meal at the canteen. These three areas share nothing in common
functionally, but they share a home in Nama because they are all **catalog-driven employee
perks**: someone maintains a small master list once (car problem codes, meal types, pickup routes),
and the rest of the department repeatedly draws from it. This page walks through all three: **Vehicles**
(assigning and servicing company cars, and insuring them), **Transport** (the routes a company driver
runs to bring employees to and from work), and **Meals** (what is served, to whom, and when it is
delivered).

::: tip Not government traffic penalties
A **Car Action** or **Car Problem** here means something that happened to the *vehicle* — an
accident, a repair, a routine service. Government traffic fines and violations against the *company*
are a completely different, Gulf-specific area — see
[Government Penalties](/modules/hr/government-relations/government-penalties) instead.
:::

## Vehicles

### The car file: Car, Car Brand and Car Model

Every vehicle screen on this page starts from a **Car** (`سيارة`) record, kept under
**Human Resources → Vehicles → Car** (the same screen is also listed under **Basic → Master Files**).
Its main group identifies the vehicle — **Car Number** and **Car Number In English**, **Serial**,
**Type**, **Car Status**, colour, brand, **Car Model**, **Number of Passangers**, and the **Fixed Asset**
it is registered as, if any. Further groups hold the licence (validity, start and end dates, a copy),
production year, purchase date, chassis and engine numbers, **Running Distance in KM**, the insurance
state and value, the ownership (**Ownership**, **Car Owner** — a supplier or third party — and the
owner's and rider's ID documents), the authorization and operating card, and the car's **Subsidiary
Accounts** (`حافظة الحسابات`), which are required. **Custodian** names the employee who holds the car
today, and the **Custody Details** grid keeps who held it from which date.

The **Partner Shares** (`partnerShares`) grid splits the car's ownership: each line has a **Partner**
(a partner, employee or third party) and **shares**; saving calculates each line's **shares percentage**
as its shares × 100 ÷ **total shares** (`totalShares`, read-only, the sum of the lines).

**Car Brand** (`ماركة سيارة`) is a plain code-and-name list, and each **Car Model** (`موديل سيارة`) belongs
to a brand. A Car Model also carries a **Tax Plan**: when a car is itself the item on an electronic
invoice line, its tax is worked out from its model's tax plan. Both lists sit under
**Human Resources → Vehicles** next to the Car screen.

### Recording what happened to a car: Car Action

Every time a company car needs maintenance, gets into an accident, has its licence renewed, or
incurs any other cost, that event is logged as a **Car Action** (`إجراء سيارة`) — found under
**Human Resources → Vehicles → Car Action** (`الموارد البشرية > السيارات > إجراء سيارة`). One
document can carry several such events for the same car in its **Details** grid, each line picking
a broad **Action Type** (License Renewal, Accident, Violation, Regular Maintenance, Repair, or one of
three open "Other" categories) and then a specific **Action** drawn from the **Car Problem**
(`عطل سيارة`) catalog described below — the exact accident type, service item or repair being billed.

| Field (English) | Arabic label | Purpose |
|---|---|---|
| Car | السيارة | The vehicle the document is about. |
| Responsible Employee | الموظف المسئول | The employee (usually the driver) the car is assigned to. |
| Previous Meter Reading / Meter Reading /KM | قراءة العداد السابقة / قراءة العداد /كم | The odometer reading before and after, so mileage between actions is tracked automatically. |
| Action Type | نوع الإجراء | The broad category of what happened (accident, maintenance, repair, licence renewal…). |
| Action | الإجراء | The specific catalog entry from Car Problem that this line bills. |
| Action Cost Before Tax | تكلفة الإجراء قبل الضريبة | What the action cost, before tax. |
| Responsible Percentage / Responsible Value | نسبة تحمل المسئول / قيمة تحمل المسئول | How much of that cost is charged to the responsible employee rather than the company (e.g. an at-fault accident). |

![Car Action](../../ar/modules/hr/images/employee-services/car-action-en.png)

A related **Car Action Request** (`طلب إجراء سيارة`) exists for the same events but without an
accounting effect — a lighter intake form (who processed it, what happened, the estimated cost) that
can be raised before a formal Car Action, which creates the ledger entry, is written up.

::: tip How it's processed
Saving a Car Action raises a background **business request** (`Business Request`) that records the
cost split in the ledger: the company's part and the responsible employee's part of the cost before
tax, and the tax split between them the same way. Which accounts each part lands on, and what happens
when one of the pairs is empty, is set on the document's term — see
[The Car Action term](/modules/hr/document-terms/hr-terms-insurance#The-Car-Action-term).
If that request fails, retry it from the **Business Requests** view.
:::

### The catalog of things that happen to a car: Car Problem

**Car Problem** (`عطل سيارة`) is the master file both Car Action and Car Action Request draw their
**Action** field from — the actual list of accidents, services and repairs a company car can go
through, each carrying its own accounting configuration (accounts bag, tax exemptions) so every
action of the same kind is recorded consistently. Maintain it under
**Human Resources → Vehicles → Car Problem** before logging actions against it.

### Moving a car between drivers or departments: Car Info Updater

When a car changes hands — a new driver takes it over, it moves to a different branch or department,
its status changes (Active, Suspended, in an Accident, under Maintenance…), or its running kilometres
need correcting — record that with a **Car Info Updater** (`تحديث بيانات سيارة`). Its Details grid is
built as **current value / new value** pairs, one line per car, so the change is explicit and
auditable rather than a silent overwrite: current driver vs. new driver, current status vs. new
status, current running KM vs. new running KM, and the same before/after pairing for legal entity,
branch, sector, department and analysis set. Saving it makes the new driver the car's **Custodian**
and writes the new status, running KM and every filled new dimension onto the car. A line whose
driver, running KM and status are all unchanged is refused, even if its dimensions change. It creates
no ledger entry — it only rewrites the car's own master data.

A **Car Info Updater Request** (`طلب تحديث بيانات سيارة`) has the same current/new grid and refuses the
same unchanged lines, but saving it changes nothing on the car.
It is the form for asking for the change; the car is updated only when the change is recorded on a
Car Info Updater.

## Car insurance

Insuring the company fleet runs through its own small lifecycle, separate from day-to-day Car Actions:

1. **Get a quote.** A **Car Insurance Offer Document** (`سند عرض تأمين سيارات`) records what an
   insurance company quoted — the insurance period, the type of cover, and a Details grid priced by
   **car type** rather than by named vehicle (number of cars, estimated price, driver/passenger
   insurance values, an insurance percentage or minimum, an endurance percentage/limit, and an
   instalment breakdown). It has no accounting effect of its own — it is a quote to compare, not a
   commitment.
2. **Commit to the policy.** Once an offer is accepted, a **Cars Insurance Policy**
   (`بوليصة تأمين سيارات`) is opened — optionally **Based On Offer** so it inherits the quote's
   pricing — naming the insurance company and the policy document's number/issue/end dates. Its
   Details grid now lists actual cars, one line each, with plate number, chassis number, brand,
   model, colour, passenger count, driver/passenger insurance values, discount and tax, so the
   policy's net value is built up car by car. A **cars** tab on the policy lists every **Car
   Insurance Adding Document** and **Car Insurance Removing Document** raised against it, so the
   full history of what was added or dropped from the policy is visible from one place.
3. **Add or remove cars mid-term.** Cars bought or sold after the policy was signed are handled by a
   **Car Insurance Adding Document** (`سند إضافة تأمين سيارات`) or a **Car Insurance Removing
   Document** (`سند حذف سيارات من التأمين`) referencing the **Cars Insurance Policy** they amend. The
   removing document additionally works out a **Recovered Price** — the refund due for dropping a
   car before the policy period ends.
4. **Recognise instalments.** Because a policy is usually paid in instalments, a **Car Insurance
   Installment Proof Document** (`قيد إثبات استحقاق قسط تأمين السيارة`) records the accounting entry
   that recognises one instalment as due, referencing the policy or amendment document it belongs to.

Steps 1 and 3 can each start from a request, found in the same **Cars Insurance** menu group. A request
names the insurance company, period and cover like the document it feeds, but its grid lists actual
cars — car, brand, model, plate and chassis numbers, passengers, colour, estimated price and whether
driver or passenger cover is wanted — and it has no accounting effect.

- A **Car Insurance Offer Request** (`طلب عرض تأمين سيارات`) is what you send insurers to price. Pick
  it in an Offer Document's **Based On Request** and the offer's grid is built from it, one line per car
  type with the number of cars and their total estimated price. A policy opened on that offer then
  takes its car lines from the request, priced with the offer's percentages for each car type.
  Picking a car on a request line fills its type, brand, model, colour, serial, plate and chassis numbers,
  passengers and estimated price from the car file, and the header's maintenance type. A car may appear
  once per request; a second line is refused with *Found repeated line, car {0}* — «سطر مكرر، السيارة {0}».
- A **Car Insurance Adding Request** (`طلب إضافة تأمين سيارة`) and a **Car Insurance Removing Request**
  (`طلب حذف سيارات من التأمين`) list the cars to add to or drop from a policy. Pick one in the Adding or
  Removing Document's **Based On Request** to copy its header and cars.

Unless the document term ticks *Allow Adding Insurances Without Insurance Request or Insurance Offer*,
the policy and adding documents expect their car pricing to come from an offer or request — see
[the car insurance terms](/modules/hr/document-terms/hr-terms-insurance).

| Field (English) | Arabic label | Purpose |
|---|---|---|
| Based On Offer | بناءا على عرض | Links the policy back to the offer whose pricing it copied. |
| Insurance Document (Number / Issue / End at) | وثيقة التأمين (رقم / تاريخ الإصدار / تاريخ الأنتهاء) | The insurer's own document reference and validity dates. |
| Plate Number / Chassis Number | رقم اللوحه / رقم الهيكل | The specific vehicle a policy line covers. |
| Add Driver Insurance / Add Passengers Insurance | إضافة تأمين السائق / إضافة تأمين الركاب | Whether this line's price includes cover for the driver and/or passengers. |
| Total After Discount / Policy Net Value After Taxes | الصافي بعد الخصم / صافي قيمة البوليصة بعد الضرائب | The policy's running totals after discount and after tax. |

![Cars Insurance Policy](../../ar/modules/hr/images/employee-services/car-insurance-policy-en.png)

::: tip How it's processed
The **Cars Insurance Policy**, the **Adding** and **Removing** documents, and the **Installment
Proof Document** each raise a background business request that records the insurance value (on a removing
document, the recovered price) and its tax, and — depending on the document — the discount and the fees, on the accounts configured on their document
term; which sides each document's term carries is listed on
[the car insurance terms](/modules/hr/document-terms/hr-terms-insurance). Only the **Insurance Offer
Document** has no ledger effect — it is a quote, not yet a commitment. If that processing fails, retry
it from the **Business Requests** view.
:::

### Car Insurance Offer Document

One line per car type, priced by the insurer. Menu: **Human Resources → Cars Insurance → Car Insurance Offer Document**.

| Field (English) | Arabic label | Rule |
|---|---|---|
| Based On Request | بناءً على طلب | A Car Insurance Offer Request; picking it copies the request's header and rebuilds the grid. |
| Offer Validity | صلاحية العرض | How long the quote holds. Recorded only. |
| Type (grid) | النوع | One line per car type. A second line of the same type is refused with *Found repeated line* (no Arabic text; shown in English on Arabic screens too). |
| Number Of Cars / Estimated Price | عدد السيارات / السعر | The request's car count and total estimated price for that type. |
| Insurance Percent / Insurance Value | نسبة التأمين / قيمة التأمين | On save, Insurance Value = Estimated Price × Insurance Percent. **Total Insurance Price** (إجمالي قيمة التأمين) is the sum of the lines. |
| Minimum Insurance, Driver Insurance Value, Passenger Insurance Value | الحد الأدنى، تأمين السائق، تأمين الراكب | Per car type; a policy opened on this offer copies them, with the insurance percent, onto its car lines. |
| Endurance Percent / Endurance Limit, Number Of Covered Years, Open File Charges | نسبة التحمل / حد التحمل، عدد السنوات المغطاة، رسوم فتح الملف | The insurer's other terms, recorded for comparison; nothing calculates from them. Open File Charges add up to **Total Open File Charges**. |
| Installment Details (grid) | تفاصيل القسط | Installment Date and a percentage per line; the value is Total Insurance Price × percentage, and codes are numbered 01, 02… A line without a percentage is refused with *Empty Main Field*. A policy opened on this offer copies these lines as its approved payments. |

### Car Insurance Adding Document

Adds cars to a running **Cars Insurance Policy** (`carInsurancePolicy`, required). Picking the policy copies its **Subsidiary** and its **Add Driver Insurance** / **Add Passengers Insurance** ticks. For each car line, the policy's line of the same car type supplies the **Insurance Percent**, **Tax Percentage**, **Insurance According To Minimum** and driver/passenger values when the line has none.

- **Insurance Value** = the larger of **Insurance According To Minimum** and **Insurance According To Insurance Percent** (Estimated Price × Insurance Percent), plus **Driver Insurance Value** when Add Driver Insurance is ticked and **Passenger Insurance Value** when Add Passengers Insurance is ticked.
- The cover runs from the document's **Insurance Period** issue date (default: the value date) to its end date (default: the policy line's end date). **Days Count** is the days in that window, both ends counted.
- **Insurance Added Value** (قيمة التأمين المضافة) = **Day Cost** × Days Count: the part of the yearly premium for the days the car is on the policy. It is the amount the entry carries. How Day Cost is derived, and when Insurance Added Value is typed instead, is on [the car insurance terms](/modules/hr/document-terms/hr-terms-insurance).
- **Installment Details**: **Added Value** (القيمة المضافة) per installment; **Value After Modifying** (القيمة بعد التعديل) = installment value + Added Value, and must not be negative (*Value After Modifying Can not be negative* — «لا يجب أن تقل القيمة بعد السداد عن الصفر»).
- Every car must have a car type on its car file, or the line is refused with *The car {0} does not have car type* (no Arabic text). A car listed twice is refused with *Found repeated line, car {0}* — «سطر مكرر، السيارة {0}».

On commit the document adds its installment lines to the policy's installment grid, writes each car's insurance info on its car file (maintenance type, insurance value, start and expiry dates, insurance company, and this document's code as the policy number), and, with the term's proof options, creates the instalment proof documents below. Cancelling or deleting it removes its installment lines from the policy and deletes those proof documents.

### Car Insurance Installment Proof Document

Recognises one month of premium. With **Generate Insurance Installment Proof Document** on the policy or adding term ([the car insurance terms](/modules/hr/document-terms/hr-terms-insurance)), saving that document creates one proof document per month from the insurance issue date to the end date, a partial first or last month included. **From Document** points at the policy or adding document; re-saving it rebuilds the proofs, and cancelling it deletes them.

| Field (English) | Arabic label | Rule |
|---|---|---|
| Insurance Document (Number / Issue / End at) | وثيقة التأمين | The source's insurance number; Issue and End are the month covered. |
| Insurance Company, Subsidiary, Currency | شركة التأمين، الذمة، العملة | Copied from the source document. |
| Days Count / Day Cost (grid) | عدد الأيام / تكلفة اليوم | Days of the car's cover in that month; Day Cost copied from the source line. |
| Insurance Added Value (grid) | قيمة التأمين المضافة | Day Cost × Days Count: the month's premium for the car, and the amount the entry carries. |
| Tax Percentage / Tax value (grid) | الضريبة | Tax Percentage defaults to the term tax plan's first tax; Tax value = Insurance Added Value × Tax Percentage. |

A proof document can also be entered by hand; its lines follow the same calculation on save.

## Transport: Pickup Plan

A **Pickup Plan** (`خط سير`, literally "route") is a company driver's daily run: which car, which
driver, over what date range, and — line by line in its Details grid — which employees are picked up
from where and dropped off where, at what time, and how far each leg is. It is found under
**Human Resources → Vehicles → Pickup Plan**
(`الموارد البشرية > السيارات > خط سير`) and creates no ledger entry; it is purely an operational
schedule for HR and transport staff to know who is riding which route.

| Field (English) | Arabic label | Purpose |
|---|---|---|
| Car / Driver / Driver Name | السيارة / السائق / إسم السائق | The vehicle and driver running this route. |
| From Date / To Date | من تاريخ / إلى تاريخ | The period this route is valid for. |
| Employee | الموظف | The employee riding this leg of the route. |
| Pickup Place / From Place | مكان الالتقاط / من المكان | Where the employee is collected. |
| Return Place / To Place | مكان التوصيل / إلى المكان | Where the employee is dropped off. |
| Pickup Time / Return Time | وقت الالتقاط / وقت التوصيل | The scheduled times for this leg. |
| Distance | المسافة | The distance covered by this leg. |

![Pickup Plan](../../ar/modules/hr/images/employee-services/pickup-plan-en.png)

## Meals

Feeding employees runs on the same catalog-then-apply pattern as most other employee-services areas:

1. **Define what is served: Meal Type.** A **Meal Type** (`نوع وجبة`) fixes the cost, the delivery
   time and a per-employee **Allowance Value** for a given meal (say, "night-shift dinner"). Its
   **Apply For** tab is what makes it automatic: a criteria definition plus a from/to time window,
   an employee/department/position range, and a set of weekday checkboxes together decide which
   employees qualify for this meal type on which days, without anyone hand-picking names.

   | Field (English) | Arabic label | Purpose |
   |---|---|---|
   | Meal Cost | التكلفة | What one instance of this meal costs. |
   | Allowance Value | قيمة البدلات | The cash allowance paid instead of the meal, where applicable. |
   | Time | وقت التوصيل | The scheduled delivery time for this meal. |
   | Criteria | المعايير | The filter that, combined with the employee/department/position range and weekdays below it, decides eligibility. |
   | From Employee / To Employee | من موظف / الي موظف | The employee range this meal type applies to. |
   | Friday … Thursday | الجمعة … الخميس | Which weekdays this meal type is served on. |

   ![Meal Type](../../ar/modules/hr/images/employee-services/meal-type-en.png)

2. **Handle exceptions: Meals Details.** When a specific employee needs a one-off adjustment — swap
   the meal for its cash allowance, cancel it for a date range, or otherwise override the automatic
   eligibility from Meal Type — record it on a **Meals Details** (`تفاصيل الوجبات`) document: one line
   per employee, date range, meal type and the desired **Allowance Type** (Meal, Meal Allowance, or
   Cancelled).

3. **Generate and track the actual delivery: Meal Delivery Plan.** A **Meal Delivery Plan**
   (`خطة توصيل الوجبة`) is the operational plan that actually gets meals to people. Set a from/to date
   range and an employee/department/position range, then use **Collect Meals** (`تجميع الوجبات`) to
   list the employees and the meal type each one gets. Each line carries a delivery date, cost and a
   **Status** (Planned, Delivered, Cancelled); as meals actually go out, **Update Status**
   (`تحديث الحالة`) moves lines from one status to another in bulk. Both buttons are described under
   *Actions on this screen* below.

None of the three meal documents creates a general-ledger entry — meal cost here is an operational and
allowance-tracking figure, not an accounting entry.

## Actions on this screen

The vehicle, insurance, transport, **Meal Type** and **Meals Details** screens on this page have no
buttons of their own. The **Meal Delivery Plan** has two:

- **Collect Meals** — rebuilds the grid with one line per employee in the plan's **From/To Employee**
  range, carrying the meal type whose own employee range covers that employee; when several meal
  types do, the one with the lowest **Priority** number wins. The department and position ranges on
  the plan narrow which meal types are considered. Employees no meal type covers are left out.
- **Update Status** — asks for a **From Date**, an optional **To Date**, an optional **From Status**
  and a **To Status**, and sets every line delivered between the dates (and, if given, currently in
  the From Status) to the To Status. The dates themselves are not included: a line dated exactly on
  the From Date or To Date keeps its status. From Date and To Status are required.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *the request is processed by another action* — «تم عمل إجراء من قبل بناءً على هذا الطلب» | The Car Action's **From Doc** points at a Car Action Request that a *different* Car Action has already processed. | Open the request to see which action consumed it; raise a fresh request for the extra work instead of reusing this one. |
| *Can not Change The Car* (no Arabic text; shown in English on Arabic screens too) | A Car Action generated from a request names a different **Car** from the request. | Put the request's car back, or raise a request for the other car. |
| *Can not Change Meter Reading* — «لا يمكن تغيير قراءة العداد» | A Car Action generated from a request changed the **Meter Reading** or **Previous Meter Reading** the request carried. | Restore the readings the request recorded; if the odometer was misread, correct the request first. |
| *Cant add another service to  the car* (no Arabic text; shown in English on Arabic screens too) | A Car Action generated from a request has a different number of details lines from the request. | Keep exactly the request's lines; record extra work on a new request. |
| *Cant change actionType* — «لا يمكن تغيير نوع الإجراء» | A details line of a Car Action generated from a request has a different **Action Type** from the matching request line. | Put the original action type back, or start from a new request that says what you mean. |
| *Cant change problem* — «لا يمكن تغيير المشكلة» | Same check on the line's **Action** — the specific Car Problem entry no longer matches the request. | Restore the action the request named; a different repair needs its own request. |
| *Cant change Date* — «لا يمكن تغيير التاريخ» | A details line's **From Date** or **To Date** differs from the request's line. | Keep the request's dates on the action, or amend the request. |
| *This Document Cant be Change It ProcessedBy {0}* — «لا يمكن التغيير في هذا المستند تم معالجته ب {0}» | The Car Action Request has already been processed by the Car Action named in the message, so the request itself is frozen. | Make the change on the Car Action instead; the request is only the intake form. |
| *Car Info has not Been updated* (no Arabic text; shown in English on Arabic screens too) | A Car Info Updater or Car Info Updater Request line has the same driver, running KM and status in its current and new columns. | Change at least one of the three, or delete the line. |
| *Please Fill Insurance Document (Number , Issue , End)* — «يجب أن تملأ حقول الوثيقة الرقم وتاريخ الإصدار و تاريخ الانتهاء الخاص ببوليصة التأمين» | The Cars Insurance Policy is missing at least one of the insurer's own document fields — **Number**, **Issue** date or **End at** date. | Fill all three from the insurer's policy paper; the adding and removing documents validate their dates against them. |
| *Empty Main Field* — «حقل رئيسي فارغ» | An instalment line on the Car Insurance Offer Document has no **Percentage**, so its value cannot be derived from the total insurance price. | Enter the percentage of the total each instalment represents, or delete the empty instalment line. |
| *The car {0} was already added in the policy {1}* — «السيارة {0} مضافة بالفعل في بوليصة التأمين {1}» | The car on a Car Insurance Adding Document is already on the policy's own lines, and this document's term does not have **Allow Adding Car To Insurance If It Is Found In Policy** enabled. | Remove the line, or enable that option on the document term if a second cover really is intended. |
| *The car {0} was already added in another adding document {1}* — «السيارة {0} مضافة بالفعل في سند إضافة آخر {1}» | The car is already covered by another committed Car Insurance Adding Document on the same policy, and this document's term does not have **Allow Adding Car To Insurance If It Is Found In Policy** enabled. | Remove the duplicate line, or enable that option on the document term if a second cover really is intended. |
| *End date {0} must be after issue date {1}* — «تاريخ الانتهاء {0} يجب أن يكون بعد تاريخ الإصدار {1}» | On an adding line the cover's **End at** date falls before its **Issue** date. | Correct the line's dates. |
| *Issue date {0} is before policy issue date {1}* — «تاريخ الإصدار {0} قبل تاريخ إصدار البوليصة {1}» | On an adding line the cover's **Issue** date falls before the policy's own issue date. | Start the line's cover on or after the policy's issue date. |
| *End date {0} is after policy end date {1}* — «تاريخ الانتهاء {0} بعد تاريخ انتهاء البوليصة {1}» | A car is being added with cover that runs past the end of the policy it is attached to. | Shorten the line to the policy's end date, or add the car under a policy that runs that long. |
| *Removing date {0} must be after issue date {1}* — «تاريخ الحذف {0} يجب أن يكون بعد تاريخ الإصدار {1}» | On a Car Insurance Removing Document the **Removing Date** is on or before the date the cover was issued, so there is no cover period to refund. | Set the removing date inside the cover period. |
| *Removing date {0} must be before end date {1}* — «تاريخ الحذف {0} يجب أن يكون قبل تاريخ الانتهاء {1}» | The removing date is on or after the cover's end date — the cover has already run out, so nothing is recovered by removing the car. | Either use a date inside the period, or drop the line: expired cover needs no removing document. |
| *The car {0} was not found in policy {1} or any adding document for the same policy* — «السيارة {0} غير موجودة بالبوليصة {1} أو أي سند إضافة آخر على نفس البوليصة» | The car being removed was never on that policy — or was already taken off it by an earlier removing document. | Check the policy's **cars** tab for what the policy currently covers, and remove only cars listed there. |

## Related

- [Employee HR Information](/modules/hr/setup/employee-hr-information) — the employee master record that Car
  Action's responsible employee, Pickup Plan's riders, and Meal Delivery Plan's eligible staff are
  all drawn from.
