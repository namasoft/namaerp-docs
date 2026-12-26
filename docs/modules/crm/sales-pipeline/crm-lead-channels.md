---
description: "Lead Channel: create CRM leads automatically from a website form, WhatsApp system or call center through a secret web address, match repeat enquiries by phone, log every message and retry the failed ones."
entities: [CRMLeadChannel, CRMIncomingLeadMessage, CRMConfiguration]
menu: Customer Relationship Management → Support → Lead Channel
---
# Lead Channels

A **Lead Channel** (قناة استقبال العملاء المرتقبين) gives one outside source, such as the website, a WhatsApp system or a call center, a web address in Nama. Each message the source sends there creates a [CRM Lead](/modules/crm/sales-pipeline/crm-leads), is added to the customer's open lead, or is only logged.

It works with any provider that can send JSON or a web form to an address. Nama stores the enquiry, not the chat. For Facebook lead forms, use [Facebook Lead Ads](/modules/crm/sales-pipeline/crm-facebook-lead-ads).

::: info Required licence
The screen is unlocked by the licence code `crm`.
:::

::: warning The fields are missing after an update
On a database that existed before this feature, regenerate the default screens of `CRMLead`, `CRMLeadChannel` and `ConfigEntry`.
:::

## Set up a channel

1. In [CRM Settings](/modules/crm/crm-configuration), fill **Default Phone Country Code** - `value.defaultPhoneCountryCode`, for example `+966`. See [Phone matching](#Phone-matching).
2. Create a master group for CRM Lead with automatic coding. New leads take their codes from it.
3. Open **Customer Relationship Management → Support → Lead Channel**, create one record per source, and save.
4. Give the provider the address: `<server address>/lead-channel/<Channel Secret Key>`.
5. Send a test message, and check it in the **Incoming Messages** tab.

| Field | What it does |
|---|---|
| Channel Type - `channelType` | Required. **Enquiry** (default) or **Call**. See [What happens to a message](#What-happens-to-a-message) |
| Inactive - `inactive` | The address stops accepting messages |
| Channel Secret Key - `channelKey` | The last part of the address. If empty, it is generated on save. Changing it stops the old address |
| Phone Key In The Message - `phoneKey` | Required. The name of the phone number in the message |
| Message ID Key - `messageIdKey` | The name of the provider's message id. When filled, a message that was already processed and is sent again is ignored |
| Log Ignored Messages - `logIgnoredMessages` | Keeps ignored messages in the log. Otherwise they are deleted |
| Group Of New Leads - `leadsGroup` | Required. The master group of the leads this channel creates |
| Lead Source, Platform, Campaign - `leadSource`, `platform`, `campaign` | Default values of the lead, used where the Fields Map gives none |
| Apply When Query - `applyWhenQuery` | The channel accepts only messages for which the query matches. Return 0 or 1 with `case when`: [a query that returns no rows counts as a match](/modules/crm/sales-pipeline/crm-lead-stages#Movement-rules) |
| Fields Map - `fieldsMap` | Which value of the message goes into which field of the lead |

New leads also take the dimensions of the channel.

::: warning The key is the only protection
Anyone who has the address can create leads. Use HTTPS, and never put the address in the code of a public web page: the website's server must send the message. If the key leaks, replace it.
:::

### Reading values from the message

In **Phone Key In The Message** and **Message ID Key**, write the name of the value. For a value inside another, separate the names with dots: `data.caller_number`.

In **Fields Map** and **Apply When Query**, write `$map.` before the name. The full syntax of the map is in [Generate Entity From Entity](/entity-flows/core/EAGenerateEntityFromEntityAction).

### Example: website form

The website sends:

```json
{"id": "W-1001", "name": "Khalid Omar", "phone": "0501234567", "budget": 90000, "note": "Asks about delivery"}
```

Set Channel Type to Enquiry, Phone Key In The Message to `phone`, Message ID Key to `id`, and Fields Map to:

```fieldmap
name1=$map.name
money.amount=$map.budget
description1=$map.note
```

### Example: call center

The call center sends a message for each event of a call:

```json
{"event": "call.missed", "data": {"id": "C-77", "direction": "inbound", "caller_number": "+966501234567"}}
```

Set Channel Type to Call, Phone Key In The Message to `data.caller_number`, and Message ID Key to `data.id`. Use Apply When Query to accept only incoming calls that ended or were missed:

```sql
select case when {$map.data.direction} = 'inbound' and {$map.event} in ('call.ended', 'call.missed') then 1 else 0 end
```

The names and values differ from one provider to another. Take them from the provider's documentation or from a logged message.

## What happens to a message

The lead and the customer are found by phone number. An open lead is one that is neither won nor lost, so a lead on hold is open.

| The phone number belongs to | Enquiry | Call |
|---|---|---|
| An open lead | Added to that lead | Added to that lead |
| A customer, or a won lead, with no open lead | New lead | Logged only |
| Lost leads only | New lead | New lead |
| Nobody | New lead | New lead |
| No valid number in the message | Failed | Logged only |

**New lead:** filled from the Fields Map, then from the channel's defaults. If the map fills no phone, the number goes into Mobile. If it fills no name, the number becomes the name. The [Lead Assignment Rules](/modules/crm/sales-pipeline/crm-lead-assignment) choose the owner, and the lead gets the default [stage](/modules/crm/sales-pipeline/crm-lead-stages).

**Added to an open lead:** only empty fields are filled, and an existing value is never replaced. A number of 0 counts as empty, and a grid that has lines counts as filled. The message appears in the lead's list. The lead is not changed if it was converted to a customer and CRM Settings do not allow editing it. A repeat enquiry does not count as an action by the salesperson, so it does not stop the [automatic transfer](/modules/crm/sales-pipeline/crm-lead-assignment#Automatic-transfer-after-a-time-limit).

## Phone matching

Numbers are compared as digits, without spaces, dashes, dots, slashes, brackets or `+`, with Mobile, Telephone 1 and Telephone 2 of the lead, and with the same fields of the customer. Arabic digits in the message are read as well.

With Default Phone Country Code set to `+966`, these are the same number: `0501234567`, `501234567`, `+966 50 123 4567`, `966501234567` and `00966501234567`.

If the setting is empty, a local number does not match the same number written with its country code, and one customer can get two leads. A number of fewer than 7 digits is not a valid phone number.

Lead Assignment uses the same matching to recognise [returning customers](/modules/crm/sales-pipeline/crm-lead-assignment#Returning-customers).

## Incoming messages and Retry

The **Incoming Messages** tab of the channel lists its messages, newest first, with the phone number, result, lead, customer, error and full text. The **Related Records** tab of a lead lists the messages of that lead.

| Processing Result | Meaning |
|---|---|
| Lead Created | A new lead was created |
| Added To Lead | The message was added to an open lead |
| Logged Only | No lead is needed. See the table above |
| Ignored | The Apply When Query did not match, or the message id was already processed. Kept only if Log Ignored Messages is ticked |
| Failed | The message was not processed. The reason is in Error Message |
| Not Processed Yet | Processing did not finish, for example because the server stopped |

To process messages again, correct the cause, select them, and press **Retry Selected Messages** in the toolbar or the More menu. You need permission to edit the Lead Channel. Messages that created a lead, were added to one or were logged only cannot be retried.

Deleting a lead keeps its messages in the channel. Deleting a channel deletes its messages.

## For the provider's developer

- **Request:** `POST` with a JSON object, or a form of type `application/x-www-form-urlencoded`. A JSON message can be up to 1 MB.
- **Answer:** `200` with JSON holding `status` and, if there is one, the code of the `lead`:

```json
{"status": "LeadCreated", "lead": "L00125"}
```

- `status` is `LeadCreated`, `AddedToLead`, `LoggedOnly`, `Ignored` or `Failed`. A failed message also answers `200`, because it is saved in Nama and can be retried there. Do not send it again.
- `404`: the key is wrong, or the channel is inactive. Nothing is logged.
- `413`: the message is larger than 1 MB. Nothing is logged.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *The secret key must be 16 to 100 characters: English letters, digits, dashes and underscores only* — «المفتاح السري يجب أن يكون من 16 إلى 100 حرف، من الحروف الإنجليزية والأرقام والشرطات فقط» | The typed key is too short or has other characters | Correct it, or clear it so that one is generated |
| *Channel {0} already uses this secret key* — «القناة {0} تستخدم هذا المفتاح السري بالفعل» | Two channels cannot share a key | Clear the key so that one is generated |
| *The message is not a valid JSON object* — «الرسالة ليست كائن JSON صحيحا» | The provider sent something else | Correct the format at the provider |
| *The message has no valid phone number in {0}* — «لا يوجد رقم هاتف صحيح في الرسالة في {0}» | An enquiry arrived without a phone number, or Phone Key In The Message is wrong. `{0}` is that key | Compare the key with the message text, correct it and retry |
| *Set the automatic coding of group {0}, because new leads take their codes from it* — «اضبط التكويد التلقائي للمجموعة {0} لأن العملاء المرتقبين الجدد يأخذون أكوادهم منها» | The Group Of New Leads has no automatic coding | Set it in the group and retry |
| *This message was already processed* — «تمت معالجة هذه الرسالة من قبل» | Retry was pressed on a message that needs no retry | Nothing |
| *The message was not found* — «الرسالة غير موجودة» | The message was deleted before the retry | Refresh the list |
