# Release audit flags (DeckyHub safety warnings)

DeckyHub shows a "Safety at a glance" box on each plugin. Most of it comes from
the automated audit run by Decky Extended Plugins
(`beallio/decky-plugins-extended`, `audit_plugins.py`), which scans every
release ZIP. DeckyHub maps the audit's rule IDs to warnings in
`mazillka/deckyhub-registry`, `scripts/build_release_index.py` (`WARNINGS`). The raw results
are at <https://decky-extended-plugins.beallio.com/audit.json> (rule IDs only,
no file paths).

As of v1.4.1 (checked 2026-11-29), GameVault shows three warnings. None is
caused by hidden or harmful code. Each one is explained below with the fix we
would make. **They are deliberately left alone for now.** Do the fixes as part
of a release that already needs a new feature, not as a standalone release.

## "Very high risk: Download includes code that is not in GitHub"

Rule: `ZIP_ONLY_SCRIPT` (DeckyHub maps `ZIP_ONLY_*` and `MODIFIED_SOURCE_FILE`
to this warning).

**Cause:** the zip and the repo use different folder layouts. The repo keeps
`scripts/`, `conf_schemas/` and `init.json` under `defaults/`, and
`build_release.py` places them at the plugin root in the zip, the way Decky's
plugin template does. The auditor strips the top-level `GameVault/` folder and
then looks for the same path in the repo. It doesn't know about `defaults/`, so
every script looks absent. Apart from the built `dist/` bundle, which the auditor
skips, every file in the zip is in git. (On 2026-11-29, 67 of the 321 audited
plugins had this flag.)

**Fix:** move `defaults/scripts`, `defaults/conf_schemas` and
`defaults/init.json` to the repo root. Update `build_release.py` and the Ally
deploy to match. Then make sure the files in the zip are byte-identical to the
committed files: `build_release.py` converts 41 files to LF, and a content
mismatch triggers `MODIFIED_SOURCE_FILE`, which shows the same warning. Commit
those files as LF, using `.gitattributes` `eol=lf` and `git add --renormalize`.

Alternative: ask the auditor to map `defaults/` paths (needs the user's OK to
post an issue there).

## "Changes system startup"

Rule: `PERSIST_LD_PRELOAD`. It matches any occurrence of the text `LD_PRELOAD`,
including comments.

**Cause:** the Epic, GOG and Amazon launchers export `LD_PRELOAD` for one game
process to load lsfg-vk (frame generation). `shared.sh` and `main.py` clear
it. Nothing touches system startup or persists beyond the game process.

**Decision:** keep it. The only way to clear the flag is to hide the text from
the regex, which would make the code less honest, not safer.

**Real bug found while checking:** `defaults/scripts/Extensions/Amazon/amazon-launcher.sh:144`
preloads the folder `$HOME/.local/lib/` instead of
`$HOME/.local/lib/liblsfg-vk.so`. GOG and Epic were already fixed
(HARDENING_TASKS.md #10 and #55). Fix it alongside the rest.

## "Reads private data"

Rule: `SENSITIVE_ENV_HARVEST`. It flags any line with `os.environ` and one of
the words password, token, secret, key or api.

**Cause:** `defaults/scripts/gog.py:32` reads `AUTH_TOKENS`. That variable only
holds the path to GameVault's own `gog_auth.json`, set in
`Extensions/GOG/settings.sh`.

**Fix:** rename `AUTH_TOKENS` to `GOG_AUTH_PATH` in `gog.py`, `settings.sh`,
`login.sh` and `store.sh`. Prefixing it with the plugin name isn't enough,
because the auditor only downgrades the finding and DeckyHub still sees the
rule ID.

## Not from the audit

- **"Not fully scanned · 3/4":** DeckyHub's own virus scans
  (VirusTotal/MetaDefender).
- **"Fork":** the repository is a GitHub fork of junkstore.
- **"AI":** commits carry Claude co-author lines.
