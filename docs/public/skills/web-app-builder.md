---
name: web-app-builder
description: >
  Build, change or fix a Nama ERP Web App (or an HTML widget of a dashboard): pages in HTML, CSS and JavaScript that run
  inside Nama with window.nama, plus server endpoints in SQL and Groovy that use the nama server API. Use this skill
  whenever the user asks for a custom page, screen, portal, mobile page, kiosk, "تطبيق ويب", "صفحة مخصصة" or a front-end
  that reads or saves Nama data, or for a Groovy endpoint of a Web App.
---

# Web App Builder

Build Nama Web Apps the way Nama expects: plain files, `window.nama` in the page, SQL for reading many records, Groovy with
`nama` for writing. Copy the closest published example and change it; do not start from an empty folder.

**Web Apps need a server on release 202612202115 or later.** Check first with `<prefix>GetAppVersion`: its build stamp (yyyyMMddHHmm) must be 202612202115 or later. An older server has no
Web Apps, so say so instead of building one.

---

## Step 1 — Read These First

| What | Where (raw Markdown on docs.namasoft.com; in a local copy under `docs/`) |
|---|---|
| The page side: rules, `window.nama`, endpoints, deploying, security | `integration/custom-front-ends-web-apps.md` |
| The typed signatures of `window.nama` | `apps/_sdk/nama.d.ts` on the customer's own Nama server |
| The server side: `nama` in Groovy | `integration/nama-server-api-for-groovy.md` |
| Six complete apps to copy | `integration/web-app-examples.md`; the files under `/webapp-examples/<app>/` |
| The fields of an entity | dm.namasoft.com, or the MCP tool `<prefix>DescribeFields` |

Do not guess an API that these pages do not show. Nama's internal classes are not part of the contract.

---

## Step 2 — Pick the Example and the Tools

| The app has to | Use |
|---|---|
| Show figures or a list from many records | A SQL endpoint, `server/<name>.sql` |
| Show one record, or a short list | `nama.records` |
| Let the user fill a document as the screen does (prices, offers, taxes, field logic) | `nama.editor` |
| Save what the user must not control (their employee, the price, several records together) | A Groovy endpoint with `nama` |
| Show a price as the user types | `nama.lookups.itemPrices` |
| Call an outside service with a key | A Groovy endpoint; the key in a Java option of the server (`System.getProperty`) |
| Send an email or a notification | `nama.email` / `nama.notify` in a Groovy endpoint |

Closest example: sales board (SQL reports), my leave requests (employee self-service with approvals), phone order
(two records in one call, server prices), delivery confirmation (change a record, signature attachment, notification),
counter sale (`nama.editor` + print), invoice export (CSV, email, outside service).

---

## Step 3 — Write the Page

- Folder: `index.html`, `css/app.css`, `js/app.js`, `server/`. No framework and no build step unless the user asks.
- Every text in `TEXTS = {en: {...}, ar: {...}}` at the top of `app.js`. Take the language from `nama.baseLang` and set
  `document.documentElement.lang` and `dir` from `nama.lang` / `nama.dir`. Check both directions.
- Colours from Nama's CSS variables (`nama.theme.vars`), so dark mode works.
- Never read `window.top`, `window.parent` or Nama's own HTML. Navigation and dialogs: `nama.openRecord`, `nama.ui`.
- Show references with `name1`/`name2` by language, falling back to `code`.
- A call that may answer **409** (a save that asks a question): ask with `nama.ui.confirm` and call again with
  `confirmed: true`.

---

## Step 4 — Write the Endpoints

**SQL (`server/<name>.sql`)**
- One `SELECT`. Parameters as `{name}`; optional filters as `{x=,col,name}` / `{xIN,col,name}`.
- The user is `{loginEmployeeId}`, `{loginUserId}`; filter documents by
  `({branchNotUsedInSecurity} = 1 or {xIN,t.branch_id,accessibleBranchIds})` and the same for `legalEntity`, and by `commitedBefore = 1`.
  An SQL endpoint reads the tables as they are: it applies no security of its own.
- Alias every expression. `FOR JSON` writes binary ids as base64: send ids as `convert(varchar(32), x.id, 2)`.

**Groovy (`server/<name>.groovy`)**
- `class X implements WebAppEndpoint { Object handle(WebAppRequest req) { ... } }`. No imports for `WebAppEndpoint`,
  `WebAppRequest` or `nama`.
- `nama` is **not bound by the user's security**: the endpoint decides who may do what. Take the employee from
  `nama.employee`, never from the body; price with `nama.price`, never from the body.
- `nama.find` to read; `nama.edit` only when you will save (an opened record that is not saved fails the call;
  a record with a draft or a version returned from approval is refused unless you pass `[allowDraft: true]`);
  `nama.set` to set fields; `record.details << nama.newLine(record, 'details', [...])` (a new line is not added by itself,
  and gets nothing from its item: set its unit `quantity.quantity.primeQty.uom` and price).
- `nama.save` runs validations and approvals and answers `waitingForApproval`; pass `[confirmed: body.confirmed == true]`
  to answer a question.
- A file: the page sends what `nama.files.upload` returned, and `nama.set(record, 'attachment', body.photo)` takes it as is.
- One call = one transaction. Refuse with `nama.fail('text', 400|403|404)` (409 means Nama asks a question); never `try` past a refused save.
- SQL inside Groovy: `nama.sql.rows('... {name} ...', [name: value])` in **single quotes**; a GString query is refused.
- JSON: Jackson `ObjectMapper` (`groovy.json` is not installed).
- Return a Map built for the page, or `nama.toMap(record, ['code', 'customer', 'money.netValue'])`.

---

## Step 5 — Deploy and Test

- Read `warnings` in the answer of every upload: fix each one, or tell the user why it is right as it is. With no Allow line
  every user can open the app: ask the user who may open it.
- Nama keeps no versions of a Web App: a push replaces the files for good. The app's repository (git on GitHub, or the
  version control the user prefers) is its only history:
  - New app: create its folder in a repository; if the user has none, recommend one and offer `git init`.
  - App that exists only on the server: `<prefix>DownloadWebAppZip` first, unzip into a repository, commit as is, then change.
  - Every change: edit in the repository, commit, then push.
- Push with the MCP tools (`<prefix>ListWebAppFiles`, then `<prefix>PutWebAppFiles` with `expectedSha256`) or the REST
  operations in `integration/custom-front-ends-web-apps.md` → Deploying. The first push passes `createIfMissing: true`.
- Give access in the Web App's access control grid, and add a menu entry of type **Web App**.
- Test every endpoint with the real user, in Arabic and English, including a refused case. Change the example's codes
  (books, terms, groups) to the customer's before testing.

---

## Reminders

- Never put a key, a password or a customer's real data in a file of the app.
- The repository is the app's only history. Do not change files on the server without the same change in the repository.
- Never build `criteria` or SQL text from values that came from the page.
- A price, an employee or a total sent by the page can be changed by its user: recompute on the server.
- After `nama.delete`, do not use the record again in the same call.
