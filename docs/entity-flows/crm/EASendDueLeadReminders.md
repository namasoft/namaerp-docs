---
title: EASendDueLeadReminders
module: crm
entities: [EntityFlow]
---


<div class='entity-flows'>

# EASendDueLeadReminders

## Overview

Notifies the responsible employee of every CRM lead whose **Reminder Time** has come, and returns the lead to a stage when its current stage asks for it. See [Lead Reminders](/modules/crm/sales-pipeline/crm-lead-reminders).

## When This Action Runs

From a Task Schedule of type Action, for example every 5 minutes. It does not use the record it runs on, and two runs never overlap.

## How It Works

1. **Finds due leads** - Every saved lead whose Reminder Time is now or earlier and was not sent yet, oldest first
2. **Returns the lead to a stage** - If its stage has Return To Stage When Reminder Is Due, without checking the stage movement rules
3. **Sends the notification** - To the responsible employee, or to the user who set the reminder if the lead has none
4. **Fills Reminder Sent On** - So each reminder is sent once
5. **Works on each lead in its own transactions** - A lead that fails does not stop the others, and a lead that cannot return to its stage is still notified; errors appear in the result of the run

## Parameters

This action has no parameters.

## Database Tables Affected

- **CRMLead** - Updates Reminder Sent On and, when the lead returns, its stage fields
- **CRMLeadReminder** - Updates Reminder Sent On in the Reminders History
- **CRMLeadStageHistory** - Adds a line when the lead returns to a stage
- **UserNotification** - Adds the notification

**Module:** crm

**Full Class Name:** `com.namasoft.modules.crm.domain.entityactions.EASendDueLeadReminders`


</div>
