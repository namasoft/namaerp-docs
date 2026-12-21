---
title: EASupplyChainMergeDocLines
module: supplychain
entities: [EntityFlow]
---


<div class='entity-flows'>

# EASupplyChainMergeDocLines

## Overview

Consolidates multiple document lines containing the same item into single lines by merging quantities and combining similar items. Uses configurable dimension criteria to determine which lines should be merged, allowing for flexible consolidation based on inventory dimensions like size, color, lot, warehouse, and other tracking attributes.

## When This Action Runs

The merge must happen before the document calculations, so that the base quantity, the line values, the totals and the stock effect are all calculated from the merged lines. Use one of these target actions:

- **Pre Update Calculated Fields** (`PreUpdateCalculatedFields`): the usual choice, merges on every save.
- **Add Draft** (`SaveDraft`): merges when a draft is saved; the calculations run when the document is saved for real.
- **Manual** (`Manual`): the merged lines are calculated by the save that follows: tick **Requires Commit On Manual** on the entity flow, or save the document after running the flow from its screen.
- **Init** (`Init`) and **After Applying Default Values Template** (`AfterTermplate`): merge while the new document is being prepared, before its first save.

Saving an entity flow that runs this action on any other target action is refused. A flow saved before this check existed still runs, but every document it runs on is saved with a warning naming the flow, the line and the allowed target actions, until the flow is corrected. The later target actions leave values calculated before the merge: **Post Commit**, for example, runs after the stock effect is built from the unmerged lines and leaves invoice lines with the value of the first line only.

## How It Works

1. **Creates merge options** - Builds StockDockInInvoiceCollectionOptions from parameters
2. **Copies document lines** - Creates a working copy of all document lines
3. **Applies merge logic** - Uses SCDocFromDocCopier.mergeLines() to consolidate similar lines
4. **Determines similarity** - Lines are considered mergeable if they have:
   - Same item
   - Matching dimensions (based on parameter settings)
   - Compatible attributes for consolidation
5. **Combines quantities** - Adds up the quantity (converted to the first line's unit), the second-unit quantity, measure quantity, pricing quantity and weights into the first line, then recalculates its base quantity
6. **Replaces document lines** - Clears original lines and replaces with merged results
7. **Returns success** - Processing always succeeds unless system errors occur

## Parameters

**Parameter 1:** doNotConsiderSize (Optional) - true/false to ignore size when merging (default: false)

**Parameter 2:** doNotConsiderColor (Optional) - true/false to ignore color when merging (default: false)

**Parameter 3:** doNotConsiderRevisionId (Optional) - true/false to ignore revision when merging (default: false)

**Parameter 4:** doNotConsiderBox (Optional) - true/false to ignore box when merging (default: false)

**Parameter 5:** doNotConsiderLotId (Optional) - true/false to ignore lot ID when merging (default: false)

**Parameter 6:** doNotConsiderWarehouse (Optional) - true/false to ignore warehouse when merging (default: false)

**Parameter 7:** doNotConsiderMeasures (Optional) - true/false to ignore measurements when merging (default: false)

**Parameter 8:** doNotConsiderSerial (Optional) - true/false to ignore serial numbers when merging (default: false)

**Parameter 9:** doNotConsiderLocator (Optional) - true/false to ignore locator when merging (default: false)

## Database Tables Affected

- **BasicSCDocumentLine** - Replaces existing lines with merged consolidations
- **Item Dimensions** - Merges dimension data according to parameter settings
- **Inventory Tracking** - Consolidates tracking information based on merge criteria

**Module:** supplychain

**Full Class Name:** `com.namasoft.modules.supplychain.domain.utils.plugnplay.EASupplyChainMergeDocLines`

**Document Type:** Supply Chain Documents with Multiple Item Lines

**Related Actions:**
- Document line management entity flows
- Item consolidation utilities
- Inventory dimension processing actions


</div>

