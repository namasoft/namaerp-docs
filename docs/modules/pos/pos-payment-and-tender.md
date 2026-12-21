---
description: "The POS tender screen and every way a customer can pay: cash, card, split payments, deferred payment, credit notes and coupons, and reward points, plus the money rules worth knowing and the receipt."
entities: [NamaPOSSalesInvoice]
---

# Payment & Tender

Pressing `F5` on a finished invoice opens the **tender screen** — the moment of truth where money changes hands. This page covers how that screen works and every way a customer can pay.

![Tender screen](../../ar/modules/pos/images/payment/pos-tender-multi-en.png)

## The tender screen

The layout is built for speed:

- The **invoice value** — what is owed — sits at the top.
- A row for each **payment method** the register accepts lets you type how much is being paid by that method. Card, credit-note and coupon rows also have a field for an authorization or reference number.
- The **remaining** figure at the bottom updates with every keystroke. Zero means the invoice is fully covered; a leftover means there is still money to collect; an overpayment in cash is simply the **change** to hand back.

You confirm to finish the sale, the receipt prints, and you are back on a clean sales screen for the next customer.

![Cash payment with change](../../ar/modules/pos/images/payment/pos-tender-cash-en.png)

### Buttons on the tender screen

Most buttons on this screen are icons; hover over one to see its name. The row buttons sit to the right of each payment method's **Process Number** field, and which of them a row gets depends on the method.

