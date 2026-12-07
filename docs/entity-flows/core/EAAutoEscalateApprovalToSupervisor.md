---
title: EAAutoEscalateApprovalToSupervisor
module: core
entities: [EntityFlow]
---

<div class='entity-flows'>

# EAAutoEscalateApprovalToSupervisor

## Overview

Automatically escalates overdue approval cases to the **Supervisor** (`Employee.supervisor`, المدير الأعلى) of each waiting approver when the timeout period is exceeded. It records the same step as the manual **Escalate To Supervisor** decision. It does not read **Direct Supervisor** (`Employee.directSupervisor`, المشرف المباشر).

## When This Action Runs

- **Trigger:** Scheduled task execution
- **Target:** Approval cases exceeding auto-escalation timeout
- **Purpose:** Escalate to supervisor based on organizational hierarchy
- **Timing:** Runs on system schedule to check for overdue approvals

## How It Works

1. **Finds overdue approvals** where `nearestAutoEscalateDate` has passed and state is "InProgress"
2. **Validates escalation candidates** haven't already been escalated
3. **Checks timeout configuration** in approval definition
4. **Escalates to the Supervisor** field on the waiting candidate's employee record, as an **Escalate To Supervisor** step with the comment "Auto escalate"

## Database Tables Affected

### ApprovalCase
- **nearestAutoEscalateDate** - When escalation should occur
- **state** - Must be "InProgress" for escalation

### ApprovalDefinition
- **autoEscalateAfter** - Time period before escalation (value + unit)

### ApprovalCaseStepCandidate
- **escalated** - Whether candidate has been escalated
- **requestedOn** - When approval was initially requested
- **candidate_id** - Employee who should approve

## Key Differences from Fallback Escalation

- **Target:** The waiting approver's **Supervisor** (`Employee.supervisor`), not **Direct Supervisor**. No flow escalates to Direct Supervisor automatically.
- **Configuration:** No fallback employee is needed on the approval definition

## Configuration Requirements

### Approval Definition Setup
- **Automatic Escalate To After Period** (`autoEscalateAfter`): Must specify time period (value + unit). It is counted for each waiting candidate from the time the approval was requested from that candidate
- **Examples:** "2 Days", "1 Week", "4 Hours"

### Employee Supervisor
- Fill **Supervisor** (المدير الأعلى) on the employee record of every approver who should be escalated. Filling only **Direct Supervisor** is not enough.
- An approver whose **Supervisor** is empty is not escalated: the step fails with "Employee {0} does not have a supervisor", the case stays with that approver, and the next run tries again.

## SQL Query Example

```sql
SELECT ac.id, ac.nearestAutoEscalateDate, ac.state, 
       ad.autoEscalateAfterValue, ad.autoEscalateAfterUom
FROM ApprovalCase ac
INNER JOIN ApprovalDefinition ad ON ac.approvalDefinition_id = ad.id
WHERE ac.nearestAutoEscalateDate <= GETDATE()
    AND ac.state = 'InProgress'
    AND ad.autoEscalateAfterValue > 0;
```

## Related Actions

- **EAAutoEscalateApprovalToFallBackEmployee** - Escalates to specific fallback employee instead of supervisor

**Module:** core

**Full Class Name:** `com.namasoft.infor.domainbase.util.actions.EAAutoEscalateApprovalToSupervisor`

</div>

