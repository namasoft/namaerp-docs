---
title: Follow Up a Sales Quotation With a Work Task, and Limit Its Discount
module: supplychain
entities: [EntityFlow, SalesQuotation, WorkTask]
groovy: recommended
description: Two short Groovy scripts written with the nama server API. One keeps a work task for the salesman to follow up each sales quotation; the other refuses a quotation whose discount is above a limit and notifies an employee above a lower one.
---

<div class='entity-flows'>

# Follow Up a Sales Quotation With a Work Task, and Limit Its Discount

Two short scripts for a sales quotation. The first keeps a **Work Task** for the salesman to call the customer back a few days after the quotation. The second refuses a quotation whose total discount is above a limit, and notifies a manager when it is above a lower one.

Both are written with [`nama`](/integration/nama-server-api-for-groovy), the server API that every Groovy script gets with no import. Read them as models for your own scripts: they find, create, change, save and delete records and send a notification without any of Nama's internal classes.

::: warning Release 202612202115 or later
Both scripts use `nama`, which exists only on servers from release 202612202115 onwards.
:::

::: tip Recommended pattern
These scripts are not tied to any customer's setup. You can paste them as they are and control them through their parameters.
:::

| | |
|---|---|
| **Class names** | `EAFollowUpTaskFromQuotation`, `EADiscountLimitAndNotify` |
| **Scripts** | [EAFollowUpTaskFromQuotation.groovy](/groovy-examples/EAFollowUpTaskFromQuotation.groovy), [EADiscountLimitAndNotify.groovy](/groovy-examples/EADiscountLimitAndNotify.groovy) |
| **Runs on** | Sales Quotation, on **Post Commit**. The discount script works on any sales document. |
| **Uses** | Parameter 2 for the follow-up script; Parameters 2 to 4 for the discount script. Leave Parameter 1 empty. |
| **Shipped as** | Source to paste. It is not built into the system. |

## When to use it

A quotation that nobody follows up is a lost sale. With the first script, every saved quotation that has a salesman puts a task in that salesman's list, dated a few days after the quotation, with the customer and the net value in its remarks. The salesman sees it with their other tasks, and the task opens the quotation through its **Reference 1**.

Salesmen can give discounts, but not without limit. With the second script, a quotation above the limit is not saved, and one above a lower threshold is saved and reported to a manager.

## How the follow-up script works

1. **It looks for the task** with the code `FU-` followed by the quotation's code.
2. **When the quotation has no salesman**, it deletes that task if there is one, and stops.
3. **Otherwise it opens the task, or creates it** with the status **Not Started**.
4. **It fills the task**: the name in Arabic and English, **Responsible** = the quotation's salesman, **Related To** = the customer, **Planned start date** and **Planned end in** = the quotation's date plus the days in Parameter 2 (3 when empty), the remarks, and **Reference 1** = the quotation.
5. **It saves the task.** Saving the quotation again updates the same task: a new salesman takes it over, a new date moves it.

The task is saved inside the quotation's save. If the task cannot be saved, the quotation is not saved either, with the task's reason in the message.

## How the discount script works

1. **It calculates the discount percent**: the lines' total before discounts, less the net value without taxes, as a percent of that total. A document whose total is zero is skipped.
2. **Above the refuse limit** (Parameter 2) the save is refused with *The discount of {0} is {1} percent, and the limit is {2} percent*. Nothing of the save is kept.
3. **Above the notify limit** (Parameter 3) the employee whose code is in Parameter 4 gets a notification that opens the document. A refused save sends no notification.

Either limit may be left empty to turn that check off.

## Setting it up

1. Open **Administration → Display Customization → Entity Flow** and create a flow with **Target Type** set to Sales Quotation.
2. In the **Details** grid, add a line with the action **Post Commit** for each script you want, and paste the whole script into **Groovy Script**. Leave **Class Name** empty: it is filled in when you save.
3. Fill in the parameters:

**Follow-up script**

| Parameter | Title shown after saving | What to enter |
|---|---|---|
| Parameter 1 | Not used - leave empty | Nothing. |
| Parameter 2 | Days after the quotation date (3 when empty) | Optional. A whole number of days. |

**Discount script**

| Parameter | Title shown after saving | What to enter |
|---|---|---|
| Parameter 1 | Not used - leave empty | Nothing. |
| Parameter 2 | Refuse above this discount percent | Optional. For example `20`. |
| Parameter 3 | Notify above this discount percent | Optional. For example `10`. |
| Parameter 4 | Code of the employee to notify | Required when Parameter 3 is filled. |

4. Save the flow. **Class Name** now shows `com.namasoft.modules.supplychain.domain.utils.plugnplay.groovy.EAFollowUpTaskFromQuotation` (or the discount script's name), and each parameter shows its title.

## Example

With Parameter 2 of the follow-up script set to `3`, a quotation `SQ-0005` dated 10 December for customer Al Noor, salesman Sami, creates the task `FU-SQ-0005`: responsible Sami, related to Al Noor, planned for 13 December. Changing the quotation's salesman to Hana and saving moves the same task to Hana.

With the discount script set to `20`, `10` and a manager's code, a quotation with a 15% discount is saved and the manager is notified; one with 25% is refused with *The discount of SQ-0006 is 25 percent, and the limit is 20 percent*.

## Messages

| Message | Why | What to do |
|---|---|---|
| *The discount of {0} is {1} percent, and the limit is {2} percent* — «نسبة الخصم في {0} هي {1} بالمائة، والحد المسموح به {2} بالمائة» | The discount script found a discount above Parameter 2 | Lower the discount, or ask whoever may change the limit |
| *No employee with the code or id {0} was found to receive the message* — «لم يتم العثور على موظف بالكود أو المعرف {0} لاستلام الرسالة» | Parameter 4 is not the code of an employee; the quotation is not saved | Put an employee's code in Parameter 4 |

## The scripts

The follow-up script, `EAFollowUpTaskFromQuotation`:

<<< @/public/groovy-examples/EAFollowUpTaskFromQuotation.groovy{groovy}

The discount script, `EADiscountLimitAndNotify`:

<<< @/public/groovy-examples/EADiscountLimitAndNotify.groovy{groovy}

## Related

- [Nama Server API for Groovy](/integration/nama-server-api-for-groovy): every call these scripts use, and what an entity action may do with the record of its own flow.
- [EAGroovyAction](/entity-flows/core/EAGroovyAction): how Groovy scripts are attached to entity flows and task schedules.

</div>
