---
description: "Warehouses and locators: warehouse types, keepers and MRP inclusion, locators inside a warehouse, item-warehouse links, warehouse groups, the Warehouse Usage Policy and Prevent Using Batch."
entities: [Warehouse, Locator, WarehouseUsagePolicy, PreventUsingBatch, WarehouseGroup, WareLocationClass, ItemWarehouseRelation, RackQuantities]
menu: Inventory → Master Files → Warehouse
---
# Warehouses & Locators

You've defined your items - great. But where will you actually put them? This is where **Warehouses** and **Locators** come in. They're the spatial map of your inventory: where each item lives, how it moves, and who's responsible for it.

## The Warehouse: Your Primary Inventory Container

A warehouse in NaMa ERP isn't necessarily a building. It's any place where you want to track a separate inventory balance. It could be:
- A large physical warehouse
- A shelf in a showroom
- A mobile distribution truck
- A "goods in transit" area between two branches
- A sorting or quarantine area for goods under inspection

The simple rule: **if you want to know "how much do I have here?" independently, make it a warehouse.**

![Warehouse list in NaMa ERP](../../ar/modules/supplychain/images/warehouses/warehouse-list-en.png)

### Warehouse Types

Two required fields on the warehouse say what kind of place it is. A new warehouse starts as **Storage** / **Normal**.

**Warehouse Type** decides which documents may use the warehouse:

| Warehouse Type | Where it can be used |
| --- | --- |
| **Storage** | Every supply chain document. The warehouse pickers on every other document offer only Storage warehouses. |
| **Inspection** | Only the **Stock Receipt Inspection** document, whose warehouse picker offers only Inspection warehouses. Any other document whose line names it is refused with *Invalid Warehouse Type*. A Storage warehouse can name its own **Inspection Warehouse**, and that field accepts only warehouses of this type. |
| **WIP** | Not offered by the warehouse pickers on supply chain documents. |

**Storage Type** (**Normal**, **Show** or **Central**) can be set only on a Storage warehouse and is cleared when you choose another Warehouse Type. Pick rules use it to choose the warehouse that goods are picked from.

There is no separate "transit" or "reservation" type. A goods-in-transit warehouse is an ordinary Storage warehouse used by the two-step transfer, and reservations go to the warehouse named in the **Reservation Warehouse** field, or stay in this warehouse when that field is empty.

### Who's Responsible? The Warehouse Keeper

