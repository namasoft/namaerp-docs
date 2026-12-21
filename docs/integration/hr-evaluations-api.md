---
description: "The HR Employee Evaluations API: a read-only REST endpoint that returns an employee, the direct supervisor and the latest committed Employee Evaluation of an HR year, and the security profile line it needs."
---
# HR Employee Evaluations API

The HR Employee Evaluations API returns, in one JSON object, an employee, the employee's direct supervisor and the latest committed [Employee Evaluation](/modules/hr/performance/employee-evaluation) of an HR year, with its goals and competencies. It is read-only and is meant for an external system, such as a performance or talent platform.

## Giving a User Access

The API answers only API keys whose user is allowed to use `HREvaluationsAPI`:

1. Create an API key for the user the external system will call with. See [How to Generate an API Key](/integration/nama-erp-api#How-to-Generate-an-API-Key).
2. Allow that user's security profile in one of two ways:
   - On the **System Tables Access** page of the [security profile](/platform/security/security-profiles#System-Tables-Access-Page), add a line with **Table Name** `HREvaluationsAPI` and **Allow - Disallow** *Allow*.
   - Or use a security profile with [Full Authority](/platform/security/security-profiles#Full-Authority).

How the **System Tables Access** lines are read for this name:

| Lines on the profile | Result |
|---|---|
| No line named `HREvaluationsAPI` | Refused with 403. |
| An *Allow* line named `HREvaluationsAPI` (case ignored) | Allowed. |
| An *Allow* line and a *Prevent* line, both named `HREvaluationsAPI` | Refused: *Prevent* wins. |
| Only a pattern line such as `*` or `HR*` | Refused. A pattern opens tables only, never this API, so a profile that already opened every table does not gain it. |

**Full Authority**, the user whose login id is `admin` and any user [treated as admin](/platform/security/users-and-login#Treat-As-Admin) are always allowed, whatever the grid holds.

## Request

```
GET https://<your-server>/erp/hr-api/employee-evaluation?employeeCode=E001&year=2026
X-API-Key: <your-api-key>
```

| Parameter | Required | Meaning |
|---|---|---|
| `employeeCode` | Yes | Code of the employee. |
| `year` | No | Code of the **HR Year**. When it is not sent, the HR year that covers today for that employee is used. |

Only `GET` is accepted.

```bash
curl -H "X-API-Key: <your-api-key>" \
  "https://<your-server>/erp/hr-api/employee-evaluation?employeeCode=E001&year=2026"
```

## Response

```json
{
  "employeeId": "E001",
  "employeeName": "أحمد علي",
  "directManager": {
    "managerId": "E010",
    "managerName": "سارة حسن",
    "managerEmail": "sara@example.com"
  },
  "annualEvaluation": {
    "year": "2026",
    "finalScore": 87.5,
    "goals": [
      { "goalId": "زيادة المبيعات", "title": "زيادة المبيعات", "target": 30, "actual": 27 }
    ],
    "competencies": [
      { "competencyId": "C01", "name": "العمل الجماعي", "achievedScore": 8 }
    ]
  }
}
```

| Field | Source |
|---|---|
| `employeeId`, `employeeName` | Code and name of the employee. |
| `directManager` | The employee's **Direct Supervisor**: code, name, and the email of the supervisor's contact information. `null` when the employee has no direct supervisor. |
| `annualEvaluation` | The latest committed **Employee Evaluation** of that employee in that HR year, by **Value Date**. Drafts and evaluations that are not committed are ignored. `null` when there is none, or when no HR year covers today and `year` was not sent. |
| `annualEvaluation.year` | The calendar year of the evaluation's `date1` field; `null` when `date1` is empty. |
| `annualEvaluation.finalScore` | The evaluation's `n3` field. |
| `goals` | One entry per line of the evaluation's details grid whose `description1` is filled: `goalId` and `title` are both that `description1` text, `target` is the line's `n2`, `actual` is its `n3`. |
| `competencies` | One entry per line of the **Recommendations** grid whose `ref1` is filled: `competencyId` is the code of the record in `ref1`, `name` is its name, `achievedScore` is the line's `n3`. |

A name is the Arabic name of the record, or its English name when the Arabic one is empty.

## OpenAPI Specification

The API browser lists this API under **Special Purpose APIs** (`/erp/browseapi/browsespecialpurposesapi.html`) as **HR Employee Evaluations**; open it there to read the reference and send test calls. The specification file itself is at:

```
https://<your-server>/erp/browseapi/openapi/hr-evaluations-open-api-template.json
```

## Messages you may see

An error answer is a JSON object `{"code": "...", "message": "..."}` with the HTTP status below. The message is always in English.

| Message | Why | What to do |
|---|---|---|
| *employeeCode is required* | 400 `bad-request`: the `employeeCode` parameter is missing or empty. | Send the employee code. |
| *Send a valid API key in the X-API-Key header* | 401 `unauthorized`: the request has no `X-API-Key` header. An invalid or blocked key also answers 401 `unauthorized`, with the reason in the message. | Send a valid API key. |
| *You are not allowed to use {0}. Add an Allow line named {0} to System Tables Access in your security profile, or give the profile Full Authority* | 403 `forbidden`: the key's user is not allowed to use `HREvaluationsAPI`. | Add the line described in [Giving a User Access](#Giving-a-User-Access). |
| *Employee {0} was not found* | 404 `not-found`: no employee has this code. | Check the code. |
| *HR year {0} was not found* | 404 `not-found`: no HR year has the code sent in `year`. | Check the code, or leave `year` out to use the current HR year. |
| *Use GET* | 405 `method-not-allowed`: the call used another method. | Call with `GET`. |
