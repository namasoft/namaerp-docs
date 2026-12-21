---
entities: [MobileAppSalesPriceList]
---

# Sales, Inventory & Item Inquiry

Nama Mobile turns the phone into a mobile point of sale and inventory tool: the rep writes sales orders and invoices at the customer's site, the warehouse keeper pulls items by barcode, and stock transfers and counts are done from inside the warehouse directly. These screens appear under the **Sales** and **Warehouse Management** groups depending on the licensed modules.

## Sales documents

![Sales group](../../ar/modules/mobile/images/sales-inventory/sales-group.jpg)

The Sales group contains the usual document chain: **Sales Order**, **Sales Invoice**, **Quotation**, **Quotation Request**, **Sales Document** and **Sales Return** — in addition to the delivery screens (see the [Customer Service & Delivery](./mobile-crm-delivery.md) page).

The sales documents share the same screen layout, which makes moving between them easy:

![Sales order](../../ar/modules/mobile/images/sales-inventory/sales-order.jpg)

- Two tabs: **Main page** and **Payment lines** (to record the collection accompanying the document).
- Choosing the **customer** — with a **scan QR** icon for quick access, and an **add new customer** icon if they don't exist yet.
- **Warehouse**, **locator** and **item** — all supporting search and barcode/QR scanning to add items quickly.
- **Total price** and **delivery date**. On the Sales Invoice and Sales Order, the line price is fetched for the line's size and colour too, so a price set for a size or colour applies.
- Without a connection, the line price comes from the **Mobile Sales Price List** (`MobileAppSalesPriceList`, *Inventory → Mobile Apps - Supply Chain*), which the app downloads when it syncs. Each list has a **Priority** (`priority`, required) and lines of **Item** (`details.item`) with **Sales Price 1** … **Sales Price 10** (`details.salesPrice1` … `details.salesPrice10`). The app takes **Sales Price 1** from the item's line in the list with the lowest Priority number; an item on no list gets price 0. Online, the normal sales price lists apply.
- A **(+)** button to add a new item line, **attach file**, and **customer signature** and **rep signature**, then **Save**. After saving you can **print** the document to the configured printer.
- On the Sales Invoice and Sales Order, a [Mobile App Screen Modifier](/modules/mobile/mobile-screen-customisation) can add two more attachment boxes: **Attachment 2** (`attachment2`) and **Attachment 3** (`attachment3`).

![Sales invoice](../../ar/modules/mobile/images/sales-inventory/sales-invoice.jpg)

::: info The help button (?)
The green **(?)** button shown on the document screens opens contextual guidance that helps the user fill in the screen.
:::

### Customers

The **Customer** menu target lists the customers. Tapping one opens **Customer Details** («بيانات العميل»), by default with the mobile, telephone, address and sales man, and two buttons: **Call** («اتصال») dials the mobile, else the telephone; **Navigate** («الملاحة») opens the map route to the customer's saved location and needs a connection. A [Mobile App Screen Modifier](/modules/mobile/mobile-screen-customisation) for the Customer type sets the fields instead, from `mobile`, `telephone`, `email`, `address`, `salesMan`, `balance`, `creditLimit` and `allowCredit`, and its card lines set the list cards. The balance is calculated only when the modifier shows it, and only while the server is reachable; otherwise the screen shows *Server not reachable; balance and credit limit show when online* — «لا يوجد اتصال بالخادم، الرصيد والحد الائتماني يظهران عند الاتصال».

### Cars

The menu targets **SISalesOrder**, **SIReceipt**, **SIFinalDelivery** and **SIAllocation** open the [Car Sales Order](/modules/servicecenter/car-sales/car-sales-order), the [Car Receipt](/modules/servicecenter/car-purchasing/car-receipt), the [Car Final Delivery](/modules/servicecenter/car-sales/car-final-delivery) and the [Car Allocation](/modules/servicecenter/car-sales/car-allocation) in the app, with the car's details. Each Car Receipt line has **Attachment 3** to **Attachment 10** (`details.attachment3` … `details.attachment10`) for photos of the car.

## Item inquiry

The **Item Data** screen lets you query an item by scanning a barcode/QR or entering the code manually, choosing the warehouse and locator, then it displays the item data using **Tempo** templates.

![Item data](../../ar/modules/mobile/images/sales-inventory/item-data-inquiry.jpg)

