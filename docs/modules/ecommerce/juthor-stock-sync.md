---
entities: [MAGMagentoSite]
menu: e-Commerce Integration → Master Files → Magento Site
description: "How to set up a Juthor site on the Magento Site screen so Nama ERP sends each warehouse's stock to Juthor's stock.changed webhook whenever it changes, what each call contains, and how failed calls are retried."
---
# Juthor Stock Synchronisation

A **Juthor** site sends Juthor the stock of every changed item in each linked warehouse, as a `stock.changed` webhook call, whenever that stock changes in Nama.

The connection works in one direction only. Nama sends stock quantities; it does not read orders, prices or products from Juthor. Juthor reads full stock lists through the [System Tables API](/integration/nama-erp-api.md#System-Tables-API) (`ItemDimensionsQty`) when it needs a complete resync.

Juthor is set up on the **Magento Site** screen, which keeps that name for every platform. The screen needs the `magento` licence. Quantities are calculated exactly as for every other platform; the shared settings are in the [e-commerce integration guide](/modules/ecommerce/ecommerce-integration-guide.md#Sending-stock-quantities).

## Setting up the Juthor site

1. Create a new **Magento Site** and set **Site Type** to **Juthor**.
2. **URL**: the webhook address Juthor gives you. It must start with `https://`.
3. **Password (Consumer Secret)**: the access token Juthor gives you. Nama sends it as `Authorization: Bearer <token>` on every call.
4. **Legal Entity**: the legal entity whose stock this site sends. Its code is sent as `legal_entity`.
5. **Link Ecommerce Warehouses By Nama**: one row per Nama **Warehouse**, with Juthor's warehouse code in **Ecommerce Warehouse Id**. Only these warehouses are sent.
6. **Link Items To This Site** is ticked on a new site, and while it is ticked only items on one of the site's linkers are sent. Untick it to send every item that the next step covers.
7. **Qty Update Configuration**: rows that cover the items and warehouses to send, as for any other platform.
8. To send size, colour or revision, tick **Consider Size On Update**, **Consider Color On Update** or **Consider Revision Id On Update**. Each ticked option splits the item's stock by that dimension and fills the matching field of the call; an unticked one sends `null` and the item's total over that dimension.
9. Save, then press **Update All Qtys** to send the current stock of every item once.

The site cannot be saved without **URL**, **Password (Consumer Secret)**, **Legal Entity** and at least one row in **Link Ecommerce Warehouses By Nama**.

::: tip Sending must be switched on for the server
Nama sends nothing to any platform unless the server's `nama.properties` file contains `send-ecommerce-data=true`. See [Server settings](/modules/ecommerce/ecommerce-integration-guide.md#Server-settings).
:::

## What Juthor receives

For each changed item, Nama sends **one POST per warehouse row** in **Link Ecommerce Warehouses By Nama**, in the format Juthor specified:

```json
{
  "event_id": "5f0c2d8e-1b7a-4c33-9f7e-2a61d0c4b9a1",
  "event_type": "stock.changed",
  "occurred_at": "2027-01-05T14:05:12.000",
  "legal_entity": "01",
  "data": {
    "item_code": "APP0002",
    "revision": null,
    "size": "XL",
    "color": "RED",
    "warehouse_code": "J-01",
    "on_hand_qty": 14,
    "available_qty": 14,
    "uom": "EA"
  }
}
```

| Field | Value |
|---|---|
| `event_id` | A new random id for every call, retries included |
| `event_type` | Always `stock.changed` |
| `occurred_at` | The server's local time when the quantity was calculated |
| `legal_entity` | The site's **Legal Entity** code |
| `item_code` | The item code (not the linker SKU) |
| `revision`, `size`, `color` | The changed stock's revision, size and colour codes, each only when its **Consider … On Update** option is ticked; otherwise `null` |
| `warehouse_code` | The warehouse's **Ecommerce Warehouse Id** |
| `on_hand_qty`, `available_qty` | The same number in both: the warehouse's stock on the site's **Magento Sent Quantity** basis (**Net With Reservation** by default) |
| `uom` | The unit of the item's linker row, or the item's base unit |

- **The quantity is absolute.** It replaces Juthor's figure; it is not a change to add. Receiving the same call twice changes nothing.
- **The minimum-quantity rule and rounding do not apply.** They act on the single total that other platforms receive, not on per-warehouse figures.
- **Many stock changes, one call.** Changes to the same item that pile up before the request is processed are sent once, with the latest figures.
- **Revision follows the configuration row.** With **Consider Revision Id On Update** ticked, the quantity counts the revision written on the matching **Qty Update Configuration** row; a row with no revision counts all revisions. Add one row per revision when each revision must be sent separately.

## When a call fails

Any answer other than HTTP 2xx, a timeout or a connection error fails the item's quantity request. The message names the item and warehouse and repeats Juthor's status and the start of its answer. Retries and the **Blocked** status work as for every platform; see [Resending quantities](/modules/ecommerce/ecommerce-integration-guide.md#Resending-quantities). Retries follow each other without a pause, so a Juthor outage of a few seconds can block a request; it is sent again the next time that item's stock changes, or when you press **Retry Selected Lines** in **Items Quantities Change Requests** on the site's **Statistics** tab. After a longer outage, press **Update All Qtys**.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *The Juthor URL must start with https://* — «يجب أن يبدأ رابط Juthor بـ https://» | **URL** is not an `https://` address. | Use the `https://` address Juthor gave you. |
| *Juthor rejected the quantity of item {0} in warehouse {1}: HTTP {2} {3}* — «رفض Juthor كمية الصنف {0} في المخزن {1}: HTTP {2} {3}» | Juthor answered with an error. 401 or 403 usually means a wrong token; 404 a wrong URL. | Fix the token or URL, then retry the request. Other codes: ask Juthor, quoting the answer. |
| *Could not send the quantity of item {0} in warehouse {1} to Juthor: {2}* — «تعذر إرسال كمية الصنف {0} في المخزن {1} إلى Juthor: {2}» | Nama could not reach Juthor (address, DNS, firewall, timeout after 30 seconds). | Check that the server can reach the URL, then retry. |
| *Could not find matched configuration lines for request with item {0}* | The item's stock changed but no **Qty Update Configuration** row covers it. | Add or widen a row, or ignore it if the item is not meant for Juthor. |
