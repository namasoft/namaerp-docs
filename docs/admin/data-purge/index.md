---
# Handcrafted landing — GenNamaDocsIndex skips this file because of the .custom-index
# marker in this folder (see hasHandcraftedHomePage in GenNamaDocsIndex.java)
title: Data Purge
description: "Landing page for the Nama ERP data purge: what it does, how to prepare and configure it, the pre-flight check and dry run, running and resuming it, and verifying the result."
---

# Data Purge

A data purge deletes the detail of old, closed years up to a cut-off date and carries every balance forward on roll-up documents, so that a database that has grown for a decade becomes small and fast again without changing a single figure the business reports. It is a one-way operation that runs for hours, so it is planned like a migration: prepared over days, checked, rehearsed with a dry run, then run in a quiet window.

Read the pages in order the first time.

## Understand it

<LandingGrid>
  <LandingCard icon="🧭" title="What a Data Purge Does" link="/admin/data-purge/data-purge-overview.md" details="What is deleted, archived, marked and carried forward, and what stays untouched." />
  <LandingCard icon="❓" title="Limitations and FAQ" link="/admin/data-purge/data-purge-faq.md" details="What the purge does not do, and the questions asked at almost every customer." />
</LandingGrid>

## Prepare and configure it

<LandingGrid>
  <LandingCard icon="🧰" title="Preparing a Database for a Purge" link="/admin/data-purge/data-purge-preparation.md" details="Backup, archive database, purge period, closing entries, roll-up books and terms, indexes and queues." />
  <LandingCard icon="⚙️" title="The Purge Configuration Screen" link="/admin/data-purge/purge-configuration-screen.md" details="Every field and grid, the three behaviours per document type, the actions and the statuses." />
  <LandingCard icon="🔎" title="Pre-flight Check and Dry Run" link="/admin/data-purge/purge-preflight-and-dry-run.md" details="Open the Purge Monitor, read the checks, clear every refusal and read the dry run counts." />
</LandingGrid>

## Run it

<LandingGrid>
  <LandingCard icon="▶️" title="Running a Purge" link="/admin/data-purge/running-a-data-purge.md" details="Start the run, follow the stages and the total progress, and know how long it takes." />
  <LandingCard icon="🔁" title="When a Purge Fails" link="/admin/data-purge/purge-failure-and-resume.md" details="Where the error shows, why it is urgent, how to resume and what is safe to repeat." />
  <LandingCard icon="✅" title="After the Purge" link="/admin/data-purge/after-a-data-purge.md" details="What to verify, the known harmless differences, database space and the archive database." />
</LandingGrid>

## Not a purge: starting over

<LandingGrid>
  <LandingCard icon="🧹" title="Master Files Only Database (Beta)" link="/admin/data-purge/master-files-only-database.md" details="The utility that deletes every document and balance of a copy of a database and keeps the master files and settings." />
</LandingGrid>
