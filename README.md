# Systems management and remote access atlas

[Open the live atlas](https://hisokascripter.github.io/soc-remote-access-atlas/) · [Coverage and sources](https://hisokascripter.github.io/soc-remote-access-atlas/coverage.html)

A searchable visual reference for SOC analysts. It contains **1,870 profiles** across 17 collections, including the original 85 remote-access scenarios and 1,785 management and VPN client profiles. Several profiles can share an executable name.

Start with [Microsoft Management Console](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=mmc-exe), [a local reg.exe query](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=reg-exe), [Remote Registry](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=remote-registry), or [PsExec](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=psexec-psexesvc). Search by executable, console document, alias, role or port. Hover, tap or focus a process to see the example and its role.

Each illustrated network path uses documentation-range addresses. A single-machine management example has no invented remote peer. Missing parentage and deployment-dependent networking are explicitly identified. Individual entries link to their sources. The [coverage page](https://hisokascripter.github.io/soc-remote-access-atlas/coverage.html) explains the reference sweeps, grouping policy and limits.

## Follow a user action

[Follow a workday](https://hisokascripter.github.io/soc-remote-access-atlas/#action=win-startup&study=workday) in 14 steps, or start with [User actions](https://hisokascripter.github.io/soc-remote-access-atlas/#activity), [Processes](https://hisokascripter.github.io/soc-remote-access-atlas/#processes) or [Services](https://hisokascripter.github.io/soc-remote-access-atlas/#services). The activity guide links 386 user actions in 24 categories, 449 process names and 320 service or background process entries. Some activities also appear in the tool atlas.

- **Sequence** shows what the user, application and supporting services do. Each component is marked as starting, already running, conditional or able to reuse an instance.
- **Parent tree** groups possible launch relationships by device. A client and service can communicate without appearing in the same tree. A missing parent is left open.
- Click an image to compare other actions that can involve it. Search by the full image path, service short name, per-user instance or recorded event ID. Try [svchost.exe](https://hisokascripter.github.io/soc-remote-access-atlas/#process=svchost.exe), [a Word attachment](https://hisokascripter.github.io/soc-remote-access-atlas/#action=outlook-open-word) or [a VPN connection](https://hisokascripter.github.io/soc-remote-access-atlas/#action=connect-globalprotect).
- **How to verify it** describes records that can corroborate the action. Confirm the host, account, session and result. A running process or a background check-in alone cannot establish who operated a device.

The [action index](evidence/user-actions.tsv) lists each example, its components and its direct link. Windows is the primary platform. Linux units and macOS background processes have system-specific inspection examples. The timelines use documented roles and illustrative commands. They cannot enumerate every dependency on a particular build or reproduce a real host’s activity.

## Compare local and remote activity

[Browse all comparisons](https://hisokascripter.github.io/soc-remote-access-atlas/#comparisons). 636 comparisons are available on 641 catalog entries across the atlas. Use them as illustrated evidence, especially where an ellipsis marks omitted arguments. Choose **Local** or **Remote** to follow the command line, operator and destination processes, and network observations together. **Compare commands, processes and traffic side by side** displays the two command lines, process trees and network observations together. For example, [remote Registry](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=reg-exe&mode=remote) names the target in the command line, while [Computer Management](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=mmc-exe&mode=remote) selects the target in the console. **Copy link** preserves the selected mode.

[VPN profiles](https://hisokascripter.github.io/soc-remote-access-atlas/#vpn) compare a local client with an active tunnel or peer session. [GlobalProtect](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=globalprotect-pangps-and-pangpa&mode=remote) separates PanGPA, PanGPS and the optional HIP helpers. The [coverage index](evidence/comparison-review.tsv) records a decision for every profile.

The **Dark mode** switch is in the header on both the atlas and coverage page. The initial theme follows the operating system. An explicit choice is stored in the current browser when storage is available.

## Run and publish

Open `index.html` with its `assets/` directory alongside it or serve the repository with any static web server. No build, package installation, accounts or application telemetry are required. The live app uses branch publishing from `main` at the repository root.

For an offline data and navigation check, run `node scripts/validate.mjs` with Node.js 18 or newer. The optional `--check-urls` flag also contacts the external reference sites.

## Repository contents

- `assets/profiles.js` contains the original remote-access scenarios.
- `assets/management.js` contains the additional administration and VPN profiles.
- `assets/scenarios.js` and `assets/comparison-view.js` define and display the paired examples. Theme preferences and colors live in `assets/theme.js` and `assets/theme.css`.
- `assets/activity-data.js` and `assets/service-data.js` hold the activity and service references. `assets/activity.js` builds the reverse index and walkthrough. `assets/activity.css` styles these views.
- `assets/app.js`, `assets/style.css`, and `index.html` implement the shared viewer.
- `coverage.html` and `evidence/` document the source inventories and reconciliation.
