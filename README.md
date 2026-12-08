# Remote access atlas

[Open the interactive atlas on GitHub Pages](https://hisokascripter.github.io/soc-remote-access-atlas/)

An illustrated field guide for SOC analysts. The 85 profiles cover Windows administration, remote support and RMM, SSH and file services, cloud access, and network or hardware consoles.

Search for an executable, service, or port. Each profile diagrams who opened the connection, shows representative process trees on the receiving endpoint, and includes synthetic network observations, example command lines, and investigative follow-ups. Hover, tap, or focus a process to inspect it. Use **Copy link** to share the selected profile. The [six practice cases](https://hisokascripter.github.io/soc-remote-access-atlas/#practice) and [reading guide](https://hisokascripter.github.io/soc-remote-access-atlas/#guide) are included.

## Reading the data

The examples are fictional. Hosts use the reserved `.example` domain and IPs come from documentation ranges. Each profile has its own source links under **Client commands, service names and sources**. Common references include vendor manuals, [Microsoft Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon), [MITRE ATT&CK](https://attack.mitre.org/techniques/T1219/002/) and [CISA's remote access software guidance](https://www.cisa.gov/sites/default/files/2023-06/guide_to_securing_remote_access_software.pdf).

A branch depicts one possible process relationship. Versions, service configuration, pre-existing sessions and sensor coverage affect what appears on a real host. Validate evidence against your environment.

## Run or publish

Open `index.html` locally with the `assets/` directory beside it, or serve the directory using any static web server. The app has no build step, package installation, account, telemetry or runtime API. Search and interactions stay in the browser. External references open only when a reader follows a link.

For GitHub Pages, publish from the root of the `main` branch. Keep `.nojekyll` at the root. All local asset URLs are relative so the site also works under a repository subpath.

## Source files

| File | Purpose |
| --- | --- |
| `index.html` | Site layout, evidence guide, and practice cases |
| `assets/profiles.js` | All 85 profiles, including endpoint and operator examples, synthetic hosts, flows and references |
| `assets/app.js` | Catalog filtering, URL navigation, diagrams, process inspectors, and accessible controls |
| `assets/style.css` | Responsive layout and diagram styling |
| `assets/mark.svg` | Site icon |

Profile links use a lowercase slug, for example [PsExec / PSEXESVC](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=psexec-psexesvc) and [PowerShell remoting over WinRM](https://hisokascripter.github.io/soc-remote-access-atlas/#profile=powershell-remoting-over-winrm).
