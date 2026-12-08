# Systems management and remote access atlas

[Open the live atlas](https://hisokascripter.github.io/soc-remote-access-atlas/) · [Coverage and sources](https://hisokascripter.github.io/soc-remote-access-atlas/coverage.html)

A searchable visual reference for SOC analysts. It contains **1,851 profiles** across 16 collections, including the original 85 remote-access scenarios and 1,766 general management profiles. These counts describe scenarios and tools, not distinct executable names.

Start with [Microsoft Management Console](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=mmc-exe), [a local reg.exe query](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=reg-exe), [Remote Registry](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=remote-registry), or [PsExec](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=psexec-psexesvc). Search by executable, console document, alias, role or port. Hover, tap or focus a process to see the example and its role.

Each illustrated network path uses documentation-range addresses. A single-machine management example has no invented remote peer. Missing parentage and deployment-dependent networking are explicitly identified. Individual entries link to their sources. The [coverage page](https://hisokascripter.github.io/soc-remote-access-atlas/coverage.html) explains the reference sweeps, grouping policy and limits.

## Compare local and remote activity

[Browse all comparisons](https://hisokascripter.github.io/soc-remote-access-atlas/#comparisons). Eight read-only Windows operations appear on 13 catalog entries. Choose **Local** or **Remote** to follow the command line, operator and destination processes, and network observations together. **Compare both command lines** displays both examples and any target selection made in the application. For example, [remote Registry](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=reg-exe&mode=remote) names the target in the command line, while [Computer Management](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=mmc-exe&mode=remote) selects the target in the console. **Copy link** preserves the selected mode.

The **Dark mode** switch is in the header on both the atlas and coverage page. The initial theme follows the operating system. An explicit choice is stored in the current browser when storage is available.

## Run and publish

Open `index.html` with its `assets/` directory alongside it or serve the repository with any static web server. No build, package installation, accounts or application telemetry are required. The live app uses branch publishing from `main` at the repository root.

For an offline data and navigation check, run `node scripts/validate.mjs` with Node.js 18 or newer. The optional `--check-urls` flag also contacts the external reference sites.

## Repository contents

- `assets/profiles.js` contains the original remote-access scenarios.
- `assets/management.js` contains the additional administration profiles.
- `assets/scenarios.js` and `assets/comparison-view.js` define and display the paired examples. Theme preferences and colors live in `assets/theme.js` and `assets/theme.css`.
- `assets/app.js`, `assets/style.css`, and `index.html` implement the shared viewer.
- `coverage.html` and `evidence/` document the source inventories and reconciliation.
