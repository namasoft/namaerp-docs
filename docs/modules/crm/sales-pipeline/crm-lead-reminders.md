---
description: "Reminders on a CRM lead: set a time and reason, notify the responsible employee, show a bell on the board, return future leads to a stage and remind of the next contact attempt."
entities: [CRMLeadReminder, CRMLead]
menu: Customer Relationship Management → Support → CRM Lead
---
# Lead Reminders

A **reminder** on a [CRM Lead](/modules/crm/sales-pipeline/crm-leads) notifies its responsible employee at a chosen time, and can move a future lead back to an active [stage](/modules/crm/sales-pipeline/crm-lead-stages). A lead has one current reminder and a history of the earlier ones.

::: info Required licence
The lead screen is unlocked by the licence code `crm`.
:::

::: warning The reminder fields are missing after an update
On a database that existed before this feature, regenerate the default screens of `CRMLead`, `CRMLeadStage` and `ConfigEntry`.
:::

## Schedule the task first

**No notification is sent and no lead returns to a stage until you schedule the task.** Create a [Task Schedule](/platform/automation-and-rules/scheduled-tasks) of type **Action**, for example every 5 minutes, with this **Class Name** and no parameters:

```
com.namasoft.modules.crm.domain.entityactions.EASendDueLeadReminders
```

The interval is the longest delay between the reminder time and the notification. See [the task](/entity-flows/crm/EASendDueLeadReminders).

## Set a reminder

In the **Reminder** group of the lead, fill these fields and save:

| Field | What it does |
|---|---|
| Reminder Time - `reminderOn` | Date and time. A new time must be in the future |
| Reminder Reason - `reminderReason` | Optional. Shown in the notification, on the board and in the list |
| Reminder Sent On - `reminderNotifiedOn` | Read-only. When the task processed the reminder |

- To change the time, type a new one. To cancel the reminder, empty the time.
- The same fields work through the REST API.
- The lead list has a **Reminder Time** column and can be filtered by it.

### Several leads at once

1. On the CRM Lead list, tick the leads.
2. Press **Set Reminder** - `setLeadReminder` on the toolbar or in the **More** menu.
3. Fill the time and the reason and press OK.

This is the standard [Bulk Edit](/platform/list-views/bulk-edit) dialog, built into the lead list.

## When the reminder is due

- The task sends one notification to the lead's current **Responsible Employee**. If the lead has none, it goes to the user who set the reminder. The notification opens the lead.
- On the [pipeline board](/modules/crm/sales-pipeline/crm-lead-board#Cards), the bell on the card turns red and the card shakes. This does not need the task.
- In the lead list, the time in the **Reminder Time** column turns red and the bell beside it turns red and shakes. Before the time, the bell is grey. Point at the bell to see the reason. This does not need the task. If you do not see the column, show it from the column menu. To get the same bell in another list, see [Screen Modifier](/platform/screen-modifier/screen-modifier-list-and-search).

## When a reminder ends

Opening the notification does not end the reminder.

| What happens | A reminder that is due | A reminder that is not due yet |
|---|---|---|
| A [contact attempt](/modules/crm/sales-pipeline/crm-lead-contact-attempts) is logged on the lead, or a new outgoing Call is saved for it | *Done* | Stays. An automatic reminder becomes *Done* if the attempt is counted |
| A user moves the lead to another stage | *Done* | Stays. Moving to a stage of type *Won* or *Lost* makes it *Cancelled* |
| A new time is set | *Done*, and a new reminder starts | *Rescheduled*, and a new reminder starts |
| The time is emptied | *Cancelled* | *Cancelled* |

When a reminder ends without a new time, the reminder fields on the lead are emptied.

## Return a future lead to a stage

Use this for customers who ask to be contacted later.

1. Open the [Lead Stage](/modules/crm/sales-pipeline/crm-lead-stages) that holds future leads.
2. In **Return To Stage When Reminder Is Due** - `returnToStage`, choose the stage the lead goes back to.
3. When you move a lead to the future stage, set its Reminder Time. Without one the lead is saved with a warning, and does not return by itself.

When the reminder is due, the task moves the lead and then sends the notification, which names the new stage.

- The move skips Allowed Next Stages, Movement Rules, Who Can Move Leads and the contact and reason requirements of the stage.
- The reminder reason is written as the change reason in the [stage history](/modules/crm/sales-pipeline/crm-lead-stages#Stage-history).
- The move does not end the reminder; it stays due until one of the actions above.
- If the move fails, the notification is still sent and the error appears in the result of the task.

## Remind of the next contact attempt

In [CRM Settings](/modules/crm/crm-configuration), in the **Contact** group, tick **Set A Reminder For The Next Attempt When There Is No Answer** - `remindOfNextContactAttempt`. It is off by default.

After an attempt with the result *No Answer*, the lead gets a reminder on its [Next Attempt Date](/modules/crm/sales-pipeline/crm-lead-contact-attempts#Log-an-attempt).

- It needs *Days Between Contact Attempts*; without that setting there is no next attempt date.
- It never replaces a reminder that is still on the lead.
- The time is the start of [Lead Working Hours](/modules/crm/sales-pipeline/crm-lead-assignment#Working-hours) on that day, or on the next working day. If no working hours are defined, it is 09:00.

## Reminders History

The **Reminders History** list on the lead's **Related Records** tab shows every reminder, latest time first: Reminder Time, Reminder Reason, Reminder Status (*Active*, *Done*, *Rescheduled* or *Cancelled*), Automatic Reminder, Reminder Sent On, Set By, Ended On and Ended By. It is read-only, and deleting the lead deletes it.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *The reminder time must be in the future* — «يجب أن يكون موعد التذكير في المستقبل» | A new time that has already passed | Choose a later time |
| *Enter the reminder time* — «أدخل موعد التذكير» | A reason was written without a time | Fill the time, or empty the reason |
| *The lead has no reminder time, so it will not return to stage {0} by itself* — «لا يوجد موعد تذكير للعميل المرتقب، لذلك لن يعود إلى المرحلة {0} تلقائيا» | A warning: the lead was saved in a stage that has Return To Stage | Set a Reminder Time |
| *A stage can not return to itself* — «لا يمكن أن تعود المرحلة إلى نفسها» | On the Lead Stage, Return To Stage is the stage itself | Choose another stage |
| *Reminder for lead {0}* — «تذكير بالعميل المرتقب {0}» | The notification. If the lead was moved, it continues with *The lead returned to stage {0}* — «عاد العميل المرتقب إلى المرحلة {0}», then the reason | Contact the customer and log the attempt |
