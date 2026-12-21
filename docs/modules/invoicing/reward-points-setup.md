---
entities: [RewardPointsConfig, RewardPointCalculatorConfig, RewardPointsOpening, PeriodicRewardPointsGrantDocument, RewardPointsRestriction, ExpiredRewardPointsEffectCreation, ExpiredRewardPointsEffect]
---
# Setting Up Nama Reward Points

This page walks through setting up Nama's own loyalty programme: how customers earn points on their invoices, when those points become usable and when they expire, how they are spent, and how to load opening balances or bar a customer. The notification templates and the STC Qitaf connection are on [Customer Reward Points](/modules/invoicing/reward-points).

All seven screens are under **Basic → Documents**.

## 1. The programme: Reward Points Configuration

Create a **Reward Points Configuration** and set **Type** (`type`) to **Nama Reward**. The other types connect Nama to an outside provider (Al Rajhi, ANB, STC, Bonat, Kangaroo, Datanuum), which keeps the balance on its own side; their connection settings are on [Customer Reward Points](/modules/invoicing/reward-points#Outside-providers-connection-settings). Everything below is about Nama Reward, where Nama keeps the balance itself.

On the first page:

- **Calculation Method** (`calculationMethod`): **Per Invoice** grants points on each invoice as it is saved. **Periodic** only records what each customer spends; the points are granted later by a grant document (step 5).
- **Do Not Consider Tax 1** to **4** (`doNotConsiderTax1` … `doNotConsiderTax4`): points are earned on the line's net value, which includes tax. Tick a tax here to earn on the value without it.
- **Amount To Earn Points Groovy Script** (`amountToEarnPointsGroovyScript`): replaces that rule altogether. When it is filled, the script decides the value each invoice line earns on, and the four tax switches above are ignored. The script receives `invoice`, `line` and `price` and must return a number. Leave it empty unless the standard rule cannot express what you need.
- **Points Owner Field ID** (`pointsOwnerFieldId`): the field on the invoice that holds the party who earns and spends the points. Empty means `customer`. Fill it only when the points belong to someone other than the invoice's customer.
- **Selected Group** (`applyOn`): limits which documents earn points. Each row can name a document type, book, term, dimensions, an **Apply When Query** or **Criteria**, and an **Applicability** of **Include** or **Exclude**. The first matching row decides. Once the grid has rows, a document that matches none of them earns nothing.
- **Use Parent Value Date With Returns** (`useParentValueDateWithReturns`): a sales return is matched against the earning rules using the original invoice's date instead of its own.
- **Discount Coupon Book** / **Discount Coupon Group** (`discountCouponBook`, `discountCouponGroup`): where the coupon created by a redemption takes its code from (step 4).
- **Synchronize Reward Points With WooCommerce Site** (`synchronizeRewardPointsWithWooCommerceSites`): keeps one balance between Nama and a WooCommerce shop. Pick the shop's site record; how the two sides exchange points is on [WooCommerce Integration](/modules/ecommerce/woocommerce-integration#Reward-points).

On the **Nama Rewards** page:

- **Deserve Points After (Days)** (`deservePointsAfterDays`): points become usable this many days after the invoice date. Leave it at 0 to make them usable at once.
- **Points Expiration Period (Days Count)** (`pointsExpiresAfterDays`): how long points stay usable, counted from the day they become usable. Fill it in: an empty value means zero days, so points expire on the day they become usable.
- **Points Expire At The End Of Their Creation Year** (`pointsExpireAtEndOfCreationYear`): in addition, every point expires on 31 December of the year of the invoice that earned it. Whichever date comes first wins. With 365 days and this option ticked, points earned on 1 March expire on 31 December of that year, and points earned on 20 December expire eleven days later.
- **Amount Per Points For Redeeming (Multiplied By)** and **Point Per Amount (Divided On)** (`multiplyPointsByWhenRedeem`, `dividePointsOnWhenRedeem`): convert points to money when they are spent. Both are required. With both set to 1, one point is worth one unit of the company's currency.
- **OTP Notification**, **OTP Character Count**, **OTP Expires After In Minutes** (3 when left empty) and **Redeem Points Without OTP** (`otpNotification`, `otpCharacterCount`, `otpExpiresAfterInMinutes`, `redeemWithoutOtp`): how the customer confirms a redemption. The notification is required.
- **OTP Format** (`otpFormat`): what the code is made of: **Only Numbers**, **Only Character** or **Numbers And Character**. Left empty, the code mixes letters and digits. Only Numbers is easier when the code is read out over the phone.

Finally, point the sales document terms at the configuration: **Reward Points Configuration** on the term's [pricing page](/modules/supplychain/document-terms/doc-term-pricing-taxes-discounts). For the point of sale, set it on the register or on the POS settings. A document whose term names no configuration earns nothing.

![A Reward Points Configuration record](../../ar/modules/invoicing/images/reward-points-config-en.png)

## 2. The earning rate: Customer Reward Point Calculator

The rate lives in a separate screen, **Customer Reward Point Calculator**, and one configuration can have several of them. Each calculator names its **Reward Points Configuration** (`rewardPointsConfig`), a **Priority** (`priority`), an optional **From Date** / **To Date** (`fromDate`, `toDate`), and the rule itself. The rule fields sit under `rewardPointsCriteriaFields` in the header and `details.rewardPointsCriteriaFields` in the grid:

- **Amount** and **Points Per Amount** (`amount`, `pointsPerAmount`): the customer earns *Points Per Amount* for every *Amount* of value. Amount 10 and Points Per Amount 1 gives one point per 10 of value, so a line worth 250 earns 25 points.
- Who it applies to: a single **Points Owner** (`pointsOwner`), or customer classes and categories.
- What it applies to: an item, a section, a brand, item classes and categories, and the dimensions at the bottom of the screen.
- **From Amount** / **To Amount** (`fromAmount`, `toAmount`): the rule applies only when the amount falls in this band, both ends included. With the **Per Invoice** method the amount is the invoice's total that earns points (a sales return is matched against its original invoice's total, so it takes points back at the band the invoice earned them in). With the periodic method it is the customer's total spend for the period.
- **Max Points Per Invoice** (`maxPointsPerInvoice`): the most points one invoice can earn from this rule, however large it is. Empty or 0 means no limit. With one point per 10 and a maximum of 200, an invoice worth 10,000 earns 200 points instead of 1,000. The limit is per rule: when an invoice's lines match two rules, each rule's points are capped on their own and then added up. It applies to the **Per Invoice** method only; the periodic method grants on the period's total, not per invoice.