| Button | Arabic caption | What pressing it does |
|---|---|---|
| **Load Remaining To Method** (hand-and-coin icon, on every method row) | «تحويل المبلغ لطريقة الدفع» | Empties every amount on the screen and puts the whole invoice value on this method — the one-tap way to say "all of it by card". From the keyboard, `Alt+1` does the same for the first method row, `Alt+2` for the second, and so on up to `Alt+0` for the tenth; a method can also have its own key, set in **Keyboard Shortcut** (`shortCut`) on the **Payment Method** record. |
| **Add** (`+`, on every row except cash) | «إضافه» | Adds a second row for the same method, so two cards of the same type can be taken on one invoice, each with its own process number. |
| **Remove** (on a row added with **Add**) | «حذف» | Removes that extra row and recalculates the remaining. |
| Card-terminal icon (only on methods linked to a payment terminal) | — | Sends the amount typed on that row to the terminal and records the terminal's answer on the row — see [Card / payment terminal](#Card--payment-terminal) below. |
| **UnLock** / **Lock** (only on a method marked **Critical Pos Payment Method**, for a cashier whose profile lacks **Can Use Critical Methods**) | «فتح القفل» / «قفل» | The row opens locked. **UnLock** checks the permission — and, if that permission is on the register's [authorization list](./erp-setup/pos-security-profiles.md#Asking-a-supervisor-instead-of-refusing), asks a supervisor to sign in — then lets you type on the row. **Lock** locks it again. |
| Pencil icon (only on the **Credit Note** row, for a cashier whose profile has **Can Not Modify Credit Note Value In Payment**) | — | The credit-note amount is filled from the note and cannot be typed over. When that restriction is on the register's authorization list, the pencil asks for a supervisor who is not under it and, once one signs in, makes the amount editable; otherwise the pencil is refused. |
| **Redeem Reward Points** (rosette icon, on the **Coupon** row) | «استبدال نقاط المكافأة» | Opens the reward-points window described under [Reward / loyalty points](#Reward--loyalty-points) below (`Alt+R`). |
| Customer unused coupons (search icon, on the **Coupon** row) | — | Lists the invoice customer's discount coupons that still have a balance and are within their dates, newest code first, with the remaining value and the end date. Picking one writes its code on the **Coupon** row. Needs a customer on the invoice (otherwise *You must select customer to show the customer unused coupons*, in English on both interfaces) and the **Can Show Customer Unused Coupons** permission. |
| **Pay Through Payment Provider** (on the rows of methods linked to an online payment configuration; not on returns) | «الدفع عن طريق مزود الدفع» | Opens the online payment window — see [Online payment: Geidea and Tamara](#Online-payment-Geidea-and-Tamara) below. |
| **Other payment methods** / **Hide other payment methods** (at the bottom of the screen) | «طرق دفع أخرى» / «إخفاء طرق الدفع الأخرى» | Every method shows as a row of the tender screen. Rows of methods marked **Show In More Payment Methods** that hold no amount are folded behind this button; pressing it shows or hides them. |
| **Show Additional payment Methods** (under the keypad; only when some methods are marked **Show In Additional Methods**) | «عرض طرق الدفع الإضافية» | Methods marked that way are kept off the main list. This opens a window with one button per such method; pressing one adds its row to the tender screen and puts the cursor in it. |
| **Keyboard** (under the keypad) | «لوحة المفاتيح» | Opens the Windows on-screen keyboard, for touch registers with no physical keyboard. |
| Keypad `0`–`9`, `.`, `C`, `.25`, `.5`, `.75` | — | Types into the field that has the cursor. `C` deletes the last character; the three fraction keys type `0.25`, `0.5` and `0.75`. |
| **Confirm** (`F5` or `Alt+Enter`) | «تأكيد» | Checks the amounts and completes the sale: the invoice is saved and the receipt prints. A **Debit Value** with no customer on the invoice is refused. |
| **Cancel** | «إلغاء» | Closes the tender screen and returns to the invoice, unpaid. |

## Ways to pay

### Cash

Type the cash the customer handed over. If it is more than the total, the remaining goes negative and that figure is the **change** due. Cash can always overpay — that is the whole point of change.

### Card / payment terminal

Card payments go through an integrated **payment terminal**. Enter the amount on the card row and send it to the terminal (there is a dedicated button on the row). The terminal does its work and hands back the result — approval, card type, the masked card number — which the register records against that payment line. If a terminal response cannot be matched to a configured method, the cashier is told rather than left guessing. Setting up the terminal itself and the rules that match a card to a payment method is covered in [Payment Methods and Payment Terminals](/platform/payments/payment-methods-and-terminals).

While the customer pays, the register waits up to three minutes in a window with a **Stop waiting** button («إيقاف الانتظار»), disabled for the first 30 seconds. A card the terminal approves after **Stop waiting** is still added to the payments, so it must not be charged or keyed in again. The whole sequence and its messages are in [How a Card Payment Travels Through PGW](/platform/payments/pgw-card-payment-flow#In-Nama-POS).

![Card terminal button](../../ar/modules/pos/images/payment/pos-tender-card-terminal-en.png)

### Online payment: Geidea and Tamara

A payment method whose **Online Payment Configuration** is a Geidea or Tamara configuration (see [Online Payments](/modules/invoicing/online-payments)) is paid by a link the customer opens on their own phone:

1. Type the amount on the method's row and press **Pay Through Payment Provider** («الدفع عن طريق مزود الدفع»).
2. **Customer Mobile Number** («رقم جوال العميل») starts with the customer's phone. Press **Send Payment Link (SMS)** («إرسال رابط الدفع (رسالة نصية)»), which needs the number, or **Show Payment QR Code** («عرض رمز QR للدفع») for the customer to scan.
3. The window shows *Waiting for the customer to complete the payment* — «في انتظار إتمام العميل لعملية الدفع» and asks the provider every five seconds. When the customer has paid, it closes and the row gets the amount paid and the provider's order id as its process number; both are locked.

- **Closing the window before the customer pays** cancels the request at the provider. If the provider has meanwhile taken the payment, it is used. If the request cannot be cancelled, the register asks *Can not cancel the payment request and the customer may still be able to pay it, do you want to close anyway?* — «تعذر إلغاء طلب الدفع وقد يتمكن العميل من دفعه، هل تريد الإغلاق على أي حال؟».
- **Hold Invoice Until Paid** («تعليق الفاتورة لحين الدفع»), shown on a sales invoice once the link is sent or the QR code shown, holds the invoice with the request still open, so the cashier can serve the next customer. Opening the held invoice and paying with the same method resumes the same request. Deleting the held invoice cancels the request; it is refused with *The customer already paid invoice {0} through {1}, open the invoice and complete the payment instead of deleting it* — «العميل دفع الفاتورة {0} بالفعل عن طريق {1}، افتح الفاتورة وأكمل عملية الدفع بدلاً من حذفها» when the customer has paid. The invoice cannot be held while another payment was taken by a provider in the same tender screen: *The invoice can not be held while another payment is captured in the payment window* — «لا يمكن تعليق الفاتورة مع وجود دفعة أخرى تم تحصيلها في نافذة الدفع».
- **Closing the tender screen without saving** refunds every amount a provider took, after *Payments captured by the payment provider will be refunded to the customer, do you want to continue?* — «سيتم استرجاع المبالغ المحصلة عن طريق مزود الدفع إلى العميل، هل تريد المتابعة؟».
- **On a return** of such an invoice, the refund goes back through the provider — see [The refund](/modules/pos/pos-returns-and-replacements#The-refund).

### Split across several methods

A single invoice can be settled by more than one method — say half cash, half card. Enter each amount; the **remaining** keeps you honest, and the sale completes only when it reaches zero (or goes negative as change on cash). Methods can also be grouped into collapsible sections to keep a long list tidy.

![Split payment](../../ar/modules/pos/images/payment/pos-tender-split-en.png)

![Payment method groups](../../ar/modules/pos/images/payment/pos-tender-method-groups-en.png)

### Deferred (pay later)

Sometimes the customer pays later. There are two ways to record that:

- **Delay Payment** («تأجيل الدفع»), a tick box at the bottom of the tender screen, shown only to cashiers whose profile has **Can Delay Invoice Payment**. Ticking it clears the amounts to zero; confirming saves the invoice unpaid, without opening the drawer. The invoice stays on the register — it is not sent to the server — until it is reopened from **Delayed Payment Invoices** in the slide menu and paid.
- **Debit Value** («قيمة الأجل»), the system's default deferred method, puts the amount on the customer's account. The field appears only when **Hide Default System Debit Method** («إخفاء طريقة الدفع الآجل الافتراضية للنظام») is not ticked on the POS Settings screen, the invoice has a customer, and the cashier's profile has **Can Pay With Credit Val** («إمكانية الدفع آجل»). Ticking **Hide Default System Debit Method** removes it for every user, whatever their profile says, and also leaves the default deferred line out of the shift close.

![Deferred payment](../../ar/modules/pos/images/payment/pos-tender-deferred-en.png)

### Credit notes and coupons

A customer can pay with a **credit note** (store credit, often issued from an earlier return) or a **discount coupon** (from a promotion). Enter its code; the register checks it is valid, has balance left, and belongs to the right customer where that applies, then applies its value against what is owed. Whatever is left is paid normally. The mechanics of issuing these are on the [Returns & replacements](./pos-returns-and-replacements.md) page.

![Redeem credit note or coupon](../../ar/modules/pos/images/payment/pos-receipt-coupons-dialog-en.png)

### Reward / loyalty points

If the customer is on a loyalty programme, press `Alt+R` to redeem points toward the bill. The dialog shows their points balance and its cash value, and you enter how much to redeem (up to the invoice total). Where the programme requires it, a **one-time password** is requested and entered before the redemption is accepted; the system also supports the STC loyalty programme. The redeemed value comes off the bill and the rest is paid as usual.

![Reward points redemption](../../ar/modules/pos/images/payment/pos-reward-points-dialog-en.png)

#### Buttons in the Redeem Amount window

| Button | Arabic caption | What pressing it does |
|---|---|---|
| **Request OTP** | «إرسال OTP» | Asks the loyalty programme to send the customer a one-time password. **Redeem** and the OTP field stay disabled until this succeeds. The button is not shown when the register's reward-points setup allows redeeming without an OTP. |
| **Redeem** | «إستبدال\|صرف» | Checks the amount (not negative, not above the remaining reward amount, not above the invoice total), redeems it, and puts the resulting coupon code on the tender screen's **Coupon** row, so the redeemed value is paid as a coupon. With the STC programme you type the amount in **Redeem With Amount** after requesting the OTP. |
| **Cancel** | «إلغاء» | Closes the window without redeeming. |

## Money rules worth knowing

A few rules keep the till honest:

- **Change is cash.** Overpayment is expected on cash and becomes change. A non-cash method paying more than the invoice is refused with *{0} Invalid pay with payment method* — «{0}  دفع خاطئ بطريقة الدفع», unless **Allow Customer To Overpay Invoice By Non-Cash Methods** is set to yes on the register, or on POS Settings when the register inherits it.
- **Authorization numbers are required where they matter.** A row with an amount needs its process number when its method has **Authorization Number Required** ticked, or when the amount was paid through the terminal; otherwise the sale is refused with *Authorization Number Require for method {0}* — «{0} رقم العمليه مطلوب لطريقة الدفع». A process number on a row with no amount is refused too, with *Process number with no value {0}* — «{0} رقم عمليه لقيمه فارغه».
- **Amounts are rounded** to the currency's decimal places for display, while the maths underneath keeps full precision.
- **A payment-method discount** (for example "2% off for cash") recalculates the net automatically when that method is used, and is undone if the payment is cancelled.

## The receipt

Once payment is confirmed the **receipt prints**. There are tick boxes at the bottom of the tender screen: **Print Full Invoice** («طباعه الفاتورة الكاملة»), which needs **Can Print Full Invoice** and starts ticked when the register has **Always Print Full Invoice**, and **Do Not Print The Invoice** («عدم طباعة الفاتورة»), which needs **Can Prevent Printing Invoices**. Receipts can be reprinted later from the sales screen with `Alt+P`. On an empty sales screen `Alt+P` reprints the last invoice only when the POS setting **Print Last Document If No Current Open Document** is on.

What the receipt shows is up to your print form: a **Report Definition** whose **Report Type** is **Form**, for the **POS Sales Invoice**, with **Used In POS** ticked. With several such forms, the register prints the first one, by **Report Order**, whose **Form Doc Category**, **Invoice Classification (Related To POS)** and **Form Criteria** all match the invoice, so a form with criteria can print the tax invoice and a later form without criteria the simplified one. A form whose criteria cannot be evaluated counts as not matching. The receipt below comes from a simple form of that kind.

![Printed receipt](../../ar/modules/pos/images/payment/pos-payment-receipt-en.png)
