[Developer guides and tools](../../README.md)

<a id="consolidation-record"></a>

# Developer Resources Migration and Provenance Record

Trace the imported guides and tools through their source map, preserved snapshots and URL mappings. The initial local consolidation on 28 October 2026 combined the sibling KnowledgeBase and Other_Projects folders; both originals remained intact and had no .git history to import.

<a id="guide-every-original-file-is-accounted-for"></a>

## Every original file is accounted for

- source-map.csv records the 51 retained original files from the two supplied folders, original SHA-256 digests, sizes, destinations and dispositions.
- `legacy/Other_Projects/Linux_Commands/` preserves the imported Linux reader scripts, generator and test as gzip snapshots. Their decompressed bytes match the original source map. The redesigned files in `apps/linux-command-reference/` are maintained separately and checked by `npm run check:linux`.
- legacy/ retains the original repository READMEs as README.original.md.gz, documentation indexes as documentation.md.gz and AI add-ons HTML as ai-coding-addons.html.gz. Lossless compression keeps the exact imported bytes out of document indexes that also scan plain-text files. The provenance check decompresses each archive before comparing its original SHA-256 checksum.
- The existing README.original.md, documentation.md and ai-coding-addons.html paths contain clearly labeled reading copies with repaired links. Maintained README navigation pages, original Jekyll configurations and the Linux workflow remain alongside them. The source map points to the unchanged archives, not the repaired copies.
- Identical layouts, CSS and favicon assets were deduplicated.
- Personal Copilot application state is excluded, with its checksum recorded and its role replaced by configuration guidance.

Run node scripts/verify-migration.cjs --sources ../ to verify source coverage, unchanged original checksums and destination presence. This check is optional outside this local workspace.

Use an archive tool to inspect or extract a snapshot into a separate directory; do not decompress over the repaired reading copy.

<a id="guide-intentional-consolidation-changes"></a>

## Intentional consolidation changes

Local and cross-repository links and published metadata were updated. Long-form course content and the utility implementations were retained.

The AI add-ons browser reader is generated from the Markdown guide, including the newer SonarQube registration clarification. Its [compressed original HTML](legacy/ai-coding-addons.html.gz) is preserved for comparison. The current local Atlas has 14 role paths; its application, storage keys and backup behavior were retained.

The Compose example now reads passwords from environment variables and binds published ports to loopback. Its README explains .env setup. Imported image tags were retained and were not deployment-tested.

No reuse license was supplied. LICENSE records the pending owner decision without granting new permissions.

<a id="guide-publication-and-historical-boundaries"></a>

<a id="publication-still-needs-an-owner-action"></a>

## Publication and historical boundaries

The consolidation was initially a local operation and did not create, rename, push, archive or delete GitHub repositories. The destination is now [gcfernando/developer-guides-and-tools](https://github.com/gcfernando/developer-guides-and-tools), with a [published documentation site](https://gcfernando.github.io/developer-guides-and-tools/). The original import record remains a historical description of that initial step.

Use url-map.csv to prepare redirects at each original hosting location. Old repository names, raw file links, fragment links and GitHub Pages URLs need separate consideration. Source layout changes do not automatically preserve old URLs.

The destination site's baseurl is /developer-guides-and-tools. Update it and the application canonical URLs if a different final name or custom domain is chosen.

Before moving the Atlas to another browser storage context, export a JSON progress backup and restore it in the new context.

## Import helper

import-sources.py is the one-time provenance/import helper. It refuses to rerun after source-map.csv exists; normal maintenance does not use it. page-routes.json records the initial imported routes; the complete public route map is generated in _data/routes.json by scripts/build-catalog.cjs.