For each warehouse you can record a **Warehouse Keeper** - the employee responsible for it. It is a reference for people and reports: it does not route documents or limit who can use the warehouse. To stop users from transacting in a warehouse, use the [Warehouse Usage Policy](#Warehouse-Usage-Policy) below.

You can also link the warehouse to a branch and a group, set its **Priority** (read by pick rules that order warehouses by priority), and configure its own default purchase and sales units.

Two more options close the warehouse to ordinary stock documents: **Prevent Receipt to Warehouse except through Inventory and Aggregation** and **Prevent Issue from Warehouse except through Inventory and Aggregation**. With the first ticked, a **Stock Receipt** that names the warehouse is refused; with the second, a **Stock Issue** is refused. Documents generated from an **Assembly Document**, an **Aggregated Packaging Document**, a **Processing Document** or an **End Stock Taking** still go through. Locators carry the same two options.

### Warehouses and Requirements Planning (MRP)

You can decide whether a particular warehouse is included in Material Requirements Planning (MRP) calculations. A showroom display warehouse may not be something you want counted as available for production, while your main raw-materials warehouse should be.

## The warehouse's accounts

Each warehouse carries a **Subsidiary Accounts** block in its **Accounts** group: **Accounts Bag**, **Main Account**, and **Account 01** to **Account 20**. These are where the stock value of the warehouse is recorded. When a stock document is processed, its document term decides which account each side of the entry uses, and for the stock side it usually reads the **Main Account** of the warehouse on the document.

So a warehouse left without a Main Account makes the stock postings of every document that uses it fail. The document itself saves, but its inventory request fails until the account is filled. This is most often seen on a stock transfer into a newly created store, where the store is the transfer's **To Warehouse**. Fill the Main Account, then **Reprocess** the failed requests - see [Fixing a Failed Business Request](/admin/troubleshooting/failed-business-requests#The-account-the-term-asks-for-is-missing).

## Locators: Precision Inside the Warehouse

Inside a large warehouse, knowing you have "200 boxes" isn't enough - where exactly are they? Which aisle, which shelf, which pallet? This is where **Locators** come in.

A locator is a subdivision within the warehouse: aisle A, shelf 3, or a "fast-moving goods" zone. Enabling locators gives you:
- The exact location of each item
- Direction for warehouse staff straight to the pick location
- Organization of goods by movement, size, or storage requirements

### Locator Policy: Required or Prevented?

For each warehouse you set the **Locator Usage** field:
- **Required**: no item can be received or issued without specifying its location - ideal for large, organized warehouses.
- **Prevented**: don't use locators at all - suitable for a small warehouse or a distribution truck. A warehouse saved with the field empty is saved as Prevented, and a Prevented warehouse cannot list any locators.

Each locator can also be linked to a specific supplier or customer when needed, and carries the same two prevent-receipt and prevent-issue options as the warehouse (same labels), which work on that locator exactly as they work on the warehouse. A "damaged" locator, for instance, can accept a Stock Receipt while a Stock Issue from it is refused.

**Ignore Location When Collecting Quantities** (`ignoreLocatorWithQtyCollection`) on the locator: **Collect Lots** and the other actions that fill lines from stock on hand, and the `EACollectLot` entity flow, skip the quantities held in this locator.

### Location Classes

A **Ware location class** (تصنيف الموقع المخزني, *Inventory → Master Files → Ware location class*) is a code-and-name list that groups locators by nature: refrigerated, frozen, high-value, quarantine. It is used in three places:

- **On the locator**: **Ware location class** (`wareLocationClass`) on the Locator file and on the warehouse's **Locators** lines.
- **Locator suggestion on a document line.** **Default location class** (`defaultLocationClass`) is set on the item, an item class 1–10 or an item category. When an item is entered on a line that has a warehouse, the line's locator is filled with the item's default locator for that warehouse; if the item has none, with the first locator of that warehouse whose class equals the item's default location class. The class is taken from the item, else Item class 10 down to Item class 1, else Item Category 5 down to 1.
- **Item Storage Allocation**: a line that names a class and no locator covers every locator of that class ([Item Storage Allocation](/modules/supplychain/item-maintenance)).

### Rack Quantities

Large distribution centres often have several racks inside one locator. **Rack Quantities** (*Inventory → Master Files → Rack Quantities*) records which rack each item sits on: you pick a warehouse and a locator, then list the items with their quantity and a free-text **Rack Code** (`details.rackCode`). It is a reference list for the storekeeper. It does not move stock, and the inventory balance is still kept per warehouse and locator, not per rack.

## Linking Items to Warehouses

It's impractical for every item to be stored in every warehouse. The **Item Warehouse Relation** master file records which items may and may not be used in which warehouses. It does nothing until **Activate Item Warehouse Relation** is ticked in supply chain configuration (the record itself refuses to save while it is off).

Each line names the items - by the item itself, its section, brand, categories, classes, and optionally its color, size or revision - then **either** a **Warehouse** or a **Warehouse Group** (never both), an optional **Locator**, and **Allow Dealing** or **Prevent Dealing**.

When a supply chain document is saved, each line's warehouse is checked (on a transfer, the destination warehouse too). The records are read in order of their **Priority**, and the first relation line that matches the item and the warehouse decides: **Allow Dealing** lets the line through, **Prevent Dealing** refuses it with *This Warehouse {0} can not used for item {1}*. When no relation line matches, the warehouse is allowed - unless **Item Relation To Warehouse Must Be Specified** is also ticked, in which case it is refused. The check is skipped on the stock issues and stock receipts generated by an end stock taking.

## Warehouse Groups

When the number of warehouses grows, **warehouse groups** bundle them for reporting and organization: for example a "Northern Region Warehouses" group or a "Showroom Warehouses" group. You can then pull an inventory report for an entire group at once.

![Warehouse definition screen in NaMa ERP](../../ar/modules/supplychain/images/warehouses/warehouse-edit-en.png)

## Warehouse Usage Policy

Linking items to warehouses tells the system which warehouses an item may use. Sometimes, though, you need a different kind of rule: you want to *stop* a warehouse from being used at all - in certain documents, by certain users, or during a certain period. That's the job of the **Warehouse Usage Policy**.

Picture a few everyday situations:
- A warehouse is being counted this week, so nobody should issue or receive against it until the stock take is finished.
- A seasonal showroom warehouse should only be touched by the showroom team, not by central purchasing.
- An old warehouse is being phased out: you want to block new transactions on it from a certain date forward, without deleting any of its history.

### Switch it on first

Policies are off for the whole company until you tick **Apply Warehouse Usage Policies** (`value.applyWarehouseUsagePolicies`) in *Inventory → Settings → Supply Chain Configurations*, tab **Documents & Details**, group *Dimensions And Warehouse Config*. While that box is clear, no document is checked against any policy, and the policy screen itself refuses to save with:

*You must enable (Apply Warehouse Usage Policies) in supply chain configurations before using this screen*

This message has no Arabic translation, so it shows in English on Arabic screens too. When a customer says "the policy does nothing" or "the policy will not save", this switch is the first thing to check.

### The policy: a mode and a list of warehouses

You'll find **Warehouse Usage Policy** under *Inventory → Master Files*, right next to Warehouses and Warehouse Groups. Each policy has one required header field, **Usage Policy Mode** (طريقة تطبيق السياسة), which decides what the lines mean:

| Mode | What the lines are |
| --- | --- |
| **Allow All Warehouses Except Those In Lines** | A block list. Every warehouse stays usable except the ones the lines name. Use it to close a warehouse that is being counted or phased out. |
| **Prevent All Warehouses Except Those In Lines** | An allow list. For the users, document types and dates the lines match, only the warehouses the lines name can be used, and every other warehouse is blocked. Use it to keep the showroom team inside the showroom warehouse. |

Each line answers four questions: *which warehouse, in which documents, for whom, and when.*

| Column | What it controls |
| --- | --- |
| **For Type** (للنوع) | The document type the line applies to - e.g. a stock issue, stock receipt, or stock transfer. |
| **Entity List** (قائمة الأنواع) | A reusable list of several document types, for when one line should cover more than a single type. |
| **Applicable For** (مطبق على) | Who the line targets: a specific user, a user group, a security profile, a criteria definition, or an employee group (matches a user whose employee is in the group). Leave it empty to apply the line to everyone. |
| **Warehouse** (المخزن) | The warehouse, a whole warehouse group, or a single locator the line names. This is required. |
| **From Date / To Date** | The period during which the line is active. Leave both empty for an open-ended line. |

A line affects the document types named in its **For Type** or **Entity List**; a line with both empty applies to every supply chain document.

**Locator lines.** A line that names a locator works on the locator of the header and of each line:
- In an *Allow All … Except* policy it blocks only that locator; the rest of its warehouse stays usable.
- In a *Prevent All … Except* policy it allows the locator's warehouse with that locator or with no locator; any other locator of that warehouse is blocked. A line naming the warehouse itself allows all its locators.

A blocked locator is refused with *Locator {0} is prevented from being used on this date {1} for user {2}* — «الموقع {0} ممنوع استخدامه في تاريخ {1} للمستخدم {2}». The locator is checked only when its warehouse is not blocked.

### How a rule kicks in

The check happens the moment you save a supply chain document - not buried in a report you read later. The system looks at the document's type, the user entering it, and the document's value date, then inspects both the header warehouse and the warehouse on every line. A policy line *matches* when:

- its **For Type** (or entity list) includes the document's type, or both are empty,
- the document date falls inside the **From/To** window (an empty window always matches),
- and **Applicable For** matches the current user - directly, through their group or security profile, through a matching criteria definition, or through an employee group that holds their employee - or is left empty.

A warehouse is then blocked when a matching line of an *Allow All … Except* policy names it (directly or through its warehouse group), or when the user has at least one matching line of a *Prevent All … Except* policy and none of those lines names that warehouse. The save is rejected with a message naming the blocked warehouse, the date, and the user:

*Warehouse {0} is prevented from being used on this date {1} for user {2}* — «المخزن {0} ممنوع استخدامه في تاريخ {1} للمستخدم {2}»

Documents created in the background by the system, with no user entering them, are not checked.

## Taking a Batch Out of Circulation: Prevent Using Batch

A warehouse can be perfectly usable while one batch inside it is not. A lot of yoghurt reaches its expiry date. A delivery is held back until the laboratory result comes in. A supplier recalls a production run. A batch has been promised to one customer and must not be sold to anybody else. In every one of those cases the goods are still physically on the shelf and still on the books - what has to stop is people *using* them.

**Prevent Using Batch** (*Inventory → Master Files → Prevent Using Batch*) is the master file that stops them. Like the Warehouse Usage Policy above, it is a list of rules rather than a switch on the batch itself, which is what lets you quarantine a batch in one warehouse and leave the same batch usable in another.

Each line of the **Details** grid answers four questions: *which batch of which item, in which place, for how long, and who is exempt.*

| Column | What it controls |
| --- | --- |
| **Item** (الصنف) | The item whose batch is being blocked. The picker offers only items with **Has Lot** ticked, since nothing else has batches to block. |
| **Lot ID** (كود الشحنة) | The batch itself. The field suggests the lot numbers already recorded against the item you chose. |
| **Warehouse** (المخزن) | Restricts the block to one warehouse. Leave it empty and the batch is blocked wherever it sits. |
| **Locator** (الموقع) | Narrows it further to a single locator, which has to belong to the warehouse named on the same line. |
| **From Date / To Date** | The period during which this line blocks. Leave both empty and the block is permanent. |
| **Capability Types** (نوع الصلاحيات) | The one way past the block - see below. |

The **From Date** and **To Date** in the header are a convenience rather than a rule: each time you add a line they are copied into that line's own dates, and you are free to change them line by line afterwards. The dates that decide anything are the ones in the grid. (The header pair does get one check of its own - a **To Date** earlier than the **From Date** is refused.)

### When the block bites

The check runs the moment a supply chain document is saved, in the same pass as the warehouse policy described above. Every line of the document is examined, and the document's **Value Date** - not its issue date - is what the rule's date window is compared against.

A document line is refused when all of these are true at once:

- the rule names the **Item** on that line,
- the rule's **Lot ID** is the batch on that line,
- the document's value date falls inside the rule's **From/To** window (an empty window always matches),
- and the rule's **Warehouse** and **Locator** are either empty or exactly the ones on that line.

Two things about that deserve to be said plainly. First, this is a **hard block, not a warning**: the save is rejected with *This lot is prevented from using* on the Lot ID column of the offending line, so the document never comes into existence. Second, it blocks the batch **in both directions**. It is natural to assume a rule like this only stops stock going out, but the check never asks whether the line is an issue or a receipt - a stock receipt, a purchase invoice or a transfer *into* a warehouse naming that batch is refused exactly as a sale of it would be. For a recalled or expired lot that is usually what you want; it is occasionally a surprise to whoever tries to bring quarantined goods back in on a correcting document.

::: warning A rule line needs both an Item and a Lot ID
It is tempting to name the item, leave **Lot ID** empty and expect every batch of that item to be blocked. That is not what happens - a blank Lot ID matches only document lines that carry no batch at all. To stop several batches of one item, give each batch its own line.
:::

::: tip Letting one person through
**Capability Types** on a line is an exemption, not a target. Point it at a capability type and any user whose security profile grants that capability *on the document type being saved* may use the batch anyway - the quality manager entitled to move held stock, for instance, while everybody else is stopped. Leave it empty and nobody is exempt. Capability types themselves live under *Administration → Security → Capability Types*; see [Security Profile](/platform/security/security-profiles.md).
:::

Rules take effect immediately. Saving or changing a Prevent Using Batch record applies to the very next document saved, with no restart and no waiting. As with the warehouse policy, documents created in the background by the system, with no user entering them, are not checked.

## How It All Fits Together

Imagine a typical distribution center:

1. A shipment arrives and is first received into the **inspection warehouse** with a Stock Receipt Inspection.
2. After quality clears it, it's transferred to the **main warehouse**, specifically to a **locator** in the appropriate aisle.
3. Items requiring refrigeration are routed automatically to locators of the **"refrigerated" class**.
4. When the goods are sold, the **item-warehouse links** refuse any warehouse the item is not allowed to leave from.
5. Goods distributed to distant branches are held in a **transit warehouse** during transport until they arrive and the transfer is received.

This spatial structure is the foundation on which all the stock movements we'll cover in the next sections operate.

## In practice

- **Warehouse counts vary with the design, not just the size.** About 9 in 10 companies define warehouses; a typical company keeps around 15, and the largest tenth keep around a hundred or more.
- **One warehouse per van or per project** is a common design. Van-sales distributors give each vehicle its own warehouse, and contractors give each site one, so these companies run hundreds of warehouses — and every van or site balance can be reported on its own.
- **Transfers are routine.** About 2 in 3 companies with warehouses move stock between them with stock transfers in a typical year. In branch chains the usual pattern is a transfer request from the branch, then the transfer; about 1 in 5 companies use Stock Transfer Requests. Where goods spend time on the road between branches, the two-step transfer through a transit warehouse is used. Both are covered in [Moving Stock Between Warehouses](./moving-stock.md).
- **Locators are a large-warehouse tool.** About 1 in 5 companies use them, and those that do define many — typically around a hundred, and at the largest distribution sites several thousand bin locators.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Locators can not be modified because there is a transaction on warehouse* — «هناك حركة على المخزن , لا يمكن تغيير سياسة استعمال الموقع» | The warehouse's **Locator Usage** is being changed while movements already exist that contradict the new policy — stock sitting without a locator when the policy becomes *Required*, or stock sitting in locators when it becomes *Prevented*. | Leave the policy as it is on a warehouse that has history, or have **Allow Update Locator Policy if it has transactions** switched on in supply chain configuration if the change is deliberate. |
| *Invalid Warehouse Type* — «نوع المخزن غير صحيح» | A document line names a warehouse whose **Warehouse Type** is *Inspection*, and the document is not a Stock Receipt Inspection. | Use a Storage warehouse on that line. |
| *This Warehouse {0} can not used for item {1}* — «هذا المخزن {0} لا يمكن أن يستخدم للصنف {1}» | An **Item Warehouse Relation** line with **Prevent Dealing** matches this item and warehouse, or no relation line matches while **Item Relation To Warehouse Must Be Specified** is ticked. | Use a warehouse the relation allows, or have the relation amended. |
| *This lot is prevented from using* — «هذه الشحنة تم منع استعمالها» | A **Prevent Using Batch** line matches the item, the lot, the warehouse and locator, and the document's value date, and the user does not hold the line's capability. | Use another batch, or have the rule's dates or exemption changed. |
| *You can not change the legal entity from {0} to {1} because there are {2} quantity transactions.* — «لا يمكن تغيير الشركة من {0} إلى {1} لوجود {2} حركات مخزنية» | The warehouse is being moved to another company after stock has already moved through it. The message counts the movements. | Create a warehouse under the other company and transfer the stock to it, or have **Allow Changing Warehouse Legal Entity** switched on. |
| *You can not change the legal entity from {0} to {1} because there are {2} reservation transactions.* — «لا يمكن تغيير الشركة من {0} إلى {1} لوجود {2} حركات حجز» | The same block, raised by reservation movements rather than quantity movements — so it can appear on a warehouse that looks empty. | Cancel or move the reservations first, or have that same configuration option switched on. |
| *Reservation warehouse {0} in reservation locator {1} must equal to reservation warehouse {2}* — «مخزن الحجز {0} في موقع الحجز {1} يجب أن يساوي مخزن الحجز {2}» | The warehouse names both a **Reservation Warehouse** and a **Reservation Locator**, and that locator belongs to a third warehouse. | Pick a locator that belongs to the reservation warehouse you named. |
| *Reservation warehouse {0} in reservation locator {1} must equal to current warehouse {2}* — «مخزن الحجز {0} في موقع الحجز {1} يجب أن يساوي المخزن الحالي {2}» | A **Reservation Locator** was named without a reservation warehouse, so reservations stay in this warehouse — but the locator belongs to another one. | Use a locator of this warehouse, or name the reservation warehouse the locator really belongs to. |
| *Warehouse {0} is prevented from being used on this date {1} for user {2}* — «المخزن {0} ممنوع استخدامه في تاريخ {1} للمستخدم {2}» | A **Warehouse Usage Policy** blocks this warehouse for this document type, this date and this user — either a block-list line names it, or the user has an allow list that does not. It is raised for the header warehouse and, separately, for a warehouse typed on a line. | Use a warehouse the policy allows, change the document date, or have the policy amended. The message names the user, which is what tells you the block is user-specific. |
| *Locator {0} is prevented from being used on this date {1} for user {2}* — «الموقع {0} ممنوع استخدامه في تاريخ {1} للمستخدم {2}» | A **Warehouse Usage Policy** line names a locator and blocks it here: a block-list line names this locator, or the user's allow list names another locator of the same warehouse and not this one. See *Locator lines* above. | Use an allowed locator (or none, under an allow list), change the document date, or have the policy amended. |
| *You must enable (Apply Warehouse Usage Policies) in supply chain configurations before using this screen* | A Warehouse Usage Policy is being saved while the company-wide switch is off. No Arabic translation exists, so it shows in English on Arabic screens too. | Tick **Apply Warehouse Usage Policies** in supply chain configuration (Documents & Details tab), then save the policy. |
| *The locator {0} does not belong to warehouse {1}* — «الموقع {0} لا ينتمي إلى المخزن {1}» | A **Prevent Using Batch** line names a warehouse and a locator that sits in a different warehouse. | Either clear the warehouse and let the locator speak for itself, or use a locator of the warehouse you named. |
| *You must activate validate item warehouse relation in the SupplyChain Configurations* — «لا بد أولاً من تفعيل خيار ربط الأصناف بالمخزن في إعدادات المخازن» | An **Item Warehouse Relation** record is being saved while the switch that makes those records mean anything is still off. | Switch **Activate Item Warehouse Relation** on in supply chain configuration, then save the record. |
| *You must fill one of the following fields: {0}, {1} at line {2}* — «يجب ملء حقل واحد من الحقول الآتية:{0}, {1} في السطر {2}» | An item-warehouse link line names neither a warehouse nor a warehouse group, so there is nothing for the item to be linked to. | Fill one of the two on that line. |
| *You must fill only one of the following fields: {0}, {1} at line {2}* — «يجب ملء حقل واحد فقط من الحقول الآتية:{0}, {1} في السطر {2}» | The same line names both a warehouse and a warehouse group. One link per line. | Clear one of the two, and add a second line if you meant both. |
| *Error while creating account of {0} side for subsidiary {1}  - source type {2} - entity type {3} - account type {4} {5} {6}* — «خطأ أثناء إنشاء التأثير المحاسبي للجانب {0} للذمة {1} - نوع المصدر {2} - نوع المرجع {3} - الحافظة (الحساب) {4} {5} {6}» | The transfer's inventory request could not build its entry. With entity type `Warehouse`, account type `MainAccount` and `toWarehouse` at the end, the **To Warehouse** has no Main Account; with `null` as the subsidiary, the field the term reads is empty. | Fill the **Main Account** in the warehouse's **Subsidiary Accounts**, then **Reprocess** the transfer's inventory request. See [Fixing a Failed Business Request](/admin/troubleshooting/failed-business-requests#The-account-the-term-asks-for-is-missing). |

## Next Steps

- [Receiving Stock](./receiving-stock.md) - bringing items into these warehouses
- [Issuing Stock](./issuing-stock.md) - taking them out
- [Moving Stock Between Warehouses](./moving-stock.md) - transferring them from one warehouse to another
- [Stock Taking](./stock-taking.md) - verifying that book and physical balances match
