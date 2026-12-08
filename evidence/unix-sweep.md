# Unix, macOS, and infrastructure management coverage

This expansion contains 951 tool/scenario records. A named entry point, app, subcommand scenario or platform-specific implementation is a learning profile. Several can resolve to the same binary. Package and OS release changes can add or remove tools.

## Discovery passes

1. The Linux inventory joined Debian stable (trixie) [manual package indexes](https://manpages.debian.org/trixie/) against the archive’s [amd64 and architecture-independent Contents listings](https://deb.debian.org/debian/dists/trixie/). The scan examined 121 package index candidates across main and contrib. Membership required an exported bin/sbin command path and matching English section 1 or 8 manual. This filters service-unit filenames, protocol subcommands masquerading as executable names and administrator-guide pages. Script entrypoints are included. The scan identified 584 selected package-command candidates. 582 yielded a usable manual description automatically. DNF and Skopeo had different manual layouts and were recovered individually.
2. Package families included Linux system and boot services, util-linux, procps, iproute2, networking and firewall tools, kernel modules, storage and filesystems, LVM, device inventory, account management, MAC policy, audit, package and job management, NFS, CUPS, virtual machines and container administration. The [systemd upstream manual index](https://www.freedesktop.org/software/systemd/man/latest/), split packages and manual cross-references recovered client tools absent from the primary systemd package such as coredumpctl, userdbctl, homectl and bootctl. Searches for additional implementation families recovered distro tools, backup utilities and non-Debian package managers.
3. The Apple pass inventoried sections 1 and 8 in the [Xcode/macOS manual mirror](https://keith.github.io/xcode-man-pages/), then selected platform-management functions. Native apps and commands without usable mirrored manuals were checked separately using Apple Support and Apple Platform Deployment. The mirror reproduces system manuals and is not published by Apple. OS release and Xcode version matter. Look up the installed manual for exact local availability.
4. The infrastructure pass checked first-party cloud, Kubernetes, container, hypervisor, database and configuration-management manuals. Separate client coverage includes AWS, Azure, Google Cloud, OpenStack, OCI, IBM Cloud, DigitalOcean, Linode, Hetzner, Docker and Compose, CRI, Helm, OpenShift, Terraform, OpenTofu, Pulumi, Ansible, Chef, Salt, Puppet, Proxmox and others. Resource-listing requests are client observations. A version request is explicitly local unless the command obtains a server version too.
5. A gap sweep compared accounts and directory services, backups, distributions and system startup, fleet controllers, Apple GUI apps and FreeBSD administration. FreeBSD platform records were checked against the [FreeBSD 14.3 source branch](https://github.com/freebsd/freebsd-src/tree/releng/14.3) and cite an actual manual file. Read-only observations were favored over changes.

## Interpretation and exclusions

Linux examples use one possible interactive shell. GUI apps can be activated through launchd and LaunchServices. Service profiles explicitly distinguish background managers from the user asking for information. A local command, help display, or redacted process event is not a TCP connection. Network-capable clients often speak to Unix sockets or configurable API endpoints. The catalog does not invent remote addresses for these cases.

Subcommand manuals from tools such as ip, tc, docker and kubectl are not separate binary identities. Architecture-specific links, pure formatters, shell grammar, missing or unverified names, packaging-internal generators, ordinary text manipulation, retired variants without a corroborating manual, and unattended service workers were generally excluded. Console/app bundles, multicall names and wrappers remain distinguishable in the entries. The set does not claim all commands in every Unix distribution, macOS build, management appliance or third-party product. Site-specific plugins and internal tooling require local package and endpoint inventories.

## Counts by displayed platform

- Alpine Linux — 1
- FreeBSD — 49
- Linux — 747
- Linux / macOS / Windows — 5
- Linux / macOS / Windows where supported — 39
- Linux / supported platforms — 5
- Linux / supported runtime hosts — 5
- Proxmox VE (Linux host) — 7
- SUSE Linux — 1
- macOS — 91
- macOS / Linux — 1

## Verification notes

All records have a role, example command line or explicitly marked excerpt, a process-context note, an investigation pivot and a per-tool source. The package manual extract was validated by reading each selected command’s own manual. Mac command links were tested against the mirror. The MySQL manual was verified using the public web reader after its site denied the scripted client. The OpenSUSE page was recovered through search after a transient timeout. The Alpine package-manager record cites the project’s own apk-info manual source.

## Independent runtime and gap audit

The follow-up pass checked 125 additional or overlapping package indexes against package-exported executable paths. It added 117 distinct management profiles in performance and BPF observation, packet-capture utilities, name services, firewall status, UEFI/Thunderbolt/NVMe/SCSI inventory, device mapper, virtualization, storage, service configuration and distribution management. Examples include perf, strace, tshark, curl, ipmitool, ufw, lastlog2, lsb_release, nvme, dmsetup, qemu-img, smbstatus and dkms. Name variants and launchers are searchable aliases when the selected task and implementation are the same. Libraries, server collection workers, interchangeable front ends, instruction-generating development tools and specialized SCSI protocol operations were not mechanically counted as new general-management profiles.

A separate flag review compared Unix sample arguments with the cited manuals. Combined short flags and features documented in subcommand manuals were checked separately. Examples for memory_pressure, softwareupdate, needrestart, nm-online, tracepath, systemd-sysctl and others were corrected or made explicitly redacted. The audit also distinguished process image from command entry point on Docker Compose, a D-Bus client from fwupd, cron/launchd context from interactive shell parents, and a chronyc command socket from upstream NTP traffic. Review sources include the [macOS memory_pressure manual](https://keith.github.io/xcode-man-pages/memory_pressure.1.html), [chronyc](https://manpages.debian.org/trixie/chrony/chronyc.1.en.html), [nm-online](https://manpages.debian.org/trixie/network-manager/nm-online.1.en.html) and [Docker Compose version](https://docs.docker.com/reference/cli/docker/compose/version/).

The closing pass specifically reviewed local-kernel network controls, package families outside section 1/8 and accounting, D-Bus, proprietary GPU tools and local service control. It added OpenSSL version inventory, lastcomm, sa, syslog-ng-ctl, nvidia-smi and three D-Bus tools. Generic Netlink, rtnetlink, kernel connection tracking, packet-filter ruleset utilities, RPC debug flags and serial-line control were reclassified as local operations. The unidentified destination in a client excerpt is explicitly distinguished from a remote-management session. Family indexes still contain developer helpers, optional plugins, unsupported distributions and hardware-specific service tools outside the chosen scope.
