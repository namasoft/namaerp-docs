---
description: "Lead Stage master file: define the stages a CRM lead passes through, the allowed next stages, movement rules, who can move leads, due dates and the stage history."
entities: [CRMLeadStage, CRMLeadStageHistory]
menu: Customer Relationship Management → Support → Lead Stage
---
# Lead Stages

A **Lead Stage** (مرحلة العميل المرتقب) is one step of your own sales process. You define the stages, the moves allowed between them and who can make each move; the [CRM Lead](/modules/crm/sales-pipeline/crm-leads) checks those rules on every save and keeps a history of every move.

::: info Required licence
The Lead Stage screen is unlocked by the licence code `crm`.
:::

If you define no stages, nothing changes on the lead.

**Lead Stage** is not **Status** and not **Sales Stage**. Status describes the last contact and is updated by calls and visits. Sales Stage is a fixed list with no rules. Neither one changes the Lead Stage, and the Lead Stage changes neither of them.

## Set up the stages

1. Open **Customer Relationship Management → Support → Lead Stage** and create one record per stage.
2. Fill the header:

| Field | What it does |
|---|---|
| Stage Order - `stageOrder` | The position of the stage in the process. It does not restrict moves; **Allowed Next Stages** does |
| Stage Type - `stageType` | Required: Open, On Hold, Won or Lost. A classification for filters, reports and the [pipeline board](/modules/crm/sales-pipeline/crm-lead-board); it does not restrict moves |
| Color Code - `colorCode` | The colour of the stage |
| Maximum Days In Stage - `maxDaysInStage` | Sets the lead's **Stage Due Date**. Empty or 0 means no due date |
| Maximum Days In Stage For Finance Leads - `financeMaxDaysInStage` | Used instead of the previous field when the lead's [Payment Type](/modules/crm/sales-pipeline/crm-lead-deal-details) is Finance. Empty or 0 means finance leads use the previous field |
| Default Stage For New Leads - `defaultForNewLeads` | A new lead saved without a stage gets this one. Only one stage can have it |
| Requires Change Reason - `changeReasonRequired` | A lead cannot move to this stage without a **Stage Change Reason**. Checked on every save that moves an existing lead; a new lead created in this stage needs no reason |
| Requires Customer Response - `customerResponseRequired`, Minimum Contact Attempts - `minContactAttempts` | Require [contact attempts](/modules/crm/sales-pipeline/crm-lead-contact-attempts#Require-contact-before-a-stage) before a lead enters this stage |
| Return To Stage When Reminder Is Due - `returnToStage` | When the lead's reminder is due, the lead moves to this stage by itself. See [Return a future lead to a stage](/modules/crm/sales-pipeline/crm-lead-reminders#Return-a-future-lead-to-a-stage) |

3. In **Allowed Next Stages** - `allowedNextStages`, list the stages a lead can move to from this one. Leave the grid empty to allow any stage.
4. Add **Movement Rules** and **Who Can Move Leads** lines where you need them (below).

## Movement rules

Each line of **Movement Rules** - `movementRules` is a condition on the lead. **Move Direction** says when it is checked: *Move To Stage* when a lead enters this stage, *Move From Stage* when a lead leaves it.

| Column | The move is allowed when |
|---|---|
| Allow When Criteria Matches - `criteriaDefinition` | the lead matches the criteria |
| Prevent When Criteria Matches - `reversedCriteriaDefinition` | the lead does not match the criteria |
| Allow When Query Matches - `applyWhenQuery` | the query matches |
| Prevent When Query Matches - `doNotApplyWhenQuery` | the query does not match |

- A line needs at least one of the four. If it has several, all of them must allow the move.
- Every line of the same direction must allow the move.
- **Error Message** - `errorMessage` replaces the standard message when the line refuses a move.
- The conditions are checked against the values being saved, so a user can fill a required field and change the stage in the same save.

::: warning Write queries that return 0 or 1
A query fails to match only when its first value is 0 or false. **A query that returns no rows counts as a match.** Use `case when`, not a `where` condition:

```sql
select case when isnull({budget},'') = '' then 0 else 1 end
```

In **Allow When Query Matches**, this query allows the move only when the lead's Budget is filled.
:::

## Who can move leads

Each line of **Who Can Move Leads** - `movementUsers` has a **Move Direction**, an **Allow - Disallow** value (Allow or Prevent) and a **Target**: a user, a security profile, an employee or an employee group.

For each direction, the system decides in this order:

1. No lines for the direction: everyone is allowed.
2. The first line that matches the current user decides.
3. No line matches: the user is refused if any line of that direction is *Allow*, and allowed if all of them are *Prevent*.

A move is checked twice: *Move From Stage* on the current stage and *Move To Stage* on the new one.

## Move a lead to another stage

To move one lead, change **Lead Stage** - `leadStage` on the lead, write the **Stage Change Reason** - `stageChangeReason` (optional unless the new stage has *Requires Change Reason*), and save. Any save that changes the stage is a move and is checked the same way, including imports, the REST API and the AI tools.

On a successful move the system:

1. Sets **Entered Stage On** - `enteredStageOn` to the current time.
2. Sets **Stage Due Date** - `stageDueDate` to that date plus the stage's Maximum Days In Stage. No alert is sent when the date passes; filter the lead list by it.
3. Closes the previous line of the history and adds a new one.
4. Moves the reason to the history line and empties it on the lead. A reason saved without a stage change stays on the lead until the next move.

Changing **Maximum Days In Stage** updates the due date of a lead only when that lead is next saved.

Leads that existed before you defined the stages stay without a stage until someone sets one. Once a lead has a stage, it cannot be emptied.

A lead that was converted to a customer cannot be saved, so its stage cannot change, unless *Allow Editing CRM Lead After Connection* is on in [CRM Settings](/modules/crm/crm-configuration).

To move leads by dragging cards between stages, use the [pipeline board](/modules/crm/sales-pipeline/crm-lead-board).

## Move several leads at once

1. On the CRM Lead list, tick the leads.
2. Press **Change Stage** - `changeLeadStage` on the toolbar or in the **More** menu.
3. Choose the **Lead Stage**, write the **Stage Change Reason** if you want one, and press OK.

This is the standard [Bulk Edit](/platform/list-views/bulk-edit) dialog with these two fields, built into the lead list, so it needs no Bulk Edit Config or Screen Modifier. Its rules apply:

- Both fields open with the values of the first ticked lead, and both are written to every ticked lead.
- Each lead is checked against its own current stage. The run stops at the first lead that is refused; the leads before it are already moved, and the leads after it are not.
- The list refreshes when the run ends, so it shows which leads moved.

## Stage history

The **Stage History** list on the lead's **Related Records** tab shows one line per stage: Entered Stage On, Left Stage On, Days In Stage, Moved In By, Moved Out By and Stage Change Reason. The current stage is the line with no Left Stage On. The list is read-only, and deleting the lead deletes its history.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Leads can not move from stage {0} to stage {1}* — «لا يمكن نقل العميل المرتقب من المرحلة {0} إلى المرحلة {1}» | The new stage is not in Allowed Next Stages of the current one | Choose an allowed stage, or add it to the grid |
| *You are not allowed to move leads to stage {0}* — «غير مسموح لك بنقل العملاء المرتقبين إلى المرحلة {0}» | Who Can Move Leads of the new stage refuses the user | Ask an allowed user, or change the lines |
| *You are not allowed to move leads from stage {0}* — «غير مسموح لك بنقل العملاء المرتقبين من المرحلة {0}» | Who Can Move Leads of the current stage refuses the user | Ask an allowed user, or change the lines |
| *The lead does not meet the conditions to move to stage {0}* — «العميل المرتقب لا يستوفي شروط الانتقال إلى المرحلة {0}» | A *Move To Stage* rule of the new stage refused the move | Complete the lead's data as the rule requires |
| *The lead does not meet the conditions to move from stage {0}* — «العميل المرتقب لا يستوفي شروط الانتقال من المرحلة {0}» | A *Move From Stage* rule of the current stage refused the move | Complete the lead's data as the rule requires |
| *You must enter the change reason to move leads to stage {0}* — «يجب إدخال سبب تغيير المرحلة لنقل العملاء المرتقبين إلى المرحلة {0}» | The new stage has Requires Change Reason and the reason is empty | Fill Stage Change Reason and save again |
| *The lead stage can not be cleared* — «لا يمكن إفراغ مرحلة العميل المرتقب» | The stage was emptied on a lead that had one | Choose a stage |
| *Stage {0} is already the default stage for new leads* — «المرحلة {0} هي بالفعل المرحلة الافتراضية للعملاء المرتقبين الجدد» | Another stage has Default Stage For New Leads | Untick it there first |
| *A stage can not be its own next stage* — «لا يمكن أن تكون المرحلة هي المرحلة التالية لنفسها» | The stage is listed in its own Allowed Next Stages | Remove the line |
| *You must enter a criteria definition or a query* — «يجب إدخال معايير أو استعلام» | A Movement Rules line has no condition | Fill one of the four conditions, or delete the line |
