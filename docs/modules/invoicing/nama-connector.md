---
description: "Nama Connector: sending Egyptian e-invoices and e-receipts from a Nama server hosted outside Egypt, through a small Windows program on a PC in Egypt. Installing it, linking it to one or several servers, and what each error means."
entities: [ConfigEntry]
menu: Administration → Settings → System Settings
---
# Nama Connector: Egyptian e-Invoices From a Server Outside Egypt

Nama Connector is a small Windows program that runs on a PC in Egypt and carries the traffic between a Nama server hosted abroad and the Egyptian Tax Authority. Since December 2026 the authority's addresses `id.eta.gov.eg` and `api.invoicing.eta.gov.eg` do not answer connections that come from outside Egypt, so a server in Germany or France gets this error when it sends:

*Connect to `https://id.eta.gov.eg:443` failed: Connection timed out*

A server inside Egypt does not need Nama Connector. Leave the setting off there.

## How it works

```mermaid
flowchart LR
    N[Nama server abroad] <-->|open connection| C[PC in Egypt with Nama Connector]
    C --> E[Egyptian Tax Authority]
```

- The PC opens the connection to the Nama server and keeps it open. It needs no static IP address and no change on the office router.
- Everything Nama exchanges with the authority uses it: login, sending, status, cancelling, e-receipts and item codes, whether a user presses the button or a task sends automatically. No browser has to be open on the PC.
- The data stays encrypted between Nama and the authority. The PC cannot read the invoices or the authority password.
- The PC connects only to the authority's own addresses and refuses any other destination.
- Signing is separate: the e-seal still needs the [Nama eInvoice Signer](/modules/invoicing/egypt-einvoice-guide#Signing-e-invoices).

## Requirements

- **The Nama release** must include Nama Connector. To check, open `https://<server>/basic-services/connector/control` in a browser: status 401 means it is supported, 404 means the server must be updated first.
- **The PC** runs Windows, is in Egypt, does not use a VPN that exits abroad, and is switched on whenever documents are sent.
- **The network** lets the PC reach the Nama server address and the authority's addresses on port 443.
- **The proxy in front of Nama**, if there is one, passes WebSocket connections for `/basic-services`. In Apache that is `upgrade=websocket` on the `ProxyPass` line.

## Setting up the server

Do this on every Nama server that sends to the authority.

1. Open the **Taxes And e-Invoice** page of [Global Configuration](/platform/global-config/global-config-taxes) and find the group **Sending To The Tax Authority Through Nama Connector**. If the group is missing after an update, run **Regen UI**.
2. Press **Generate Connector Key**. It fills **Nama Connector Key** (`value.info.taxConnectorKey`) with a random key.
3. Tick **Send Egyptian e-Invoices Through Nama Connector** (`value.info.useTaxConnector`).
4. Save, then copy the key for the next part.

Each server has one key, used by all the companies on it. A new key replaces the old one: after saving it, enter it again on every PC connected to that server.

::: warning Tick it only when a PC is ready
While the setting is ticked, Nama never contacts the authority directly. If no PC is connected, nothing is sent.
:::

## Installing it on the PC

1. Download `https://namasoft.com/bin/nama-connector.exe` and run it.
2. Windows may warn that the publisher is unknown. Choose **More info**, then **Run anyway**.
3. Approve the administrator prompt. The program installs itself as the Windows service **Nama Connector**, which starts with Windows, and opens its page at `http://127.0.0.1:7996`.
4. Under **Add a server or change its key**, enter the server address, for example `https://erp.example.com`, and the key from Global Configuration. Press **Save**.
5. The server's card turns green and shows *Connected since*. In Nama, **Show Connector Status** lists the PC by its Windows name.

![The Nama Connector page with two servers](../../ar/modules/invoicing/images/nama-connector-page-en.png)

The page opens only on the PC itself. To open it later, go to `http://127.0.0.1:7996` in a browser on that PC.

### Several servers on one PC

One PC can serve several Nama servers at the same time. Add each server on the same page, with **its own key** from its own Global Configuration. The servers do not affect each other: if one is down or its key is wrong, the others keep working.

- **Change key** puts the server's address in the form, so that you only enter the new key.
- **Remove** disconnects that server and deletes its key from the PC.

### Several PCs for one server

Install Nama Connector on a second PC with the same server address and key, so that sending continues when the first PC is off. Nama uses the PC that connected last, and tries the others when that one cannot reach the authority.

### Updating and removing

- **Update:** run the new `nama-connector.exe`. The servers and their keys are kept.
- **Remove:** in a command prompt opened as administrator, run `"C:\Program Files\Nama Connector\nama-connector.exe" uninstall`.

## Reading the page

| On the page | Meaning |
|---|---|
| **Documents sent**, **Documents failed** | What this Nama server sent to the authority since the server last started, through any PC. |
| **Connections made** | Connections this PC opened to the authority for that server. One connection can carry several requests. |
| **Failed connections** | Times this PC could not reach the authority. |
| **Log** | The latest events, with the server each one belongs to. The full log is `C:\ProgramData\NamaConnector\connector.log`, which only administrators can open. |

## Messages you may see

In Nama:

| Message | Why | What to do |
|---|---|---|
| *The tax authority could not be reached through Nama Connector ({0}). Nothing was sent. Make sure that a computer in Egypt with Nama Connector is on and connected, then send again* — «تعذر الوصول إلى مصلحة الضرائب عن طريق Nama Connector ({0}). لم يتم إرسال أي شيء. تأكد أن جهازا داخل مصر عليه Nama Connector يعمل ومتصل، ثم أعد الإرسال» | {0} is the reason. *No Nama Connector is connected* means that no PC is connected. A reason that starts with a PC name means that this PC could not reach the authority. | Open the connector's page on the PC. If the server's card is not green, use the next table. If it is green, check the PC's internet connection. Then send again. |
| *No computer with Nama Connector is connected to this server* — «لا يوجد جهاز عليه Nama Connector متصل بهذا الخادم» | **Show Connector Status** found no connected PC. | The same. |

On the connector's page, after **Not connected** (these reasons are always in English):

| Message | Why | What to do |
|---|---|---|
| *the server refused the key* | The key is not the one saved on that server. | Copy **Nama Connector Key** from that server's Global Configuration, then press **Change key**. |
| *this Nama server does not support the connector, update Nama first* | The server runs a release without Nama Connector, or the address is not a Nama server. | Check the address, then update Nama. |
| *the server could not be reached* | The address is wrong, the server is down, or the network blocks it. The text in brackets gives the reason; *no such host* means that the address is misspelled. | Open the same address in a browser on that PC. |
| *the connection to the server was lost*, *the server stopped answering* | The network dropped or Nama restarted. | Nothing. The connector retries by itself, at most about 90 seconds apart. |
