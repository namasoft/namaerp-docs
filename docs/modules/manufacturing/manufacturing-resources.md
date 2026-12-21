---
description: "The Resource and Activity master files: resource type, cost rate per time unit, rates per activity and date range, the machines or employees behind a resource, and the tax plan and accounts that resource vouchers take from it."
entities: [Resource, Activity]
menu: Manufacturing → Master Files → Resource
---
# Resources and Activities

A **Resource** (مورد تشغيل) is a machine or a crew whose time is charged to production; an **Activity** (نشاط) is a label that lets one resource carry a different cost rate per kind of work. Both are under **Manufacturing → Master Files**; Resource is also in the master files of the service center and glass job order menus.

## Resource

| Field | Id | Rule |
|---|---|---|
| **Resource Type** | `resourceType` | Required: **Machine** or **Human**. Sets the record type of the **Details** lines: Machine → fixed asset, Human → employee. |
| **Rate Type** | `rateType` | The time unit the rate is per. Default **Hour**. Required when **Rate Value** is filled. Picking the resource on a standard operation, routing or resource voucher row fills the row's time unit from it. |
| **Rate Value** | `rateValue` | The cost of one Rate Type unit. The fallback rate when no **Activities** line applies. Cannot be negative. |
| **Subsidiary Accounts** | `subsidiaryAccounts` | The resource's own accounts, for account sides that take the account from the resource. |
| **Details** → **Machine - Employee** | `details.resource` | Required on each line. The fixed assets (Machine) or employees (Human) that make up the resource. **Description** (`details.remarks`) is free text. |
| **Activities** | `activities` | Rates by activity and period: **Activity** (`activities.activity`), **From Date** / **To Date** (`activities.fromDate` / `activities.toDate`), **Rate** (`activities.rate`, not negative). |
| **Tax Plan** | `taxPlan` | Its first and second percentages become **Item Tax** and **Tax 2** on the resource's resource voucher lines. |
| **Debit** / **Credit** | `debit` / `credit` | The account sides for this resource's lines on a resource voucher. Empty → the voucher term's sides. |
| **Tax1 Debit** … **Tax4 Credit** | `tax1Debit` … `tax4Credit` | The same per tax. Empty → the voucher term's tax sides. |

How the term sides and the resource sides combine is on [Costing, Resource and Mold Document Terms](/modules/manufacturing/document-terms/mfg-terms-costing#Resource-Voucher).

### Which rate applies

A resource voucher line, and the standard resource cost at order close, take the rate for the row's **Activity** on the document's value date:

1. The **Activities** lines are read top to bottom. A line is skipped when its **Rate** is empty or zero, when its **Activity** is filled and differs from the row's activity, or when the value date is outside its **From Date** – **To Date** (an empty date is open).
2. The first line not skipped gives the rate. A line with an empty **Activity** therefore matches every row.
3. No line matches → **Rate Value**.

The charge is Rate × **Resources Count** × the row's time value. Units are not converted: a rate per hour multiplied by a time entered in minutes is wrong, so keep the rows' time unit equal to **Rate Type**. The formula and cost basis are on [Resource Vouchers](/modules/manufacturing/manufacturing-resource-voucher#The-Details-Grid).

## Activity

**Manufacturing → Master Files → Activity**. A code and name list, plus spare numbered fields. An activity has no rules of its own: it is picked on the resource rows of standard operations, routings, production orders and resource vouchers (`activity`), and on the resource's **Activities** lines, to choose the rate above. Order close reports resource deviations per resource and activity ([Production Costing](/modules/manufacturing/production-costing)).

## Where resources are used

- [Work centers and standard operations](/modules/manufacturing/manufacturing-work-centers): the resources a work centre holds and a step consumes.
- [Routings](/modules/manufacturing/manufacturing-routing) and [production orders](/modules/manufacturing/production-orders): the resource rows with time, count and cost basis.
- [Resource Vouchers](/modules/manufacturing/manufacturing-resource-voucher): the charge, its taxes and its entry.
- [Glass job orders](/modules/supplychain/specialized-scenarios) and [service center tasks](/modules/servicecenter/workshop-setup/servicecenter-tasks).

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Resource type is machine* — «نوع المورد ماكينة» | A **Details** line holds an employee on a Machine resource. | Pick a fixed asset, or change **Resource Type**. |
| *Resource type is human* — «نوع المورد بشري» | A **Details** line holds a fixed asset on a Human resource. | Pick an employee, or change **Resource Type**. |
| *Rate must be greater than zero* — «المعدل يجب أن يكون أكبر من الصفر» | **Rate Value** is negative. | Enter zero or more. |
| *Can not be negative* — «لا يمكن أن يكون سالبا» | An **Activities** line has a negative **Rate**. | Enter zero or more. |
