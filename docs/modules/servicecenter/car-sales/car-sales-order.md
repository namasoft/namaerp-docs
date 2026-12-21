---
description: "The Car Sales Order and Car Sales Approval: the order's lines, payment plan and financing block, what the order does, a worked example, and the approval document."
entities: [SISalesOrder, SISalesApproval]
menu: cars → Car Sales → Car Sales Order
---
# Car Sales Orders and Approvals

The sales order is where a conversation becomes a commitment. Up to this point the showroom has only
exchanged prices; here the customer, the car, the agreed figure, how she is going to pay and when
she is going to pay it are all written down in one place — and, for the first time in the chain, a
little money can move.

You will find it at **cars > Car Sales > Car Sales Order**
(`سيارات > مبيعات السيارات > أمر بيع سيارة`).

::: info Required licence
`srvcenter-subitems`.
:::

## What the screen holds

![The Car Sales Order screen](../../../ar/modules/servicecenter/images/car-sales/sc-car-sales-order-en.png)

### Basic Information

The header carries the ordinary document identity — book and code,
[**document term (التوجيه)**](/modules/servicecenter/document-terms/servicecenter-terms-cars-and-other.md),
value date — plus the **From Document (بناءا على)** field that links this order to the quotation it
came from, the customer, the salesman, the warehouse and locator, and remarks.

Three fields appear here that you will not find on most of the other car documents:

| Field | What it is for |
|---|---|
| نوع البيع (Sale Type) | Cash or Instalment. It classifies the deal; it does not open or close anything. |
| المرخص له (Licensee) | Whether the car is being licensed to the customer or to a third party. |
| سعر تأمين السيارة (Car Insurance Price) | The insurance figure agreed alongside the sale. It becomes the car price on an [insurance policy](/modules/servicecenter/car-insurance/car-insurance-policy.md) raised from this order. |

Two more fields sit here read-only and are never typed by anyone: the **cancelled** marker and
**ملغي من سند (Cancelled From Doc)**. They are stamped by a Car Sales Order Cancel document — see
[Cancellation Documents](/modules/servicecenter/car-sales/car-cancellation-documents.md).

### The lines

One line is one car. The grid carries the item, the quantity, the unit price and price, the taxes,
the department and salesman, the dimensions — and the column that matters most here, **السيارة
(Customer Car)**, which is the specific chassis this line is about — a record in the
[car file](/modules/servicecenter/cars-setup/car-master-file.md).

::: tip Let From Document filter the picker
When the order is built on a quotation, the *Customer Car* picker offers only the cars that were on
that quotation, and only cars whose current status the configuration allows on a sales order. That
filter is the cheapest guard rail in the module — do not switch it off on the term unless you have a
reason.
:::

Two columns appear on the sales order line and nowhere else in the sales chain: the **insurance
programme** and the **insurance category** to be sold with this car. The first line's programme is
copied onto the
[insurance policy](/modules/servicecenter/car-insurance/car-insurance-policy.md) raised from this
order; neither column changes anything on the order itself.

### The insurance policy link

The order's **Policy** (*الوثيقة*) field names the car insurance policy sold with the car. Committing
a policy that points at this order fills it in; you can also pick it here, and the picker offers only
policies not yet linked to a sales order. An order naming a policy that belongs to another order is
refused with *Car insurance policy {0} is already used in sales order {1}* — «وثيقة تأمين السيارة {0} مستخدمة بالفعل في أمر بيع سيارة {1}».

To charge the policy on the order itself, name the insurance service item in **Policy Service Item**
(*صنف خدمة الوثيقة*) in the Service Center configuration and tick **Add Policy Service Item Line With
Save** (*إضافة سطر صنف خدمة الوثيقة مع الحفظ*) on the order's term. Saving the order then adds one
line for that item, quantity one, priced at the linked policy's value, and keeps its price in step
whenever the policy value changes. When the order has no policy, or the configuration names no item,
saving removes that line again.

The **Used Car Info** tab records a trade-in — the car number, model, manufacture year, odometer,
colour, the price the customer wants for it, chassis and engine numbers, and how the trade-in is
being settled. This tab appears on almost every document in the car sales family, but it is only
meaningfully carried forward from the sales order and the sales invoice.

### The money plan

This is the part of the screen that has no equivalent anywhere else in the chain except the sales
approval:

- **Payment method lines** — how the customer pays, including card and payment-gateway columns.
- A **payment template** plus a **Generate Payments** (*إنشاء الدفعات*) action, which builds the schedule for you.
- **Schedule lines** — the dated instalments of the agreed price.
- **External payment documents** — payments already collected on other documents.
- **Standard terms** — the contractual clauses printed with the order.

On commit the order checks that the payment schedule adds up against the remaining amount, that the
prices comply with the sales price list (unless the term switches that check off), that the
instalment codes are valid, and that the payment lines and standard terms are complete.

### The financing block

For a financed deal the order carries an instalment block: the instalment programme, the financing
bank or finance company and the reservation value.

**Bank Quotation** (*عرض سعر البنك* - `bankQuotation`) fills that block from an accepted
[car instalment quotation](/modules/servicecenter/car-installments/car-installment-quotation.md):

- It is enabled only when **Sale Type** is *Installment*; changing the sale type to anything else clears it and the data it copied.
- The picker offers quotations of the order's customer whose **Quotation Status** is *Accepted*, whose **Customer Reply** is *Accepted* and that no other sales order uses.
- Picking one fills the customer when empty, **Bank Price** (*سعر البنك* - `bankPrice`), **Installment Party** = Bank, **Financing Bank**, **Loan Amount** (*قيمة السلفة*) from the quotation's financing amount, **Bank Response Received** and **Bank Response Date**, and ticks **Block Car Sale** (*حظر بيع السيارة*) when the quotation's **Ban Status** is *Has Ban*. When the order has no item line yet, it also adds one line for the quotation's car, quantity 1.
- Saving links the quotation to the order; changing the field or deleting the order releases it. Save is refused with:
  - *Bank quotation can be selected only when the sale type is installment* — «لا يمكن اختيار عرض سعر البنك إلا إذا كان نوع البيع تقسيط»
  - *Bank quotation {0} does not belong to customer {1}* — «عرض سعر البنك {0} لا يخص العميل {1}»
  - *Bank quotation {0} must be accepted by both the bank and the customer* — «عرض سعر البنك {0} يجب أن يكون مقبولا من البنك ومن العميل»
  - *Bank quotation {0} is already used in sales order {1}* — «عرض سعر البنك {0} مستخدم بالفعل في أمر البيع {1}»

The **Basic Information** group also holds these fields:

| Field | Values and rule |
|---|---|
| **Insurance Status** (*حالة التأمين* - `insuranceStatus`) | Insurance By Customer / Without Insurance / Insurance By Company / Insurance By Bank. With *Insurance By Company*, the **Policy** field is required on save. |
| **Car Delivery** (*تسليم السيارة* - `carDeliveryMethod`) | Trust Receipt / Bank Letter. Record only. |
| **Cheques Status** (*موقف الشيكات* - `chequesStatus`) | Available / Not Available. Record only. |
| **Administrative Fees Type** / **Value** / **Amount** (*نوع / قيمة / مبلغ المصاريف الإدارية* - `adminFeesType`, `adminFeesValue`, `adminFeesAmount`) | Type *Value*: Amount = Value. Type *Percentage*: Amount = Value % of the **Loan Amount**. Amount is read-only and recalculated on save. |
| **Other Administrative Fees**, **Deposit Certificate Value**, **Certificate Linked** (*مصاريف إدارية أخرى*، *قيمة شهادة الوديعة*، *ربط الشهادة*) | Typed. Record only. |
| **Deposit Financing Type** / **Deposit Financing Percentage / Value** / **Deposit Financing Value** (*نوع قيمة تمويل الوديعة* / *نسبة / قيمة تمويل الوديعة* / *قيمة تمويل الوديعة* - `depositFinancingType`, `depositFinancingTypeValue`, `depositFinancingValue`) | Type empty: Deposit Financing Value is typed. Type *Value*: it equals the Percentage / Value field. Type *Percentage*: it is that % of the **Deposit Certificate Value**. With a type chosen the value is read-only and recalculated on save. |
| **Deposit Administrative Fees Type** / **Value** / **Amount** (*نوع / قيمة / مبلغ المصاريف الإدارية للوديعة* - `depositAdminFeesType`, `depositAdminFeesValue`, `depositAdminFeesAmount`) | Type *Value*: Amount = Value. Type *Percentage*: Amount = Value % of the **Deposit Certificate Value**. No type: Amount is zero. Amount is read-only and recalculated on save. |
| **Bank Financing Down Payment**, **Other Deposit Administrative Fees**, **Deposit Down Payment**, **Salesman Incentive Percentage**, **Salesman Incentive Commission** (*الدفعة المقدمة للتمويل البنكي*، *مصاريف إدارية أخرى للوديعة*، *الدفعة المقدمة للوديعة*، *نسبة حافز البياع*، *عمولة حافز البياع*) | Typed. Record only; the commission is not calculated from the percentage. |