Values filled in the header are copied into every line of the grid, so the header holds what the lines share; the header counts as a rule of its own only when the grid has no lines. Calculators are tried in ascending **Priority** order, and for each invoice line the first rule that matches the item, the customer, the date, the amount band and the dimensions gives the rate. Dimensions are compared with the invoice line's dimensions, or the invoice header's where the line leaves one empty; a composite dimension on the calculator matches every dimension inside it (legal entity, sector, branch, department, analysis set). A line that no rule matches earns nothing. The share of an invoice paid with discount coupons, which is how redeemed points are paid, earns no points.

### Payment methods that earn no points

Some payments should not earn loyalty points, for example an invoice settled through an instalment provider or a staff deduction. Open that **Payment Method** and tick **Exclude Amounts Paid By This Method From Reward Points** (`excludeFromRewardPoints`). From then on, whatever an invoice collects through that method is taken out of the value that earns points, exactly like the share paid with coupons.

Take an invoice of 1,000 paid 600 in cash and 400 through an excluded method. Only 60% of the invoice earns points, so with one point per 10 the customer gets 60 points instead of 100. The share is spread over the invoice lines, so each line earns on 60% of its value.

A few things to know:

- The points are worked out from the payment lines on the invoice itself, when the invoice is saved for the first time. The customer's points notification therefore already shows the reduced figure.
- A sales return uses the payment split of its original invoice, so it takes back points at the same reduced rate the invoice earned them.
- The **Periodic** method leaves the excluded share out of the customer's spend too.
- A receipt voucher entered later against the invoice does not change its points, whatever its payment method: the points were fixed when the invoice was saved.

