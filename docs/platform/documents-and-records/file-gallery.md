---
description: "The Gallery block on a record's screen: where it appears, adding, previewing, searching, sorting, replacing, deleting and reordering any number of files, saving them with the Gallery's own Save button or with the record, and the security rules that hide it or make it read-only."
entities: [GalleryItem]
---

# File Gallery

The **Gallery** is a block on a record's screen that holds any number of files: images, videos, audio,
PDF, Office documents and archives, shown as thumbnails or as a list.

An [attachment field](/platform/documents-and-records/attachments) holds one file in a named slot. The
Gallery has no slots: it is one block that takes as many files as the record needs, such as the photos
of a site visit, the drawings of a project or the scanned papers of an employee file.

![The Gallery in grid view](../../ar/platform/images/file-gallery/file-gallery-grid-en.png)

## Where the Gallery appears

Six screens have the Gallery out of the box: **Customer**, **Employee**, **Supplier**, **Remark**,
**Detailed Remark** and **Meeting Remark**. It sits on the first tab that has a **Dimensions** group, right
before that group. On one of these screens whose layout was built in the Screen Modifier's
[visual layout editor](/platform/screen-modifier/screen-modifier-visual-editor), the default Gallery is added
only when that Screen Modifier has **Allow System Modifiers** ticked.