None of these fields is booked.

**قيمة الحجز (Reservation Value) is the booking deposit, and it can be booked.** The order's journal
entry is built only when its document term fills the generic debit or credit side. That entry then
also carries the deposit, against the term's reservation-value debit and credit accounts, when both
are filled and the value is not zero. The sales order is the only document in the module that uses
those two accounts.

## What the order does

| Effect | Detail |
|---|---|
| Accounting | Only if the term fills its generic debit or credit side; that entry then also carries the booking deposit against the reservation-value pair |
| Inventory | None. The car is not reserved unless the term's **Reserve** switch is on, which creates an ordinary quantity reservation; pinning one chassis to the customer is the job of a [car allocation](/modules/servicecenter/car-sales/car-allocation.md) |
| Documents generated | None |
| The car | A status line if a status updater targets the sales order; the sales-order and salesman references stamped onto the car's Statistics tab if the term says so |

Nothing about the order is enforced downstream. There is no rule that says a
[sales invoice](/modules/servicecenter/car-sales/car-sales-invoice.md) must be built on an order,
and no rule that stops you invoicing a different price from the one agreed here.

## The worked example

Layla Al-Harbi agrees to buy `CAR-000318`, a NAWA Rimal 2.4, on **24 February 2026**. Sales order
`SISO-2026-0233`:

| | |
|---|---|
| Customer | `CUS-1105` Layla Al-Harbi |
| Salesperson | `EMP-131` Sara Al-Dosari |
| Car on the line | `CAR-000318`, chassis `NWA7R24C26K000318` |
| Sale type | Cash |
| Agreed price | **87,000** |
| قيمة الحجز (Reservation Value) | **5,000** |

The 5,000 is recorded on the reservation-value accounts on the order's term, in the entry the term's
generic debit/credit side produces. The car does not move an inch in inventory.

## The Car Sales Approval

**cars > Car Sales > Car Sales Approval** (`سيارات > مبيعات السيارات > اعتماد بيع سيارة`).

This document is a near-clone of the sales order: the same lines, the same payment methods, the same
payment template and schedule, the same external payments and standard terms, the same validations.
It exists so a showroom can record an internal sign-off on a deal — the full money plan, agreed and
minuted — before or alongside the order itself.

::: warning It is a record, not a gate
The approval document **approves nothing technically**. It unlocks no document, it is checked by no
validator, and no other document refuses to commit because it is missing. It is a full-money
internal record with a name that suggests a workflow step.

If you need a real approval gate, build it the way every other document in Nama does: the standard
approval cycle on the document you actually want to gate, plus — if the car's status should reflect
it — a status updater line targeting this document. That is **configuration**, not a product
feature.
:::

Two smaller differences from the sales order are worth knowing:

- The approval can record an entry on its **generic debit and credit pair** if the term fills them, but the
  **reservation-value accounts do not work on it**. The booking deposit entry belongs to the sales
  order alone.
- **No cancellation document targets the sales approval.** The cancelled fields exist on it, but
  nothing can ever set them. To undo an approval, delete it.

## Actions on these screens

The Car Sales Order and the Car Sales Approval carry the same three actions.

- **Create Sub Item From Line Information** (*إنشاء صنف فرعي من السطر*, More menu) — for every line
  whose item has sub items, creates the car record (or refreshes the one already on the line) from the
  line's data and writes it back onto the line. The car record is saved straight away. It runs only when the term's *Create Sub Item From Line Info*
  option is on.
- **Add Current Line To Shortage Document** (*إضافة السطر الحالي الي مستند النواقص*, More menu) —
  appends the line you are standing on to a
  [shortage document](/modules/supplychain/sales-operations-documents.md), using the shortage book and
  term named on this document's term; it refuses with a message if they are missing.
- **Generate Payments** (*إنشاء الدفعات*, main page, beside the payment template) — splits the
  remaining value into an instalment schedule. It asks for the number of payments, the period between
  them and its unit, the start date, a grace period, down / first / second / last payment values and a
  rounding mode.
