---
description: "Monitor Tasks and the System Task Monitor page: the live list of what the server is running now (saves, reports, scheduled tasks, bulk actions, imports), what each column and the progress count mean, and how to find and kill a stuck task."
---
# System Task Monitor

The task monitor lists every task the server is running at this moment: saves, reports and dashboards,
scheduled tasks, background processors, entity flow runs, bulk actions, imports and exports. It keeps no
history: a task leaves the list when it ends.

## Opening it

Only the `admin` user and users with **Allow Access to Admin Restricted Functionality (utils.html, kill
tasks, logout users and so on)** (`treatAsAdmin`, see [Treat As Admin](/platform/security/users-and-login#Treat-As-Admin))
can open it. There are two views of the same list, both in English only:

| View | How to open | Refreshes every |
|---|---|---|
| **Monitor Tasks** | Type `Monitor Tasks` (or `utils`) in the search bar at the top of the screen, or **Utilities → Monitoring → Monitor Current Tasks** | 1 second |
| **System Task Monitor** | **Monitoring → Monitor Current Tasks** on `utils.html`, or <NamaURL url="utils?monitortasks=true"/> | 3 seconds |

Any other user gets *You are not admin* on the System Task Monitor link and an empty table on Monitor Tasks.

![Monitor Tasks: start time, user, task, progress, time and the Kill button](../../ar/admin/images/troubleshooting/monitor-current-tasks-en.png)

## Columns

| Monitor Tasks | System Task Monitor | Meaning |
|---|---|---|
| (none) | **Type** | `server`: runs in the services application (saves, reads, reports, dashboards, scheduled tasks, background processors, entity flows). `gui`: runs in the web application (bulk actions started from a list, imports, exports). |
| **Start Time** | **Start Time** | When the task started. Both views open sorted by it, oldest first. |
| **User** | **User** | Code and name of the user who started it. The link opens the user record. |
| **Task** | **Task** | What runs: `Save and commit of <entity type>:<code>:<id>`, `Save Draft of …`, `Run Report <id>:<code>`, `Dashboard <id>:<code>`, `Running Scheduled Task …`, `Running processor …`, `Bulk Edit of <count>`. System Task Monitor appends the progress after ` - `. |
| **Progress** | (in **Task**) | Records done out of the total, for tasks that report it: `Record 3 of 25`, `Fetching record 3 of 25`, `Saving record 3 with code <code> of 25`. Empty for tasks that do not report progress. |
| **Time** | **Duration** | Seconds since the task started. |
| **From IP** | **IP Address** | Address of the client that started it. A scheduled task adds `Task Schedule: <code> - <id>`. |
| **Res. Name** | **Resource** | Database resource the task uses: `jdbc/nama` for the main database, another name when a report reads another database. Empty for `gui` tasks. |
| **Kill** | **Actions** | Ends the task (next section). |

The search box hides rows that do not contain the typed text. Click a header to sort; on System Task
Monitor each click cycles descending, ascending, off, and Shift+click adds a further sort column.
A `currentTasks` row under your own user is the monitor's own request: ignore it.

## Killing a task

| Task | What Kill does |
|---|---|
| `server` (has a **Res. Name**) | Marks the task for kill and ends its SQL Server session, so its open transaction is rolled back and the user sees an error. The kill is written to the [audit trail](/platform/governance/audit-trail) as **Run Util** with More Info `Kill task <task id> SPID <session id>`, linked to no record. A report that is already filling pages is only marked, and stops at its next page with *Report Task marked for kill*. |
| `gui` (empty **Res. Name**) | Marks the task for kill. It stops before its next record; records it already saved stay saved. A task that does not check between records runs to the end. |

Where to press it:

- **System Task Monitor**: **Kill** on any row, then confirm *Kill this task?*. The browser then shows an
  empty page; go back to the monitor.
- **Monitor Tasks**: **Kill** acts at once, without a confirmation, on rows that have a **Res. Name**.
  For a `gui` task use System Task Monitor, or the user who started it presses **Kill Task** on the task
  in their own progress list and confirms **Confirm Kill Task**.

## Finding and stopping a stuck task

1. Open either view (above).
2. Sort by **Time** / **Duration**, longest first, or search for the user's code.
3. Read **Task** to identify the work: entity type and code, report code, scheduled task. If **Progress**
   does not change between refreshes the task is stuck on one record; if it moves, it is only long.
4. For a report or dashboard, use **Kill Report** on [Running Reports](/platform/background-processing/report-monitoring#Ending-a-run-that-will-not-finish) instead.
5. Kill the row as described above. A `server` row leaves the list when the task ends; a `gui` row leaves
   after its next record.
6. Tell the user what was lost: a killed save is rolled back and must be saved again; a killed bulk action,
   import or entity flow run keeps the records it finished, so narrow the selection before running it again.
7. If no row explains the slowness, continue with [When the System Is Slow](/admin/troubleshooting/system-is-slow).

## Related screens

- [Report Monitoring](/platform/background-processing/report-monitoring): reports only, with the runs of
  the last two days and the report log.
- [Background Task Lists](/platform/background-processing/background-task-lists): feature queues stored in
  the database; their rows wait or failed, they are not running now.
- [Scheduled Tasks](/platform/automation-and-rules/scheduled-tasks): when timed jobs run; a running one shows
  here as `Running Scheduled Task …`.
- [Utility Runner](/admin/reprocessing/utility-runner): progress and **Cancel** for utility runs.

## Messages you may see

None of these has an Arabic text; they show in English on Arabic screens too.

| Message | Why | What to do |
|---|---|---|
| *You are not admin* | The user is neither `admin` nor has `treatAsAdmin`. | Sign in as an administrator. |
| *Task was marked for kill* | A `gui` bulk action (such as bulk edit) was killed. | Run it again on the records not yet done. |
| *Marked for kill* | An entity flow run over a query, or another looping action, was killed. | Run it again on the records not yet done. |
| *Import task killed at* followed by the time | An import was killed. | Import the remaining rows. |
| *Report Task marked for kill* | A report was killed while filling pages. | Run it again with narrower parameters. |
