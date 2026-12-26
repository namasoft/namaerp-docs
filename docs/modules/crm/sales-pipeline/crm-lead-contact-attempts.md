---
description: "Contact attempts on a CRM lead: log each call or WhatsApp message with its result, count attempts by day and hour, and require a response or a minimum number of attempts before a stage."
entities: [CRMLeadContactAttempt, CRMLead]
menu: Customer Relationship Management → Support → CRM Lead
---
# Contact Attempts

A **contact attempt** is one try to reach the customer of a [CRM Lead](/modules/crm/sales-pipeline/crm-leads): a call, a WhatsApp message, an email or another way, with its result. The lead keeps the history, counts the attempts, and [lead stages](/modules/crm/sales-pipeline/crm-lead-stages) can require a response or a minimum number of attempts.

::: info Required licence
The lead screen is unlocked by the licence code `crm`.
:::

## Log an attempt

In the **Contact** group of the lead, fill these fields and save:

| Field | What it does |
|---|---|
| Contact Channel - `contactChannel` | Call, WhatsApp, Email or Other |
| Contact Result - `contactResult` | Responded or No Answer |
| Contact Remarks - `contactRemarks` | Optional |

The save adds the attempt to the history with the current time and user, and empties the three fields. Channel and result must be filled together. The same happens when the fields are sent through the REST API.

The rest of the group is read-only and recalculated on every save:

| Field | Meaning |
|---|---|
| Counted Attempts - `contactAttemptsCount` | How many attempts count |
| Last Contact Attempt - `lastContactAttemptOn` | The time of the latest attempt, counted or not |
| Next Attempt Date - `nextContactAttemptDate` | The last counted attempt plus *Days Between Contact Attempts*. Empty when that setting is empty, the customer responded, or the lead is not [open](/modules/crm/sales-pipeline/crm-lead-assignment#What-counts-as-an-open-lead). Filter the lead list by it, or [set a reminder automatically](/modules/crm/sales-pipeline/crm-lead-reminders#Remind-of-the-next-contact-attempt) |
| Customer Responded - `customerResponded` | At least one attempt has the result Responded |

### Several leads at once

1. On the CRM Lead list, tick the leads.
2. Press **Log Contact Attempt** - `logContactAttempt` on the toolbar or in the **More** menu.
3. Fill the three fields and press OK.

This is the standard [Bulk Edit](/platform/list-views/bulk-edit) dialog, built into the lead list.

## Call documents

A saved [Call](/modules/crm/activities/crm-calls) is added to the history when its **Call Direction** is *Outgoing* and its **Related To** is the lead. Its result is *Responded* if **Answered** is ticked, otherwise *No Answer*. Its time is the document's value date with the **Call Time**, or with the creation time if Call Time is empty.

- Incoming calls, and calls with no direction, are not added.
- Changing or deleting the call corrects the lead.
- Calls saved before this feature was added are included only when they are saved again.

## Which attempts count

Set the timing in [CRM Settings](/modules/crm/crm-configuration), in the **Contact** group:

| Setting | An attempt with no answer is not counted when |
|---|---|
| Days Between Contact Attempts - `daysBetweenContactAttempts` | a counted attempt was made fewer than this number of calendar days away. With 1, only one attempt a day counts |
| Do Not Count Attempts At The Same Hour - `contactAttemptsAtDifferentHours` | a counted attempt, on any day, was made in the same clock hour. 10:05 and 10:55 are the same hour; 10:55 and 11:05 are not |

- An attempt that does not count is still saved, with the reason in **Not Counted Because**, and the user sees a message.
- An attempt with the result Responded always counts.
- With both settings empty, every attempt counts.
- Changing the settings, or deleting a call, does not re-decide the attempts already saved.

## Require contact before a stage

Two fields on the [Lead Stage](/modules/crm/sales-pipeline/crm-lead-stages) are checked when an existing lead moves to that stage:

| Field | The lead can enter the stage when |
|---|---|
| Requires Customer Response - `customerResponseRequired` | the customer responded |
| Minimum Contact Attempts - `minContactAttempts` | it has at least this many counted attempts, or the customer responded |

An attempt typed in the same save is included. A new lead created directly in the stage is not checked, so old leads can be imported into any stage.

### Example: three attempts before a lead is lost

1. In CRM Settings, set *Days Between Contact Attempts* to 1 and tick *Do Not Count Attempts At The Same Hour*.
2. On the qualification stage, tick *Requires Customer Response*.
3. On the lost stage, set *Minimum Contact Attempts* to 3.

A lead with no answer now needs three attempts on three different days, at three different hours, before it can be lost.

## Contact Attempts history

The **Contact Attempts** list on the lead's **Related Records** tab shows every attempt, newest first: Attempted On, Contact Channel, Contact Result, Counted, Not Counted Because, Contact Remarks, Logged By and Call Document. It is read-only, and deleting the lead deletes it.

Logging an attempt on the lead, counted or not, also stops the [time limit for action](/modules/crm/sales-pipeline/crm-lead-assignment#Automatic-transfer-after-a-time-limit).

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Enter both the contact channel and the contact result to log a contact attempt* — «أدخل وسيلة التواصل ونتيجة التواصل معا لتسجيل محاولة التواصل» | Only some of the contact fields are filled | Fill the channel and the result, or empty all three fields |
| *The contact attempt was saved but not counted, because there must be at least {0} days between attempts* — «حُفظت محاولة التواصل ولم تُحتسب، لأن الحد الأدنى بين المحاولات هو {0} يوم» | It is too close to a counted attempt | Nothing to fix. Try again on the Next Attempt Date |
| *The contact attempt was saved but not counted, because a previous attempt was made at the same hour* — «حُفظت محاولة التواصل ولم تُحتسب، لأن محاولة سابقة كانت في نفس الساعة» | A counted attempt was made in the same clock hour | Nothing to fix. Try again at another hour |
| *The customer must respond before the lead moves to stage {0}* — «يجب أن يرد العميل قبل نقل العميل المرتقب إلى المرحلة {0}» | The stage has Requires Customer Response | Log an attempt with the result Responded |
| *Stage {0} needs {1} counted contact attempts or a customer response, and the lead has {2} attempts* — «المرحلة {0} تتطلب {1} محاولات تواصل محسوبة أو رد العميل، وعدد المحاولات الحالي {2}» | The stage has Minimum Contact Attempts | Log the missing attempts |