Any other screen gets it from a Screen Modifier's **Add Blocks** grid: see
[Adding the Discussions or Gallery block](/platform/screen-modifier/screen-modifier-edit-screen#Adding-the-Discussions-or-Gallery-block).
A screen has at most one Gallery.

The same Screen Modifier's **Blocks** grid moves, renames or deletes the Gallery, including the default one:
write `gallery` in **Block title/Order**. See
[Moving blocks between pages](/platform/screen-modifier/screen-modifier-edit-screen#Moving-blocks-between-pages).

The block's title is **Gallery** unless the Screen Modifier gives it another one. It always opens
**collapsed**, and nothing is loaded until the user opens it, so a screen with a Gallery opens as fast as one
without. Dropping or pasting files on the collapsed block opens it and adds the files.

## Saving: the Gallery's Save button or the record's Save

Adding, replacing, deleting and reordering files are **pending changes**. Each pending file carries a badge (**New**,
**Replaced**, **Deleted on save**) and its own **Undo**, and the footer counts the changes next to **Undo all** and **Save**.

![Three pending changes before the save](../../ar/platform/images/file-gallery/file-gallery-pending-en.png)

Nothing reaches the database until one of two saves:

| Save | What it saves | What else happens |
|---|---|---|
| **Save** at the bottom of the Gallery | The Gallery's pending changes only. The record and its own unsaved changes are left as they are. | Nothing else: no validations, entity flows or approval rules run and the record's version does not change. The action history gets one **Gallery Modified** line. |
| The record's **Save** | The record together with the Gallery's pending changes, in one save. | Everything a record save does. The action history gets the record's usual line, then a **Gallery Modified** line. |

- The Gallery's **Save** works on a saved record in any state: draft, committed, under approval. The record
  does not have to be in edit mode.
- When only the Gallery has changes, the record's **Save** does the same as the Gallery's **Save**: the
  record itself is not saved again.
- It is disabled while nothing is pending, while a save is running, and on a **new record**. On a new
  record, files are added before the first save and saved with the record; the button's tooltip says
  *Save the record first, its gallery is saved with it*.
- After a successful Gallery save the files are shown as saved and the message *The gallery has been saved*
  appears.
- A pending change counts as an unsaved change: the usual warning appears when the user leaves the screen.
- **Refresh** discards all pending Gallery changes together with the record's other changes.
- If a save fails, the pending changes stay on the screen and can be saved again.

While changes are pending, the line next to the Gallery's **Save** shows their count, for example
*3 pending changes · saved with the gallery Save button or with the record*, with an **Undo all** button
that puts every file, name and order back as it was saved.

Each file shows its pending state on a badge:

| Badge | Meaning |
|---|---|
| New | Added since the last save. |
| Replaced | Its file was replaced since the last save. **Undo** restores the saved file. |
| Deleted on save | Marked for deletion: the tile is faded and the name crossed out. **Undo** keeps the file. |
| Upload failed | The upload did not finish. **Retry** uploads it again. |

A file being uploaded shows its progress (*Uploading… 64%*) and a button to cancel the upload.

### The action history

Every save that adds, replaces or deletes files writes a **Gallery Modified** line to the record's action
history. Its **More Info** gives the counts, for example *2 added, 1 replaced, 3 deleted*. The line carries
the record's version at the time; a Gallery save does not change it. A save that only changes the order of
the files writes no line, and a failed save writes nothing.

## Adding files

| Way | How |
|---|---|
| Upload Files | The button on the Gallery's toolbar. Several files can be chosen at once. |
| Take Photo | On a phone, the camera button next to **Upload Files**. |
| Drag and drop | Drop files anywhere on the Gallery. While dragging, the block shows how many files will be added. |
| Paste | **Ctrl+V** while the Gallery has the focus adds the files on the clipboard, such as a copied screenshot. |
| Empty Gallery | A Gallery with no files shows a drop area: *Drop files here or click to upload*. |

Uploads start at once, up to three files at the same time; the rest wait their turn. Only the link
between the file and the record waits for the save. Both saves are refused while uploads are still running
or have failed:

*Wait until the gallery uploads finish, or remove the failed ones, before saving*

## Viewing and finding files

| Tool | What it does |
|---|---|
| Grid View / List View | Thumbnails, or a table with File Name, File Type, File Size, Uploaded On and the pending state. The choice is remembered in the browser. |
| Filter chips | All, Images, Videos, Audio, PDF, Documents, Spreadsheets, Presentations, Archives, Other, each with its count. Only the types the record holds are shown. |
| Search | Filters by file name while the user types. |
| Sort On | Manual Order (the default), File Name, File Size, File Type or Uploaded On. |

![The Gallery in list view](../../ar/platform/images/file-gallery/file-gallery-list-en.png)

### The previewer

Clicking a thumbnail, or **Preview** in the file's menu, opens the file full screen. Pending files can be
previewed before the save.

![The previewer on a picture, with the zoom tools and the strip of the other files](../../ar/platform/images/file-gallery/file-gallery-previewer-en.png)

The top bar shows the file's name with its size, type, who uploaded it and when, its pending badge and
**Undo**, and its position (*3 / 12*). On the other side are **Download**, **Replace File**, the **More**
menu and the close button. **More** holds **Open in new tab**, **Print** (PDF and images) and **Delete**.
These follow the same permissions as the file's menu. A saved file deleted
from the previewer stays on screen, faded, with its *Deleted on save* badge; a new file deleted there is
removed and the previewer moves to the next file, or closes.

| File | What the previewer offers |
|---|---|
| Image | **Zoom in**, **Zoom out**, **Fit to screen** and **Rotate** in the bar at the bottom. |
| PDF | The file, with **Zoom in**, **Zoom out** and **Fit to screen**. |
| Text (txt, csv, md, json, xml, html) | The text as it is, with **Copy**, **Wrap lines** and **Text Direction**. |
| Video, audio | The browser's own player. |
| Other types (Office files, archives) | A card with the file's icon, name and size and a **Download** button. When the Google Docs preview is turned on, saved Office files are shown through it instead. |

If a file cannot be shown, the previewer says *The preview could not be loaded*, with **Download** and
**Retry**.

The arrows on the sides, or the strip of thumbnails at the bottom when the record holds 6 files or more,
move between files. Keys: the arrow keys (previous / next), **+**, **-** and **0** (zoom), **D**
(download), **Delete** (delete) and **Esc** (close). On a phone the top bar holds only the name and the
close button; **Download**, **Share**, **Replace File** and **More** move to a bar at the bottom. Swipe
sideways to move between files, and swipe down to close.

Previews of attachment fields and grid cells elsewhere use the same viewer, with a simpler bar: the file
name, **Download** and the close button.

### File types

The type, and so the filter chip and the icon, comes from the file's extension:

| Type | Extensions |
|---|---|
| Image | jpg, jpeg, png, gif, bmp, webp, svg, tif, tiff, heic, heif, ico |
| Video | mp4, webm, ogv, mov, avi, m4v, mkv, wmv, 3gp |
| Audio | mp3, wav, ogg, oga, m4a, aac, flac, wma |
| PDF | pdf |
| Document | doc, docx, odt, rtf, txt, md |
| Spreadsheet | xls, xlsx, ods, csv |
| Presentation | ppt, pptx, odp |
| Archive | zip, rar, 7z, tar, gz |
| Other | any other extension, or none |

## Changing files

Each file has a **⋮** menu:

| Item | What it does |
|---|---|
| Preview | Opens the file in the previewer. |
| Download | Downloads the file. |
| Replace File | Picks a new file in its place. The file keeps its position; its name, size, type and **Uploaded On** are taken from the new file. |
| Move Earlier / Move Later | Moves the file one place. Available only with **Sort On** = Manual Order and no filter or search. |
| Delete | Marks the file *Deleted on save*. |

![The file menu](../../ar/platform/images/file-gallery/file-gallery-menu-en.png)

A replaced or deleted file is **not kept** after the save: its old content is removed from the server,
the same way as a cleared attachment field.

### Selecting several files

The checkbox on a file (shown on hover, or by a long press on a phone) starts selection mode. Shift-click
selects a range. The toolbar is replaced by the selection bar: **Select All**, **Download** and
**Delete Selected Files**. **Esc** or the close button ends the selection.

### Keyboard

| Key, on a file | Action |
|---|---|
| Enter | Preview |
| Space | Select or unselect |
| Delete | Mark for deletion |
| Shift+F10 or the menu key | Open the file's menu |

## Reordering

With **Sort On** = Manual Order, no filter chip and no search, a drag handle appears on each file. Drag
it to move the file; in list view, drag the row. The new order is a pending change. With another sort, a
filter or a search the handle is hidden, because the order on screen is not the saved order.

From the keyboard: focus the drag handle, press **Space** to pick the file up, the arrow keys to move it,
**Space** again to drop it, or **Esc** to put it back.

## Who can change the Gallery

The record's state does not lock the Gallery: files can be added and changed on a draft, a committed or
approved document, a record under approval, a revised or printed record and in a closed period. Only the
user's permissions decide. The server checks the same rules on every save, so a request sent outside the
screen is refused too.

The Gallery is **read-only** for a user who:

- cannot write records of the type at all (**Add & Edit** = Disabled on the security profile's line, see
  [Security Profile](/platform/security/security-profiles#Add-Edit-and-Delete)), or lacks the record's own
  update capability;
- may edit only the records they created (**Edit Only Created Records**) and did not create this one;
- has a field rule on `gallery` with **Preview Type** = Disabled (below).

A read-only Gallery shows a **Read-only** label instead of **Upload Files**, has no **Save** line, and its
menus offer only Preview and Download.

Approval steps do not lock it either: a step that lists the fields that may be edited, or the fields that
are locked, leaves the Gallery as it is, because the Gallery is saved on its own, outside the approval.

### Field rules on `gallery`

The Gallery is controlled like a grid from the **Field Settings** page of the security profile or the user
(see [Field, Page, and List View Security](/platform/security/field-page-listview-security)). Write
`gallery` in **On Field**; it is offered in the suggestions for every type.

| Rule | Effect |
|---|---|
| Preview Type = Invisible | The block is hidden and its files cannot be listed. |
| Preview Type = Disabled | Read-only, as above. |
| Prevent Insert Line | No adding or replacing files: **Upload Files**, Take Photo, drop and paste are off, and Replace is hidden. Deleting and reordering still work. |
| Prevent Delete Line | No deleting files. Adding and reordering still work. |
| Prevent Copy Line | Does not apply; a row on `gallery` with it ticked is refused: *Prevent copy line does not apply to the gallery*. |

**Applicable With New Mode / Update Mode / Draft Mode** work as for any field: a row ticked only for
*Draft Mode* leaves the Gallery of a committed record editable.

### The old interface

The old web interface shows the Gallery as a read-only list (**Gallery List View**) with preview and
download, and hides it when a field rule makes `gallery` Invisible. Files can be added or changed only in
the new interface.

## Two users at once

Each user's pending changes are checked against the Gallery as saved at the moment of their save:

| Situation | Result |
|---|---|
| Both users delete the same file | The second delete is ignored. |
| One user replaces a file another user deleted | The save is refused: *A file you replaced was deleted from the gallery by another user, reload the gallery and try again*. |
| One user reorders files after another user added or deleted some | The save is refused: *The gallery was changed by another user, reload it and try again*. |
| Both users add files | Both sets are added. |

A refused save changes nothing; the user's pending changes stay on screen.

## Duplicating, deleting and restoring a record

| Action on the record | What happens to the Gallery |
|---|---|
| Duplicate | The copy starts with an empty Gallery. Attachment fields, by contrast, are copied. |
| Delete | The Gallery and its files are deleted with the record. |
| Restore a deleted record | The restored record has an empty Gallery. |

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Wait until the gallery uploads finish, or remove the failed ones, before saving* — «انتظر حتى ينتهي رفع ملفات المعرض، أو احذف الملفات التي فشل رفعها، قبل الحفظ» | A save was pressed while a file was still uploading or had failed. | Wait for the uploads, or **Retry** or delete the failed files, then save. |
| *The uploaded gallery file was not received, please upload it again* — «لم يتم استلام ملف المعرض المرفوع، برجاء رفعه مرة أخرى» | The server did not receive a pending file's content. | Delete the file and add it again, then save. |
| *The gallery was changed by another user, reload it and try again* — «تم تعديل معرض الملفات بواسطة مستخدم آخر، أعد تحميله وحاول مرة أخرى» | The order sent with the save does not list exactly the Gallery's files: another user added or deleted files meanwhile. | **Refresh**, then make the change again. |
| *A file you replaced was deleted from the gallery by another user, reload the gallery and try again* — «أحد الملفات التي استبدلتها تم حذفه من معرض الملفات بواسطة مستخدم آخر، أعد تحميل المعرض وحاول مرة أخرى» | The replaced file no longer exists. | **Refresh**, then add the new file again. |
| *The gallery file {0} already exists* — «ملف المعرض {0} موجود بالفعل» | The same new file was sent twice. | **Refresh**, then add the file again. |
| *Save the record first, its gallery is saved with it* — «احفظ السجل أولاً، وسيتم حفظ معرض الملفات معه» | A Gallery save was requested for a record that is not saved yet. | Save the record; its pending files are saved with it. |
| *You are not allowed to view the gallery of {0}* — «غير مسموح لك بعرض معرض ملفات {0}» | A field rule makes `gallery` Invisible for this user. | Ask an administrator if the user should see it. |
| *You are not allowed to change the gallery of {0}* — «غير مسموح لك بتعديل معرض ملفات {0}» | The Gallery is read-only for this user (see [Who can change the Gallery](#Who-can-change-the-Gallery)). | Ask an administrator for the permission. |
| *You are not allowed to add files to the gallery of {0}* — «غير مسموح لك بإضافة ملفات إلى معرض ملفات {0}» | A field rule with **Prevent Insert Line** on `gallery`. | Ask an administrator for the permission. |
| *You are not allowed to delete files from the gallery of {0}* — «غير مسموح لك بحذف ملفات من معرض ملفات {0}» | A field rule with **Prevent Delete Line** on `gallery`. | Ask an administrator for the permission. |
| *Prevent copy line does not apply to the gallery* — «منع نسخ السطر لا ينطبق على معرض الملفات» | A field rule on `gallery` has **Prevent Copy Line** ticked. | Untick it. |

## From other programs

The same Gallery can be read and changed without its screen. Every way saves as the Gallery's **Save** button does — without saving the record, with one **Gallery Modified** line in its history — and all but Groovy apply the user's own rights on the Gallery:

| From | How |
|---|---|
| An integration | The REST API: [Managing a Record's Gallery](/integration/nama-erp-api#Managing-a-Records-Gallery) |
| A Web App page or an HTML widget | [`nama.gallery`](/integration/custom-front-ends-web-apps#namagallery) |
| A Web App endpoint or an entity action in Groovy | [`nama.gallery` and `nama.changeGallery`](/integration/nama-server-api-for-groovy#The-gallery), not bound by the user's rights |
| An AI assistant | The MCP tools `ListGalleryFiles` and `ChangeGalleryFiles` ([Nama ERP MCP Server](/modules/ai/ai-mcp-server)) |

## Related pages

- [Attachments](/platform/documents-and-records/attachments) — single-file attachment fields on the header and on grid lines.
- [Screen Modifier — Edit-Screen Modifications](/platform/screen-modifier/screen-modifier-edit-screen) — adding the Gallery to a screen, and moving, renaming or deleting it.
- [Field, Page, and List View Security](/platform/security/field-page-listview-security) — field rules, including rules on `gallery`.
