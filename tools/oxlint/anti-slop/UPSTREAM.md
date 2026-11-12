# Anti-slop provenance

- Source: https://github.com/dmmulroy/anti-slop
- Source commit: `13909c9e07590f5a85d93c62712259fe14a883f7`
- Installed from: `skills/install-anti-slop/assets/anti-slop/` at that commit
- Installed paths: `tools/oxlint/anti-slop/index.ts`, `rules/`, `shared/`, `effect/`, and `vendor/`
- Verification: the installed files matched the asset directory in a fresh clone at the source commit (`diff -qr` reported no differences) before this provenance file was added.
- Local deviations: none to the copied plugin source. This project enables the generic rules in `.oxlintrc.json`; the optional Effect rules are not enabled because this project does not directly depend on Effect.

The nested `vendor/eslint-stylistic/UPSTREAM.md` records the provenance of that included rule and its license.
