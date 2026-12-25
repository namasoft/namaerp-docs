---
description: "Deal details on the CRM Lead: payment type, deal value from the products grid, prices from price lists, and the affordability price and grade of finance leads."
entities: [CRMLead, CRMConfiguration]
menu: Customer Relationship Management → Marketing → CRM Lead
---
# Lead Deal Details

A [CRM Lead](/modules/crm/sales-pipeline/crm-leads) records what the customer wants, what the deal is worth, how they will pay and, for finance customers, the highest price they can afford. All calculations run when the lead is saved, from the screen, an import or the API.

::: warning The groups are missing after an update
On a database that existed before this feature, regenerate the default screens of `CRMLead`, `CRMLeadStage` and `ConfigEntry`.
:::

## The Deal group

| Field | What it does |
|---|---|
| Payment Type - `paymentType` | Cash or Finance. Affordability and the [finance maximum days](#Stage-days-for-finance-leads) apply only to Finance |
| Deal Value - `money.amount` | The value of the deal. Filled from the products, or typed |
| Currency - `money.currency` | If empty when the lead has a deal value, takes the currency of the legal entity |
| Down Payment - `downPayment` | Information only. It does not change the deal value, and the default affordability equation does not use it |
| Main Product - `mainProduct` | Read-only. The product of the first ticked line, or of the first line if none is ticked |

## Products and prices

Each line of the **Products** grid holds a **Product**, **Color** (free text), **Quantity**, **Unit Price** and a read-only **Total Price** (quantity × unit price). On save:

- An empty or zero **Quantity** becomes 1.
- An empty or zero **Unit Price** is filled from the sales price lists, for inventory items only. The search uses today's date and the lead's customer and dimensions, and the line's quantity and color. The lead's currency is not used. If no price is found, the price is 0.
- A typed price is kept. If you replace the product of a saved line and leave the old price, the price of the new product is fetched.

### How Deal Value is filled

Deal Value is the total of the lines. If any line has **Selected Product** ticked, only the ticked lines count, so a customer can compare two products without both being added.

| Lines | Selected Product | Deal Value |
|---|---|---|
| Car A, 100,000 and Car B, 120,000 | None ticked | 220,000 |
| Car A, 100,000 and Car B, 120,000 | Car B ticked | 120,000 |

A Deal Value typed by the user is kept when the lines change. To return to the calculated total, clear Deal Value and save.

## Affordability of finance leads

For a lead whose Payment Type is Finance, the system calculates the highest price the customer can afford and grades the deal against it. It is off by default.

### Turn it on

1. Open [CRM Settings](/modules/crm/crm-configuration) and tick **Calculate Affordability Of Finance Leads** - `value.calculateAffordability`.
2. To use your own equation, fill **Affordability Query** or **Affordability Script** (below). Leave both empty to use the default equation.
3. Save, then regenerate the default screens of `CRMLead`. The **Affordability** group is on the lead screen only while the option is on. Regenerate again if you turn it off.

Existing leads are calculated when they are next saved.

### The fields

| Field | What it does |
|---|---|
| Monthly Salary - `monthlySalary` | Used by the default equation. If empty, nothing is calculated |
| Monthly Obligations - `monthlyObligations` | Used by the default equation. Empty means 0 |
| Finance Months - `financeMonths` | Used by the default equation. Empty means 60 |
| Highest Affordable Price - `maxAffordablePrice` | Read-only. The result, rounded to two decimals. A negative result becomes 0 |
| Affordability Grade - `affordabilityGrade` | Read-only. See [the grade](#The-grade) |

### The default equation

(Monthly Salary × 40% − Monthly Obligations) × Finance Months

Example: a salary of 10,000, obligations of 1,000 and no months gives (4,000 − 1,000) × 60 = 180,000.

### Your own equation

Fill one of the two fields, not both. It returns one number: the highest affordable price.

- **Affordability Query** - `value.affordabilityQuery`: SQL. The first column of the first row is the result. Write fields of the lead between braces:

```sql
select {monthlySalary} * 10
```

- **Affordability Script** - `value.affordabilityScript`: Groovy. The variable `lead` is the lead being saved:

```groovy
lead.monthlySalary.primitiveValue * 5
```

Read the lead's values through `{field}` or `lead`, not from the lead's table, which may still hold the values from before the save. Changes that the equation makes to the database are undone.

If the equation returns nothing, the price and the grade stay empty. If it fails, the lead is still saved, the price and the grade stay empty, and a warning shows the error.

### The grade

| Grade | When |
|---|---|
| High | Deal Value is not more than the Highest Affordable Price |
| Medium | Deal Value is above it by no more than **Medium Affordability Excess Percentage** - `value.mediumAffordabilityPercent`. Empty or 0 means 35% |
| Low | Deal Value is higher than that |

With a Highest Affordable Price of 180,000 and 35%, a deal of up to 243,000 is Medium. A lead with no Deal Value has no grade.

## Stage days for finance leads

A [Lead Stage](/modules/crm/sales-pipeline/crm-lead-stages#Set-up-the-stages) can allow finance leads a different number of days through **Maximum Days In Stage For Finance Leads**.

## Deal value on lists and the board

Payment Type, Deal Value and Main Product are columns of the lead list, and can be filtered with Affordability Grade. The [pipeline board](/modules/crm/sales-pipeline/crm-lead-board) shows the total Deal Value of each column.

Converting a lead to a potential copies the Products grid with its colors, quantities and prices. The Potential screen does not show those three columns. The Deal and Affordability fields are not copied.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Fill either the affordability query or the affordability script, not both* — «املأ استعلام القدرة الشرائية أو كود Groovy الخاص بها، وليس كليهما» | CRM Settings are saved with both equations filled | Clear one of them |
| *The affordability of the lead could not be calculated, please check the equation in CRM settings: {0}* — «تعذر حساب القدرة الشرائية للعميل المرتقب، برجاء مراجعة المعادلة في إعدادات إدارة علاقات العملاء: {0}» | A warning: the query or script failed. `{0}` is the error. The lead is saved | Correct the equation, then save the lead again |