::: tip Exclude by payment method here, not in Selected Group
To stop a payment method from earning points, use this option rather than an **Apply When Query** row in **Selected Group** that looks at the invoice's payment lines. The option also keeps the rest of the invoice earning, where a Selected Group row can only include or exclude the whole document.
:::

**Expired Points Task Schedule** (`expiredPointsTaskSchedule`): when it is left empty, saving the calculator links it to a daily task schedule coded `PurgeExpiredRewardPoints` (and creates the schedule if needed). That task moves expired points out of each customer's balance.

![A Customer Reward Point Calculator: 1 point per 10 EGP](../../ar/modules/invoicing/images/reward-point-calculator-config-en.png)

## 3. What happens on save, return and cancel

When an invoice is processed, its points are recorded against the customer. The customer's screen lists them with their usable-from and expiry dates. The customer's **Statistics** page, the **Reward Points Configuration** and the calculator's **Statistics** page each show that earned-points list and a **Reward Points Redemption** list of redemptions; the earned list's **Total Remaining Points** column (`totalRemainingPoints`) is the customer's current usable balance, the same on every line of that customer. A sales return takes back the points earned on the returned value. When the original invoice was held down by **Max Points Per Invoice**, the return takes back points at the same reduced rate: in the example above, the invoice of 10,000 earned 200 points instead of 1,000, so returning half of it takes back 100 points, not 200. If the customer no longer has enough usable points to give back, the return is refused. Cancelling an invoice is refused for the same reason.

A sales return refunded through a payment method with **Use To Sell And Purchase Reward Points** (`useToSellAndPurchaseRewardPoints`) ticked gives the refunded value back to the customer as points, whether or not the original invoice earned any: value × **Amount Per Points For Redeeming** ÷ **Point Per Amount**, taken from the payment method's **Reward Points Configuration**, else from the return's.

To record the value of a document's earned points in its journal entry with [EAAddAccountingEffect](/entity-flows/accounting/EAAddAccountingEffect) (sales invoices and sales returns alike), use `recalculatedCachedEarnedPointsValue` as the amount, e.g. `recalculatedCachedEarnedPointsValue=RPDR,RPCR`. It calculates the points from the document being saved, so the effect is right on the first save; `earnedPointsValue` reads the points already recorded for the document and is still 0 at that moment.

## 4. Redeeming

On the invoice, **Request Redeem Customer Amount** shows the customer's remaining points and their value and asks for the amount to redeem. It creates a discount coupon worth that amount and sends the customer a one-time code, unless **Redeem Points Without OTP** is ticked. Once the code is entered, the coupon is added to the invoice's payments and the points are deducted, oldest first. At the point of sale the same thing happens through the reward points dialog (see [Payment and tender](/modules/pos/pos-payment-and-tender)).

## 5. Opening balances, periodic grants and restrictions

- **Reward Points Opening** loads balances from an earlier system: one line per customer with **Points**, a **Reward Date** and an optional **To Date** (`details.points`, `details.rewardDate`, `details.toDate`). **Points Value** (`details.pointsValue`) is calculated, and the document term records that value through the **Debit** and **Credit** sides on its **Effects** tab (`termConfig.debit1`, `termConfig.credit1`).
- **Periodic Reward Points Grant Document** is the second half of the **Periodic** method. Give it a **From Date** and a **To Date**. On save it adds up each customer's spend in that period, picks the calculator line whose **From Amount** / **To Amount** band contains the total, and grants the points as of the **Reward Date** (`rewardDate`; the To Date when left empty). The lines list shows each customer's total amount, points and their value.

  The grant also records what those points are worth. Its document term's **Effects** tab has a **Debit** side (`termConfig.debit`) and a **Credit** side (`termConfig.credit`), and each customer's line posts its **points value**, in the company's main currency, between them: typically a loyalty expense on the debit side and a points liability on the credit side. Each side is filled like any other account side, with an account source and account, a subsidiary account type, narrations and dimension sources (`termConfig.debit.accountSource.type`, `termConfig.debit.accountRef`, `termConfig.debit.subsidiaryAccountType`, `termConfig.debit.narrationTemplate`, and the same under `termConfig.credit.`). [Accounting Side Config](/platform/shared-master-files/accounting-side-config) explains each of them.