**Available data in the template:**
- **`barcode`** - The scanned or manually entered code
- **`invItemCode`** - Color, size, and unit details ([details](https://dm.namasoft.com/#InvItemCode))
- **`item`** - Item data ([details](https://dm.namasoft.com/#InvItem))
- **`dimensions`** - Current entry dimensions

**Simple example:**
```tempo
Name1: {item.name1} {enter}
Name2: {item.name2} {enter}
Color: {invItemCode.color}{enter}
Size: {invItemCode.size}{enter}
Price: {itemprice(itemIdOrCode=item,colorCode=invItemCode.color,sizeCode=invItemCode.size,legalEntityCodeOrId="01",fieldToDisplay=unitPrice)}{enter}
Price Including Tax: {itemprice(itemIdOrCode=item,colorCode=invItemCode.color,sizeCode=invItemCode.size,legalEntityCodeOrId="01",fieldToDisplay=netValue)}{enter}
```
You can learn more about the `itemprice` pricing function from the Tempo usage guide:
[Sales Price Tempo Function](../../admin/tempo.md#Getting-the-Sales-Price-of-an-Item)

You can also write custom SQL queries to fetch additional data and display it in the template.

**Example query to calculate quantities per warehouse:**
```sql
select w.code, w.name1, net qty from ItemDimensionsQty Q
left join Warehouse w on w.id = q.warehouse_id
where item_id = {item.id}
```

And when you open the items list a quick search appears, showing codes and names:

![Items list](../../ar/modules/mobile/images/sales-inventory/item-list.jpg)

## Warehouse management

![Warehouse management group](../../ar/modules/mobile/images/sales-inventory/warehouse-group.jpg)

The **Warehouse Management** group gathers the full range of stock movement operations: item data, purchase invoice, allocation file, stock transfer vouchers and their requests, stock issue and receipt, plus electronic stock taking.

### Stock receipt and issue

- **Stock receipt** — to receive goods, and it can be created **based on** a purchase invoice. You specify the customer/supplier, warehouse, locator, quantity and item, with barcode scanning supported in each field.

  ![Stock receipt](../../ar/modules/mobile/images/sales-inventory/stock-receipt.jpg)

- **Stock issue voucher** — to issue items from the warehouse, and it can be linked to an invoice or sales document.

### Stock transfers

- **Stock transfer voucher** and **internal stock transfer voucher** (movement between locators within the same warehouse).
- **Stock transfer request** — specifies the **from** and **to** warehouse and locator, the item and quantity, and can be created **based on** a sales order.

  ![Stock transfer request](../../ar/modules/mobile/images/sales-inventory/stock-transfer-request.jpg)

- **Issue stock transfer** and **receipt stock transfer** — to execute the transfer in two stages (issue from the sending warehouse, then receipt at the receiving warehouse); the receipt voucher is created **based on** the issue voucher.

  ![Issue stock transfer](../../ar/modules/mobile/images/sales-inventory/issue-stock-transfer.jpg)

  ![Receipt stock transfer](../../ar/modules/mobile/images/sales-inventory/receipt-stock-transfer.jpg)

## Electronic stock taking

![Electronic stock taking group](../../ar/modules/mobile/images/sales-inventory/stock-taking-group.jpg)

**Electronic stock taking** lets you count inventory from the phone: the warehouse keeper opens the stock-taking document, scans each item's barcode to add it, and records the actual quantity for each item/locator. The app supports **adding lines automatically** on scan and **auto-saving as a draft** at intervals, so the count data is never lost.

::: tip Tuning barcode behavior in stock taking
The administrator can set a regular expression that every scanned or typed item code must match, make an item's color and size read-only on the count lines, and keep the barcode's unit on a line added by scanning a barcode. See the [Stock Taking App Configurations](/modules/mobile/mobile-apps-configuration#Stock-Taking-App-Configurations) tab.
:::

## Notes for the administrator

- The administrator decides from the [Mobile Apps Configurations](/modules/mobile/mobile-apps-configuration) screen how requests coming from the app are imported (sales order, invoice, issue, receipt, transfer…), the allowed books and warehouses, and the **criteria** that determine which customers and items are sent to the app.
- Options such as auto-adding a line, saving as a draft, and the print templates for documents and receipts are also configured on the server side.
- The stock-taking and warehouse management (WMS) screens appear only if the corresponding modules are licensed for your organization.
