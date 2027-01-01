---
description: "The new POS screen of Nama POS: how a register opens it (sign-in, title bar button, desktop app or web browser), the register fields that control it, the option that hides it, the Retail and Restaurant layouts, which POS settings it reads, its display settings, and its messages."
---

# The New POS Screen

The **new POS screen** («الشاشة الجديدة») is a second sales screen of the same Nama POS program. It sells, returns, holds, takes payment and runs every shift and stock document with the same local database, sync, prices, offers, taxes, printing, card terminals and security profiles as the classic screen. Only one of the two screens shows at a time.

## Opening it

The new screen is offered by default on every register where it is installed (see [Installing it on the register](#Installing-it-on-the-register)), to every cashier; no permission is needed. To hide it, tick **Hide New POS Screen** («إخفاء شاشة نقاط البيع الجديدة», `value.hideNewPOSScreen`) in [POS Settings](/modules/pos/erp-setup/pos-settings-screen): both buttons below disappear and every register starts with the classic screen.

| Where | Arabic caption | What happens |
|---|---|---|
| **Screen At Sign-In** on the register (table below) | الشاشة عند تسجيل الدخول | **Login** (or Enter) on the sign-in screen opens the screen this field names. |
| **New Screen** / **Classic Screen** button on the sign-in screen | «الشاشة الجديدة» / «الشاشة الكلاسيكية» | Beside **Login**. Signs in and opens the screen the register does *not* start with, for this sign-in only. |
| **New POS Screen** button in the classic screen's title bar | «شاشة نقطة البيع الجديدة» | Opens the new screen. |
| **Classic screen** in the new screen's title bar | «الشاشة الكلاسيكية» | Closes the new screen and shows the classic one again. |

- The new screen opens signed in as the classic screen's cashier. An unfinished sales invoice moves to the other screen in both directions.
- In the desktop app, closing the window any way other than **Classic screen** closes the POS. In a browser, closing the tab shows the classic screen again; only **Exit** («إنهاء») in the page closes the POS.

## Register fields

On the **Register** record (**Point of sale → Register → Register**, [Setting Up a Register](/modules/pos/erp-setup/pos-register-setup)). A change reaches the register with its next data sync.

| Field | Arabic | Field id | Values and effect |
|---|---|---|---|
| Sales Screen Type | نوع شاشة البيع | `posScreenLayout` | **Retail** («التجزئة», also when empty) or **Restaurants And Cafes** («المطاعم والمقاهي»). Applies to the new screen only. |
| Screen At Sign-In | الشاشة عند تسجيل الدخول | `posStartupScreen` | **Classic Screen** («الشاشة الكلاسيكية», also when empty) or **New Screen** («الشاشة الجديدة»). |
| New Screen Opens In | فتح الشاشة الجديدة في | `newPOSScreenOpensIn` | **Desktop App** («تطبيق سطح المكتب», also when empty) or **Web Browser** («متصفح الإنترنت»). |
| New Screen Browser | متصفح الشاشة الجديدة | `newPOSScreenBrowser` | With Web Browser: **Microsoft Edge** («مايكروسوفت إيدج», also when empty), **Google Chrome** («جوجل كروم») or **Windows Default Browser** («المتصفح الافتراضي في ويندوز»). A chosen browser that is not installed falls back to the Windows default browser. |

**Web Browser** opens the screen in a browser window on the register machine itself; it cannot be opened from another computer, and there is no address to type. In a browser these are not available: the customer display window, the Windows calculator and on-screen keyboard, and attachments (such as on a cash count). Printing, card terminals and the cash drawer work as in the desktop app.

## Installing it on the register

The new screen comes with every POS upgrade. Its runtime (a separate download) is fetched by the POS launcher in the background and installed the next time the POS starts, or when the new screen is first opened:

- A register whose POS settings use **Use Domain Server For Release** ([The POS Settings Screen](/modules/pos/erp-setup/pos-settings-screen)) tries your Nama server first, then `https://namasoft.com/bin/new-pos-runtime/`.
- Any other register downloads it from `https://namasoft.com/bin/new-pos-runtime/`.
- Until the runtime has been downloaded, the sign-in and title bar buttons do not show and **Screen At Sign-In** = New Screen opens the classic screen. A register with **New Screen Opens In** = Web Browser does not need the runtime.

## The Retail and Restaurant layouts

**Retail** is laid out like the classic sales screen: title bar, the **Home**, **Shortcuts** and **Documents** tabs, the item code bar, the lines grid and a side panel that switches between the invoice data and the favourite items. The side menu (☰, `F12`) has the classic menu's groups.

**Restaurants And Cafes** replaces the sales screen with favourite-item tiles by category and an order panel, without the toolbar (its actions stay in the side menu):

- The **order type** buttons are the POS invoice classifications. They show when **Invoice Classification** is among the header fields of the POS UI settings (below) and the user has **Can Edit Invoice Classification**.
- A type whose name or code reads as dine-in (*dine*, *hall*, «صالة», «محلي», …), takeaway (*take away*, «سفري», «تيك أواي», …) or delivery (*deliver*, «توصيل», «دليفري», …) applies rules: any type other than dine-in removes the order's tables; dine-in opens the tables when the order has none and tables are in use; delivery adds the register's delivery item and any other type removes it (unless the **Address Region** field is shown, which then adds or removes the delivery item itself).

## What the new screen reads from your settings

Nothing is set in the new screen itself apart from its display settings. It reads the same records as the classic screen ([Screen, Keyboard & Device Settings](/modules/pos/erp-setup/pos-screen-and-device-settings)):

- **Pos UI Settings**: the line switches (size and colour, revision, lot, serial, second serial, box, production and expiry dates, locator), **Add Warehouse And Locator**, **Add Currency Rate Field**, **Add Address In Sales**, the **Sales Line Buttons**, the **Customer Fields** of the customer dialog, **POS Favourite Procedures** and **Shortcut Image Buttons To Text Buttons**. **Salesman**, **Invoice Classification**, **Customer Address**, **Driver** and **Address Region** show when they are in the **Main Page Fields** or **Other Page Fields** of **Invoice Settings** (Driver and Address Region also with the delivery item), and so do **Description 1** and **Remarks**. The discount columns (1 to 8) shown are those among the **Sales Grid Fields**; when that grid is empty, discount 1 and those ticked in the add-discount options.
- Nothing else of the page layouts is used, nor the search-dialog columns and fonts of Pos UI Settings: the new screen's layout is fixed.
- **Nama POS Shortcuts**: the register's keys replace the default keys, including lines with a **POS Screen Field ID**, which move to that field or press it. Keys do nothing for a user whose profile has **Deactivate Shortcuts**.
- **POS Security Profile** and the POS Settings grid **Request Authorization From Another User When User Does Not Have Capability**: a command the user lacks is hidden, or shows with a lock and asks a supervisor ([POS Security Profiles](/modules/pos/erp-setup/pos-security-profiles)).
- The register's **Favourite Documents** (the **Documents** tab) and favourite items.

## Display settings

**UI settings** («إعدادات الواجهة») in the side menu → **Display settings** («إعدادات العرض», `F4`). Each machine keeps its own choices; they are not synced.

| Setting | Arabic | Values |
|---|---|---|
| Appearance | المظهر | **Light** «فاتح», **Dark** «داكن», **Follow Windows** «حسب ويندوز». Light and dark are the classic screen's dark-mode setting too. |
| Screen size | حجم الشاشة | 90% to 140%, in steps of 10%. |
| Colour theme | ألوان الشاشة | **Default colours** «الألوان الافتراضية», **Blue** «أزرق», **Indigo** «نيلي», **Purple** «بنفسجي», **Green** «أخضر», **Orange** «برتقالي», **Rose** «وردي», **Slate** «رمادي». |
| Screen colour | لون الواجهة | Any colour, for example the company logo's, used on buttons and headers instead of a theme. |
| Message after a payment or a return | رسالة ما بعد الدفع أو المرتجع | **Closes by itself** «تختفي تلقائيا», **Stays until closed** «تبقى حتى الإغلاق», **Small notice only** «إشعار صغير فقط». |
| Show the unit price including tax in the items table | إظهار سعر الوحدة شامل الضريبة في جدول الأصناف | On or off. |
| Show images / Hide images | عرض الصور / إخفاء الصور | Item pictures; the same setting as the classic screen. |
| Show IDs / Hide IDs | عرض المعرفات / إخفاء المعرفات | Shows field ids, for support. Needs **Can Show Field Ids**. |
| Reset columns | إعادة ضبط أعمدة الجدول | Restores the lines grid's column order and widths. The cashier drags columns to arrange them, unless the profile has **Prevent Reorder Columns** / **Prevent Resize Columns**. |

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *The new POS screen is not installed on this machine* — «شاشة نقطة البيع الجديدة غير مثبتة على هذا الجهاز» | The app (or, for Web Browser, its page) is missing on this machine. | Upgrade the POS; restart it so the launcher downloads the runtime. |
| *Could not install the new POS screen, it is downloaded again the next time the POS starts* — «تعذر تثبيت شاشة نقطة البيع الجديدة، وسيعاد تنزيلها عند تشغيل نقطة البيع في المرة القادمة» | The downloaded runtime could not be put in place. | Restart the POS. |
| *Could not open the new POS screen: {0}* — «تعذر فتح شاشة نقطة البيع الجديدة: {0}» | The app or the browser did not start; `{0}` says why. | Act on the reason. For Web Browser, check **New Screen Browser**. |
