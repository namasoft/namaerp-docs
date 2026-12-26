---
description: "Lead Assignment Rule and Lead Assignment Request: give new CRM leads an owner automatically, transfer leads nobody acted on in time, and request or approve a change of owner."
entities: [CRMLeadAssignmentRule, CRMLeadAssignmentRequest, CRMAssigningToSysEntry]
menu: Customer Relationship Management → Support → Lead Assignment Rule
---
# Lead Assignment

The owner of a [CRM Lead](/modules/crm/sales-pipeline/crm-leads) is its **Responsible Employee** - `responsibleEmployee`. **Lead Assignment Rules** (قاعدة توزيع العملاء المرتقبين) choose that owner automatically, and can move the lead to another employee when nobody acts on it in time. A **Lead Assignment Request** (طلب إسناد عميل مرتقب) changes the owner through an approval.

::: info Required licence
Both screens are unlocked by the licence code `crm`.
:::

If you define no rules, nothing changes on the lead. None of this touches the **Assigned To** grid, which lists helpers.

## Set up the rules

Open **Customer Relationship Management → Support → Lead Assignment Rule** and create one record per rule. The active rules are tried by **Rule Order**, then by code. **The first rule that matches the lead is used**, and the rest are ignored.

| Field | What it does |
|---|---|
| Rule Order - `ruleOrder` | Lower numbers are tried first. A rule with no order is tried last |
| Inactive - `inactive` | The rule is ignored |
| Criteria - `criteriaDefinition` | The rule matches only leads that match the criteria |
| Apply When Query - `applyWhenQuery` | The rule matches only leads for which the query matches. Return 0 or 1 with `case when`: [a query that returns no rows counts as a match](/modules/crm/sales-pipeline/crm-lead-stages#Movement-rules) |
| Assignment Method - `assignmentMethod` | Required. See below |
| Customer With An Open Lead, Customer Who Bought Before, Customer Lost Before | What to do with a [returning customer](#Returning-customers) |
| Time Limit For Action (Hours) - `actionLimitHours` | Starts the [automatic transfer](#Automatic-transfer-after-a-time-limit). Empty or 0 means no limit |
| Maximum Automatic Transfers - `maxAutoTransfers` | After this many automatic transfers the lead is left without an owner. Empty or 0 means no maximum |
| Employees - `employees` | Who can receive leads. **Maximum Open Leads** - `maxOpenLeads` skips an employee who already has that many; empty or 0 means no maximum |

If a rule has both a criteria and a query, both must match. A rule with neither matches every lead, so give it the last order.

| Assignment Method | Who gets the lead |
|---|---|
| By Turn | The employee who has waited longest since this rule last gave them a lead |
| Fewest Open Leads | The employee with the fewest open leads; if equal, by turn |
| Leave Unassigned | Nobody. Use it for leads that employees must [request](#Request-an-assignment-or-a-transfer) |

### What counts as an open lead

- The lead has a [Lead Stage](/modules/crm/sales-pipeline/crm-lead-stages): it is open only when the **Stage Type** is *Open*. *On Hold*, *Won* and *Lost* are not open.
- The lead has no stage: it is open unless it was converted to a customer or its Status is Lost Lead or Junk Lead.

### Returning customers

The previous lead is the most recently created other lead that has a Responsible Employee and the same **Customer**, or the same phone number in Mobile, Telephone 1 or Telephone 2, [however it is written](/modules/crm/sales-pipeline/crm-lead-channels#Phone-matching). Whether that lead is open, won or lost decides which of the three fields applies:

- **Same Employee**: its owner gets the new lead, even above their Maximum Open Leads. If that employee is not in the rule's Employees grid, the assignment method decides.
- **Different Employee**: its owner is skipped.
- **No Special Handling** or empty: the assignment method decides.

## When a lead is assigned

- **A new lead saved with no Responsible Employee** gets one from the first matching rule, from any source: the screen, an import, the REST API or a [lead channel](/modules/crm/sales-pipeline/crm-lead-channels). An employee entered by hand is kept.
- If no employee in the rule can receive the lead, it is saved without an owner.
- **Existing leads without an owner are not assigned when they are saved again.** Use Auto-Assign.
- While at least one rule is active, *fill Responsible Employee With Current Employee* in [CRM Settings](/modules/crm/crm-configuration) is applied only to new leads that match no rule.

### Auto-Assign selected leads

1. In the lead list, select the leads.
2. Press **Auto-Assign** (توزيع تلقائي) - `autoAssignLeads` in the toolbar or the **More** menu.
3. Tick **Reassign Leads That Already Have An Owner** to give those leads to another employee as well. Otherwise they are skipped.

A lead that cannot be assigned does not stop the others. At the end a message shows how many were assigned and why each of the others was not.

## Automatic transfer after a time limit

When a lead that matches a rule with a time limit gets an owner, by the rule, by hand or by a request, the system fills **Action Due** - `actionDueOn` on the lead. The lead list can be filtered by it.

**The limit stops** (Action Due is emptied) when:

- a Call, Visit, CRM Task, Follow Up, Offer, Analysis, CRM Project, Work Plan or Potential linked to the lead is saved,
- a [contact attempt](/modules/crm/sales-pipeline/crm-lead-contact-attempts) is logged on the lead, or
- a user changes the lead's stage. The automatic [return to a stage](/modules/crm/sales-pipeline/crm-lead-reminders#Return-a-future-lead-to-a-stage) does not stop it.

Editing and saving the lead does not stop it. Once stopped, it starts again only when the lead gets a new owner.

**Nothing is transferred until you schedule the task.** Create a [Task Schedule](/platform/automation-and-rules/scheduled-tasks) of type **Action**, for example every 15 minutes, with this **Class Name** and no parameters:

```
com.namasoft.modules.crm.domain.entityactions.EATransferOverdueLeads
```

For each open lead whose Action Due has passed, [the task](/entity-flows/crm/EATransferOverdueLeads):

1. Chooses another employee from the lead's rule, skipping everyone who has already owned this lead.
2. Makes that employee the owner, adds one to **Automatic Transfers** - `autoTransferCount` and sets a new Action Due.
3. Leaves the lead **without an owner** if no employee is left or the maximum number of transfers was reached. Filter the list by an empty Responsible Employee to find these leads.

### Working hours

The limit counts only the hours in **Lead Working Hours** - `value.leadWorkingHours` in [CRM Settings](/modules/crm/crm-configuration): one line per period, so a day with a break takes two lines. A **To-Time** of 00:00 means the end of the day. If the grid is empty, every hour of every day counts. Official holidays are not considered.

Example: the limit is 4 hours and work is Sunday to Thursday, 09:00 to 17:00. A lead assigned on Thursday at 15:00 is due on Sunday at 11:00.

## Who can change the owner directly

By default, everyone who can edit a lead can change its Responsible Employee. To restrict this, fill **Who Can Change The Lead Responsible Employee** - `value.leadOwnerChangeUsers` in [CRM Settings](/modules/crm/crm-configuration) with *Allow* or *Prevent* lines for users, security profiles, employees or employee groups. The first line that matches the user decides; [the same order as in lead stages](/modules/crm/sales-pipeline/crm-lead-stages#Who-can-move-leads) applies.

A user who is not allowed:

- cannot change the owner on the lead or use Auto-Assign;
- can still create a lead whose Responsible Employee is their own employee, edit the lead's other fields, and create a request.

## Request an assignment or a transfer

1. Open the lead and press **Request Assignment** (طلب إسناد) - `requestLeadAssignment`. A new request opens with the lead, its **Current Responsible Employee** and, in **Assign To** - `requestedEmployee`, your own employee.
2. To transfer the lead to somebody else, change **Assign To**. Write the **Request Reason** - `requestReason`.
3. Save.

You can also create the request from **Customer Relationship Management → Support → Lead Assignment Request**.

::: warning Without an approval, a request is applied as soon as it is saved
To make a manager decide, create an [approval definition](/platform/approvals/approvals-system) for Lead Assignment Request. The owner then changes only when the request is approved.
:::

After a request is applied, its lead and Assign To cannot be changed; create a new request instead.

## Assigning History

Every change of owner adds a line to **Assigning History** in the lead's **Related Records** tab, with **Is Responsible Employee** ticked, the **Assignment Type** (Assigned Manually, Assigned By Rule, Transferred: No Action In Time, Assigned By Request), the rule, and the request reason in **Assignment Remarks**. Lines without that tick are changes to the Assigned To grid.

No alert is sent to the new owner.

## Messages you may see

| Message | Cause | What to do |
|---|---|---|
| *"You are not allowed to change the responsible employee, please use a lead assignment request"* | The lines in CRM Settings refuse the user | Create a Lead Assignment Request |
| *"Lead {0} is already assigned to {1}"* | Auto-Assign without the reassign tick, or a request for the current owner | Tick the reassign option, or choose another employee |
| *"No assignment rule matches lead {0}"* | No active rule matches | Correct the rules, or add a last rule with no conditions |
| *"Lead {0} matches rule {1}, which leaves leads unassigned"* | The rule's method is Leave Unassigned | Create a request, or enter the owner by hand |
| *"Rule {0} has no other employee who can receive lead {1}"* | Everyone is at Maximum Open Leads, or the only employee is already the owner | Add employees or raise the maximum |
| *"Lead {0} is closed"* | Auto-Assign on a lead that is not [open](#What-counts-as-an-open-lead) | Move it to an open stage first |
| *"You must enter at least one employee"* | A rule with no employees whose method is not Leave Unassigned | Add employees |
| *"Employee {0} is repeated"* | The employee is in the rule twice | Delete one line |
| *"This request was already applied, please create a new one"* | The lead or Assign To was changed on an applied request | Create a new request |
| *"To time must be after from time"* | A Lead Working Hours line ends before it starts | Correct it; split a period that passes midnight into two lines |
