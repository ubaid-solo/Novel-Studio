# Novel Studio

[Open the free web edition](https://novel-studio-ubaid.vercel.app/) and choose Open demo to explore The Last Ferry. All tools are free. There is no sign-in, billing, AI service or cloud sync.

## Keep your work safe

The web edition stores the workspace in localStorage for the current origin, device and browser profile. Keep independent JSON backups before large changes. Clearing site data can remove the workspace. A daily browser copy is best effort and shares the same storage quota. A recovery download is available in Backup & Restore when space permits. Restore replaces the workspace. Import only trusted backups.

## Local edition

Download this repository and unzip it. Install Python 3.10 or newer and run Start.bat on Windows or run python studio.py from this directory. Open http://127.0.0.1:37421/ and stop the server with Ctrl+C. Keep index.html and english.js beside studio.py. The server stores a rolling 30 SQLite workspace revisions under %LOCALAPPDATA%/NovelStudio or ~/NovelStudio. This database is separate from web storage. Use Backup and Restore to move a workspace. The local server is intended for one writer and one open tab.

World uses bundled Leaflet and online OpenStreetMap tiles. The map provider receives map requests, including the viewed area. Manuscript content and pin labels stay local. Positions are approximate. Keep leaflet.js, leaflet.css and leaflet-LICENSE.txt with the app.

Dashboard ZIP backup includes workspace.json with the manuscript, summaries, portraits, cover and journal. Restore the original ZIP or extracted JSON through Settings. Number highlighting requires CSS Custom Highlights. Confirm conversion only after reviewing the highlighted words.

## Writer workflows

- Dashboard groups active novels, archived work and import. The editor has a single chapter dropdown and a new chapter button. Chapters supports part labels, summaries, POV and targets.
- Scene bodies use horizontal separators in chapter HTML. Back up before restructuring. Use the main editor for chapters with tables.
- Review supports literal and flexible search, case and word controls, selected changes, recovery snapshots and undo. A multiline replacement may reset formatting with confirmation. Table-destructive replacements are blocked. Comments can track quoted text and be reattached after edits.
- English spelling uses a locally bundled dictionary derived from SCOWL en_US. See the copyright and permission notices in english.js. Some inflections and names may need manual review.
- Ledger supports categorized transactions and balanced journal postings. Use the same unit throughout a novel. Report date includes undated legacy rows. Preview journal lines before posting. Reverse errors with an opposite entry.
- Import TXT, Markdown or DOCX, then choose the existing destination or create a separate novel. Numbered chapter headings split a batch. Matching titles and identical plain text are skipped on append. DOCX preserves basic marks and tables. DOCX export includes chapter headings and text. Use browser print for PDF.

## Verification and known gaps

Run python testlocal.py with port 37421 free to check SQLite, stale writes, dictionary delivery and Leaflet delivery. Run python qa.py to generate qa.html beside index.html, then open qa.html in a modern browser. This test copy uses in-memory storage, automatically confirms dialogs and suppresses native downloads, file chooser and print. Do not enter personal data there. Tests dispatch button clicks and check selected outcomes. They do not prove every action or OS dialog works.

The full 22-phase requirements remain in progress. The editor uses browser editing commands. SQLite stores revision JSON instead of normalized per-entity tables. Dedicated structured scene IDs in prose, lossless formatting and snapshot restore for every metadata type, full calendar and continuity rules, historical graph filters, series-wide search, multi-ledger accounting, paginated export fidelity, complete Windows packaging, large-manuscript performance and accessibility certification remain open. The commercial licensing phase is intentionally excluded.

## Planning and month-end review

Weeks start Monday and use chapter opening dates. The December report is a fixed snapshot. The journal, unlike the snapshot, responds to filters and new postings. Occupancy and daily receipts are estimates. Property and character badges show keyword mentions. The earlier draft field can contain imported Markdown. Keep local backups before importing.

## Automatic chapter import

Import runs locally when appending or creating a book. Repeated plain text in the batch, destination or saved baseline is skipped after case and whitespace normalization. A changed chapter with a matching title prompts before appending. No existing chapter is overwritten.

The English-language rules select up to three source sentences for a summary, use the first recognized date for the timeline, and detect named people, relationships and purchases. Established cards are reused. Check inferred owners and names, especially for ambiguous aliases. Portraits are not generated during import.

Explicit, dated USD cash or bank receipts and expenses with a recognized subject and category can post automatically. Other matches, including estimates and possible duplicate amounts, appear under Ledger → Imported amounts without affecting balances. Review or dismiss them there. Automatic journal entries are marked Auto and can be reversed. Editing or removing text never silently reverses posted transactions.
