---
title: EATransferOverdueLeads
module: crm
entities: [EntityFlow]
---


<div class='entity-flows'>

# EATransferOverdueLeads

## Overview

Transfers every open CRM lead whose **Action Due** time has passed to the next employee of its [assignment rule](/modules/crm/sales-pipeline/crm-lead-assignment#Automatic-transfer-after-a-time-limit).

## When This Action Runs

From a Task Schedule of type Action, for example every 15 minutes. It does not use the record it runs on, and two runs never overlap.

## How It Works

1. **Finds overdue leads** - Every saved lead whose Action Due is now or earlier, oldest first
2. **Skips leads that are not open or have no owner**
3. **Stops the limit when the rule is gone** - If the lead's assignment rule is empty or inactive, Action Due is emptied and the owner stays
4. **Chooses the next owner** - By the rule's method, skipping everyone who has already owned the lead
5. **Leaves the lead without an owner** - When nobody is left or Maximum Automatic Transfers was reached
6. **Saves each lead in its own transaction** - A lead that fails does not stop the others; its error appears in the result of the run

## Parameters

This action has no parameters.

## Database Tables Affected

- **CRMLead** - Updates the responsible employee, Assigned On, Action Due and Automatic Transfers
- **CRMAssigningToSysEntry** - Adds a line to the Assigning History

**Module:** crm

**Full Class Name:** `com.namasoft.modules.crm.domain.entityactions.EATransferOverdueLeads`


</div>