- **Reward Points Restriction** bars customers for a date range. Each line names a customer with a **From Date** and **To Date** and ticks **Prevent Granting**, **Prevent Redeem** or both. Leave the configuration in the header empty to bar the customer from every programme. Saving an invoice of a customer barred from granting on the invoice date cancels that invoice's points.
- **Expired Reward Points Effect Creation** records the value of expired points. Its criteria: **From Date** / **To Date** (`fromDate`, `toDate`, compared with the points' expiry date), **Reward Points Configuration** (`rewardPointsConfig`), from/to customer, customer category, customer classes 1–5, and from/to legal entity, sector, branch, department and analysis set (the customer's dimensions). Saving stores the criteria only. **Generate Documents** (`generateDocs`) creates **Expired Reward Points Effect** documents: one line per expired points transaction with the customer, value date, **Expiry Date**, **Expired Points** and **Points Value** (expired points × **Amount Per Points For Redeeming** ÷ **Point Per Amount**). The creation's term sets **Effect Document Book**, **Effect Document Term** and **Max. Lines Per Generated Doc.** (`termConfig.effectBook`, `termConfig.effectTerm`, `termConfig.maxLinesPerGeneratedDoc`; 1000 when empty); book and term are required. Pressing the button again rebuilds the same documents. Points already settled by another creation's effect document are left out, and cancelling the creation deletes its effect documents. The effect document's term holds the **Debit** and **Credit** sides (`termConfig.debit`, `termConfig.credit`) that each line's points value is recorded between.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Available loyalty points {0} for customer {1} is less than deducted points {2}* — «نقاط المكافأة المتاحة {0} للعميل {1} أقل من النقاط المخصومة {2}» | A return or a cancellation would take back points the customer has already spent. | Reverse the redemption first, or return less. |
| *You cannot redeem, available points is zero* — «لا يمكنك الاسترجاع, ليس هناك نقاط متاحة» | The customer has no usable points on that date. Points may still be waiting out **Deserve Points After (Days)**, or may have expired. | Check the customer's points list. |
| *Redeem points {0} is greater than available points {1} for customer {2}* — «النقاط المطلوب استرجاعها {0} أكبر من المستحق {1} للعميل {2}» | The amount asked for needs more points than the customer has. | Redeem a smaller amount. |
| *Invalid OTP* — «كود تحقق غير صالح» | The code is wrong or has expired. | Request a new code. |
| *The customer {0} prevented from rewards point redeem* — «العميل {0} ممنوع من صرف نقاط مكافأة» | A restriction bars this customer from redeeming on that date. | Check the Reward Points Restriction lines. |
| *Reward points config file {0} must be {1} type* — «ملف إعدادات نقاط المكافأة {0} يجب أن يكون من النوع {1}» | A calculator points at a configuration that is not Nama Reward. | Choose a Nama Reward configuration. |
| *You can not cancel the document because there are {1} redeemed points for customer {0}* | A periodic grant whose points have been spent cannot be cancelled. This message has no Arabic text and shows in English on Arabic screens too. | Reverse the redemptions first. |
| *You can not remove the customer {0} because there are {1} redeemed points* | An opening line whose points have been spent cannot be removed. Shown in English on Arabic screens too. | Keep the line. |
| *There are no expired reward points that match the selected filters* — «لا توجد نقاط مكافأة منتهية الصلاحية تطابق الفلاتر المحددة» | **Generate Documents** found no expired points left to settle for the criteria. | Widen the criteria. |
| *The expired points of line {0} are already posted by document {1}* — «تم ترحيل النقاط المنتهية في السطر {0} من قبل بالمستند {1}» | Another creation's effect document already settled those points. | Remove the line. |
