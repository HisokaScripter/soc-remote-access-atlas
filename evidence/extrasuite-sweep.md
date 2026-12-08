# Supplemental management product coverage

Reviewed on 2026-12-07. This survey checks documented, operator-facing tools across hardware controllers, hypervisors, backup, endpoint management, database operations, cloud and network administration. It adds 121 profiles. Eight use an explicit interpreter example. One uses the installed File Locksmith image in the process tree and preserves its public command-line launcher name. Images with omitted arguments document observations. A help screen, version check or GUI launch does not establish a remote session. Some endpoint agents have profiles because identifying their service-side role is central to a SOC investigation.

## Sources with bounded inventories

- The [Debian FreeIPMI tools index](https://manpages.debian.org/trixie/freeipmi-tools/index.html) lists 30 manuals. We reconciled its independent management tools, ten alternate command names, and four configuration-file manuals. Alternate names appear as aliases in the appropriate profile. Section 5 configuration documents are data files. No undocumented controller protocol was inferred from an executable name.
- [MongoDB Database Tools](https://www.mongodb.com/docs/database-tools/) documents eight standalone utilities. All eight are represented. The separate mongosh shell is in the shared Unix collection. Servers, routers and drivers are outside the operator-utility inventory.
- The [PostgreSQL 17 client index](https://www.postgresql.org/docs/17/reference-client.html) and [server application index](https://www.postgresql.org/docs/17/reference-server.html) were compared with the [19 client index](https://www.postgresql.org/docs/19/reference-client.html) and [19 server index](https://www.postgresql.org/docs/19/reference-server.html). All operator administration utilities in these lists are in this file or the shared collection. The PostgreSQL SQL runtime postgres and the embedded-SQL C preprocessor ecpg are excluded as an engine and a compilation tool. PostgreSQL page references name the supported version used for the examples.
- The [PowerToys catalog](https://learn.microsoft.com/en-us/windows/powertoys) and [Microsoft signing manifest](https://github.com/microsoft/PowerToys/blob/main/.pipelines/ESRPSigning_core.json) identified the settings UI, Hosts File Editor, Registry Preview, Environment Variables, PowerRename and both File Locksmith interfaces. The background runner PowerToys.exe is shown as a possible parent. Suite-wide configuration through DSC or Group Policy belongs to the host and policy profiles. Display, mouse, keyboard, OCR, clipboard, window placement, search, color selection, thumbnail and presentation helpers are outside this administration-focused product subset. Shell extensions and libraries are not separate process images.
- The [Microsoft Intune macOS troubleshooting guide](https://techcommunity.microsoft.com/blog/intunecustomersuccess/support-tip-troubleshooting-microsoft-intune-management-agent-on-macos/4431810) separately names IntuneMdmDaemon and IntuneMdmAgent. They have distinct system- and user-context roles. The Windows Intune, SCCM and Windows Veeam tools were compared with the enterprise collection. Architecture variants and alternate installer launch paths do not add profiles.
- [Cisco IOS CLI command modes](https://www.cisco.com/c/en/us/td/docs/routers/ios-xe/system-management/system-management/m_cf-cli-basics.html) describe an on-device command interpreter. Cisco IOS show/configure verbs do not imply separate workstation executables. Similar vendor appliance commands, web consoles such as iDRAC and iLO, management REST APIs, and a firewall rule syntax are not stand-alone desktop process images. The table includes identifiable network-management executables for Open vSwitch, FRRouting, BIRD and Packet Filter.
- The Linux Veeam CLI has a separate profile from the console, validator and restore tools in the Windows enterprise set. Ceph, RBD, virsh, nft, iptables, firewall-cmd, Ansible, AWS CLI, Helm, kubectl and Terraform were already represented. Redfish and IPMI protocol names are not aliases for a specific application. The ipmitool, FreeIPMI and DMTF client profiles remain separate.

## Reconciled supplemental products and documents

Each row names its actual product document or packaged manual. Additional implementation references, aliases and role distinctions are in the JSON data.

| Group | Utility | Documentation |
|---|---|---|
| Hardware controllers | `racadm` | [Dell RACADM](https://dl.dell.com/topicspdf/idrac7-8-lifecycle-controller-v2505050_reference-guide_en-us.pdf) |
| Hardware controllers | `ilorest` | [HPE iLOrest](https://servermanagementportal.ext.hpe.com/docs/redfishclients/ilorest-userguide) |
| Hardware controllers | `hponcfg` | [HPE Lights-Out Configuration Utility](https://support.hpe.com/connect/s/softwaredetails?collectionId=MTX-UNITY_C6269&language=en_US) |
| Hardware controllers | `OneCli` | [Lenovo XClarity Essentials OneCLI](https://pubs.lenovo.com/lxce-onecli/onecli_bk.pdf) |
| Hardware controllers | `ipmiutil` | [ipmiutil hardware management](https://manpages.debian.org/trixie/ipmiutil/ipmiutil.8.en.html) |
| Hardware controllers | `ipmi-sensors` | [FreeIPMI sensor reader](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-sensors.8.en.html) |
| Hardware controllers | `ipmi-sel` | [FreeIPMI event log reader](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-sel.8.en.html) |
| Hardware controllers | `ipmi-fru` | [FreeIPMI field-replaceable unit reader](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-fru.8.en.html) |
| Hardware controllers | `ipmi-chassis` | [FreeIPMI chassis management](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-chassis.8.en.html) |
| Hardware controllers | `bmc-info` | [FreeIPMI management-controller inventory](https://manpages.debian.org/trixie/freeipmi-tools/bmc-info.8.en.html) |
| Hardware controllers | `ipmipower` | [FreeIPMI power management](https://manpages.debian.org/trixie/freeipmi-tools/ipmipower.8.en.html) |
| Hardware controllers | `redfishtool` | [DMTF Redfishtool](https://github.com/DMTF/Redfishtool) |
| Hardware controllers | `bmc-device` | [FreeIPMI advanced BMC utility](https://manpages.debian.org/trixie/freeipmi-tools/bmc-device.8.en.html) |
| Hardware controllers | `ipmi-config` | [FreeIPMI configuration utility](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-config.8.en.html) |
| Hardware controllers | `ipmiconsole` | [FreeIPMI serial console](https://manpages.debian.org/trixie/freeipmi-tools/ipmiconsole.8.en.html) |
| Hardware controllers | `ipmi-dcmi` | [FreeIPMI data-center management interface](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-dcmi.8.en.html) |
| Hardware controllers | `ipmi-locate` | [FreeIPMI local interface discovery](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-locate.8.en.html) |
| Hardware controllers | `ipmi-oem` | [FreeIPMI OEM management utility](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-oem.8.en.html) |
| Hardware controllers | `ipmi-pet` | [FreeIPMI platform event trap decoder](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-pet.8.en.html) |
| Hardware controllers | `ipmiping` | [FreeIPMI protocol reachability utility](https://manpages.debian.org/trixie/freeipmi-tools/ipmiping.8.en.html) |
| Hardware controllers | `ipmi-raw` | [FreeIPMI raw-message interface](https://manpages.debian.org/trixie/freeipmi-tools/ipmi-raw.8.en.html) |
| Hardware controllers | `rmcpping` | [FreeIPMI RMCP reachability utility](https://manpages.debian.org/trixie/freeipmi-tools/rmcpping.8.en.html) |
| Hardware lifecycle | `dsu` | [Dell System Update](https://dl.dell.com/topicspdf/system-update_Users-Guide2_en-us.pdf) |
| Hardware lifecycle | `smartupdate` | [HPE Smart Update Manager](https://support.hpe.com/hpesc/public/docDisplay?docId=sd00005833en_us&docLocale=en_US&page=GUID-D7147C7F-2016-0901-0A68-0000000004A1.html) |
| Storage controllers | `perccli64` | [Dell PERC CLI](https://www.dell.com/support/kbdoc/en-us/000177280/how-to-use-the-poweredge-raid-controller-perc-command-line-interface-cli-utility-to-manage-your-raid-controller) |
| Storage controllers | `ssacli` | [HPE Smart Storage Administrator CLI](https://support.hpe.com/hpesc/public/api/document/dp00002635en_us) |
| Storage controllers | `arcconf` | [Microchip Adaptec ARCCONF](https://ww1.microchip.com/downloads/aemDocuments/documents/adaptec/documents/ARCCONF_Command_Line_Utility_User_Guide_for_Adaptec_Smart_Storage_Controller_5-2025.pdf) |
| Hypervisor administration | `esxcli` | [VMware ESXCLI](https://developer.broadcom.com/xapis/esxcli-command-reference/latest/namespace/esxcli_system.html) |
| Hypervisor administration | `esxtop` | [VMware esxtop](https://knowledge.broadcom.com/external/article/345171/running-esxtop-in-interactive-or-batch.html) |
| Hypervisor administration | `virt-manager` | [Virtual Machine Manager desktop client](https://manpages.debian.org/trixie/virt-manager/virt-manager.1.en.html) |
| Hypervisor administration | `virt-xml` | [libvirt VM inventory utility](https://raw.githubusercontent.com/virt-manager/virt-manager/main/man/virt-xml.rst) |
| Backup and recovery | `proxmox-backup-client` | [Proxmox backup client](https://pbs.proxmox.com/docs/command-syntax.html) |
| Backup and recovery | `veeamconfig` | [Veeam Agent for Linux CLI](https://helpcenter.veeam.com/docs/agentforlinux/userguide/ui_overview_cmd.html) |
| Backup and recovery | `bconsole` | [Bacula Director console](https://manpages.debian.org/trixie/bacula-console/bconsole.8.en.html) |
| Backup and recovery | `kopia` | [Kopia snapshot client](https://kopia.io/docs/reference/command-line/) |
| Backup and recovery | `amstatus` | [Amanda backup status utility](https://manpages.debian.org/trixie/amanda-common/amstatus.8.en.html) |
| Backup and recovery | `amrecover` | [Amanda recovery client](https://manpages.debian.org/trixie/amanda-common/amrecover.8.en.html) |
| Backup and recovery | `backup-manager` | [Debian Backup Manager](https://manpages.debian.org/trixie/backup-manager/backup-manager.8.en.html) |
| Endpoint management | `jamf` | [Jamf management binary](https://learn.jamf.com/r/en-US/jamf-pro-documentation/Components_Installed_on_Managed_Computers) |
| Endpoint management | `kandji` | [Kandji management CLI](https://www.support.kandji.io/kb/kandji-agent-command-line-interface) |
| Endpoint management | `mdatp` | [Microsoft Defender endpoint health client](https://learn.microsoft.com/en-us/defender-endpoint/mac-troubleshoot-mode) |
| Endpoint management | `osqueryi` | [osquery interactive client](https://osquery.readthedocs.io/en/stable/introduction/using-osqueryi/) |
| Endpoint management | `IntuneMdmDaemon` | [Microsoft Intune macOS management daemon](https://techcommunity.microsoft.com/blog/intunecustomersuccess/support-tip-troubleshooting-microsoft-intune-management-agent-on-macos/4431810) |
| Endpoint management | `IntuneMdmAgent` | [Microsoft Intune macOS user agent](https://techcommunity.microsoft.com/blog/intunecustomersuccess/support-tip-troubleshooting-microsoft-intune-management-agent-on-macos/4431810) |
| Configuration management | `cf-agent` | [CFEngine policy agent](https://docs.cfengine.com/docs/master/reference-components-cf-agent.html) |
| Security telemetry | `elastic-agent` | [Elastic Agent management client](https://www.elastic.co/docs/reference/fleet/agent-command-reference) |
| Security telemetry | `splunk` | [Splunk administration CLI](https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/9.4/administer-splunk-enterprise-with-the-command-line-interface-cli/get-help-with-the-cli) |
| Database administration | `pg_ctl` | [PostgreSQL cluster control](https://www.postgresql.org/docs/17/app-pg-ctl.html) |
| Database administration | `pg_dump` | [PostgreSQL logical dump utility](https://www.postgresql.org/docs/17/app-pgdump.html) |
| Database administration | `pg_restore` | [PostgreSQL archive restore utility](https://www.postgresql.org/docs/17/app-pgrestore.html) |
| Database administration | `pg_dumpall` | [PostgreSQL cluster-wide export client](https://www.postgresql.org/docs/17/app-pg-dumpall.html) |
| Database administration | `pg_basebackup` | [PostgreSQL physical base backup](https://www.postgresql.org/docs/17/app-pgbasebackup.html) |
| Database administration | `pg_rewind` | [PostgreSQL physical restore synchronization](https://www.postgresql.org/docs/17/app-pgrewind.html) |
| Database administration | `pg_controldata` | [PostgreSQL configuration checker](https://www.postgresql.org/docs/17/app-pgcontroldata.html) |
| Database administration | `pgbench` | [PostgreSQL benchmark client](https://www.postgresql.org/docs/17/pgbench.html) |
| Database administration | `mysqldump` | [MySQL database export client](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/mysqldump.html) |
| Database administration | `mysqlsh` | [MySQL Shell](https://github.com/mysql/mysql-shell) |
| Database administration | `mariadb-admin` | [MariaDB administrative client](https://manpages.debian.org/trixie/mariadb-client/mariadb-admin.1.en.html) |
| Database administration | `mariadb-dump` | [MariaDB logical backup utility](https://manpages.debian.org/trixie/mariadb-client/mariadb-dump.1.en.html) |
| Database administration | `mariadb-backup` | [MariaDB physical backup utility](https://manpages.debian.org/trixie/mariadb-backup/mariadb-backup.1.en.html) |
| Database administration | `mongodump` | [MongoDB BSON backup client](https://www.mongodb.com/docs/database-tools/mongodump/) |
| Database administration | `mongorestore` | [MongoDB BSON restore client](https://www.mongodb.com/docs/database-tools/mongorestore/) |
| Database administration | `mongoexport` | [MongoDB extended JSON or CSV export](https://www.mongodb.com/docs/database-tools/mongoexport/) |
| Database administration | `mongoimport` | [MongoDB structured import](https://www.mongodb.com/docs/database-tools/mongoimport/) |
| Database administration | `valkey-cli` | [Valkey client](https://manpages.debian.org/trixie/valkey-tools/valkey-cli.1.en.html) |
| Database administration | `duckdb` | [DuckDB command-line shell](https://duckdb.org/docs/2.0/clients/cli/overview) |
| Database administration | `nodetool` | [Cassandra cluster administration](https://cassandra.apache.org/doc/latest/cassandra/managing/tools/nodetool/version.html) |
| Database administration | `clusterdb` | [PostgreSQL clusterdb](https://www.postgresql.org/docs/17/app-clusterdb.html) |
| Database administration | `createdb` | [PostgreSQL createdb](https://www.postgresql.org/docs/17/app-createdb.html) |
| Database administration | `createuser` | [PostgreSQL createuser](https://www.postgresql.org/docs/17/app-createuser.html) |
| Database administration | `dropdb` | [PostgreSQL dropdb](https://www.postgresql.org/docs/17/app-dropdb.html) |
| Database administration | `dropuser` | [PostgreSQL dropuser](https://www.postgresql.org/docs/17/app-dropuser.html) |
| Database administration | `pg_amcheck` | [PostgreSQL pg_amcheck](https://www.postgresql.org/docs/17/app-pgamcheck.html) |
| Database administration | `pg_combinebackup` | [PostgreSQL pg_combinebackup](https://www.postgresql.org/docs/17/app-pgcombinebackup.html) |
| Database administration | `pg_config` | [PostgreSQL pg_config](https://www.postgresql.org/docs/17/app-pgconfig.html) |
| Database administration | `pg_receivewal` | [PostgreSQL pg_receivewal](https://www.postgresql.org/docs/17/app-pgreceivewal.html) |
| Database administration | `pg_recvlogical` | [PostgreSQL pg_recvlogical](https://www.postgresql.org/docs/17/app-pgrecvlogical.html) |
| Database administration | `pg_verifybackup` | [PostgreSQL pg_verifybackup](https://www.postgresql.org/docs/17/app-pgverifybackup.html) |
| Database administration | `reindexdb` | [PostgreSQL reindexdb](https://www.postgresql.org/docs/17/app-reindexdb.html) |
| Database administration | `vacuumdb` | [PostgreSQL vacuumdb](https://www.postgresql.org/docs/17/app-vacuumdb.html) |
| Database administration | `initdb` | [PostgreSQL initdb](https://www.postgresql.org/docs/17/app-initdb.html) |
| Database administration | `pg_archivecleanup` | [PostgreSQL pg_archivecleanup](https://www.postgresql.org/docs/17/pgarchivecleanup.html) |
| Database administration | `pg_checksums` | [PostgreSQL pg_checksums](https://www.postgresql.org/docs/17/app-pgchecksums.html) |
| Database administration | `pg_createsubscriber` | [PostgreSQL pg_createsubscriber](https://www.postgresql.org/docs/17/app-pgcreatesubscriber.html) |
| Database administration | `pg_resetwal` | [PostgreSQL pg_resetwal](https://www.postgresql.org/docs/17/app-pgresetwal.html) |
| Database administration | `pg_test_fsync` | [PostgreSQL pg_test_fsync](https://www.postgresql.org/docs/17/pgtestfsync.html) |
| Database administration | `pg_test_timing` | [PostgreSQL pg_test_timing](https://www.postgresql.org/docs/17/pgtesttiming.html) |
| Database administration | `pg_upgrade` | [PostgreSQL pg_upgrade](https://www.postgresql.org/docs/17/pgupgrade.html) |
| Database administration | `pg_waldump` | [PostgreSQL pg_waldump](https://www.postgresql.org/docs/17/pgwaldump.html) |
| Database administration | `pg_walsummary` | [PostgreSQL pg_walsummary](https://www.postgresql.org/docs/17/app-pgwalsummary.html) |
| Database administration | `bsondump` | [BSON inspection utility](https://www.mongodb.com/docs/database-tools/bsondump/) |
| Database administration | `mongostat` | [MongoDB status monitor](https://www.mongodb.com/docs/database-tools/mongostat/) |
| Database administration | `mongotop` | [MongoDB collection activity monitor](https://www.mongodb.com/docs/database-tools/mongotop/) |
| Database administration | `mongofiles` | [MongoDB GridFS file client](https://www.mongodb.com/docs/database-tools/mongofiles/) |
| Cloud management | `scw` | [Scaleway CLI](https://github.com/scaleway/scaleway-cli) |
| Cloud management | `terragrunt` | [Terragrunt infrastructure orchestration](https://terragrunt.gruntwork.io/docs/reference/cli/) |
| Platform administration | `gh` | [GitHub CLI](https://cli.github.com/manual/gh) |
| Platform administration | `glab` | [GitLab CLI](https://docs.gitlab.com/cli/) |
| Cluster administration | `istioctl` | [Istio administration CLI](https://istio.io/latest/docs/reference/commands/istioctl/) |
| Cluster administration | `talosctl` | [Talos Kubernetes OS client](https://github.com/siderolabs/talos/blob/main/cmd/talosctl/cmd/talos/version.go) |
| Network administration | `ovs-vsctl` | [Open vSwitch management](https://manpages.debian.org/trixie/openvswitch-switch/ovs-vsctl.8.en.html) |
| Network administration | `ovs-ofctl` | [Open vSwitch OpenFlow inspection](https://manpages.debian.org/trixie/openvswitch-common/ovs-ofctl.8.en.html) |
| Network administration | `ovs-appctl` | [Open vSwitch daemon control](https://manpages.debian.org/trixie/openvswitch-common/ovs-appctl.8.en.html) |
| Network administration | `vtysh` | [FRRouting integrated shell](https://manpages.debian.org/trixie/frr/vtysh.1.en.html) |
| Network administration | `birdc` | [BIRD routing control client](https://manpages.debian.org/trixie/bird3/birdc.8.en.html) |
| Network administration | `pfctl` | [OpenBSD Packet Filter control](https://man.openbsd.org/pfctl) |
| Network administration | `tailscale` | [Open source VPN mesh client](https://tailscale.com/kb/1080/cli) |
| Network administration | `cloudflared` | [Cloudflare Tunnel controller](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| Network diagnostics | `wireshark` | [Wireshark graphical analyzer](https://manpages.debian.org/trixie/wireshark/wireshark.1.en.html) |
| Storage administration | `cephadm` | [Ceph cluster deployment client](https://manpages.debian.org/trixie/cephadm/cephadm.8.en.html) |
| Storage administration | `ceph-volume` | [Ceph storage provisioning CLI](https://manpages.debian.org/trixie/ceph-volume/ceph-volume.8.en.html) |
| Storage administration | `gluster` | [Gluster filesystem manager](https://manpages.debian.org/trixie/glusterfs-cli/gluster.8.en.html) |
| PowerToys administration | `PowerToys.Settings.exe` | [PowerToys settings](https://learn.microsoft.com/en-us/windows/powertoys/general) |
| PowerToys administration | `PowerToys.Hosts.exe` | [PowerToys Hosts File Editor](https://learn.microsoft.com/en-us/windows/powertoys/hosts-file-editor) |
| PowerToys administration | `PowerToys.RegistryPreview.exe` | [PowerToys Registry Preview](https://learn.microsoft.com/en-us/windows/powertoys/registry-preview) |
| PowerToys administration | `PowerToys.EnvironmentVariables.exe` | [PowerToys Environment Variables](https://learn.microsoft.com/en-us/windows/powertoys/environment-variables) |
| PowerToys administration | `PowerToys.FileLocksmithUI.exe` | [PowerToys File Locksmith](https://learn.microsoft.com/en-us/windows/powertoys/file-locksmith) |
| PowerToys administration | `FileLocksmithCLI.exe` | [PowerToys File Locksmith CLI](https://learn.microsoft.com/en-us/windows/powertoys/file-locksmith) |
| PowerToys administration | `PowerToys.PowerRename.exe` | [PowerToys PowerRename](https://learn.microsoft.com/en-us/windows/powertoys/powerrename) |
| Virtualization infrastructure | `vim-cmd` | [VMware ESXi VM inventory CLI](https://knowledge.broadcom.com/external/article/341663/) |
| Virtualization infrastructure | `vmkfstools` | [VMware ESXi VMFS tools](https://knowledge.broadcom.com/external/article/343633/) |

## Shared collection matches

37 separately reviewed candidates already have matching profiles in the shared management inventory. No second copy was added for these programs.

| Utility | Existing profile |
|---|---|
| `argocd` | Argo CD CLI (argocd) |
| `az` | Azure CLI (az) |
| `borg` | borg (Linux) |
| `chef-client` | chef-client (Linux) |
| `doctl` | DigitalOcean CLI (doctl) |
| `duplicity` | duplicity (Linux) |
| `eksctl` | eksctl (eksctl) |
| `flux` | Flux CLI (flux) |
| `gcloud` | Google Cloud CLI (gcloud) |
| `govc` | vSphere CLI (govc) |
| `hcloud` | Hetzner Cloud CLI (hcloud) |
| `k9s` | K9s (k9s) |
| `mongosh` | MongoDB Shell (mongosh) |
| `mysql` | mysql (Linux) |
| `mysqladmin` | mysqladmin (Linux) |
| `oci` | Oracle Cloud Infrastructure CLI (oci) |
| `pct` | Proxmox container manager (pct) |
| `pg_isready` | PostgreSQL readiness utility (pg_isready) |
| `psql` | PostgreSQL client (psql) |
| `pulumi` | Pulumi CLI (pulumi) |
| `pvecm` | Proxmox cluster manager (pvecm) |
| `pvesh` | Proxmox API shell (pvesh) |
| `pvesm` | Proxmox storage manager (pvesm) |
| `qm` | Proxmox QEMU VM manager (qm) |
| `rclone` | rclone (Linux) |
| `redis-cli` | Redis CLI (redis-cli) |
| `restic` | restic (Linux) |
| `salt` | salt (Linux) |
| `salt-call` | salt-call (Linux) |
| `tofu` | OpenTofu (tofu) |
| `ipmitool` | ipmitool (Linux) |
| `qemu-img` | qemu-img (Linux) |
| `mariadb` | mariadb (Linux) |
| `sqlite3` | sqlite3 (Linux) |
| `tshark` | tshark (Linux) |
| `capinfos` | capinfos (Linux) |
| `mergecap` | mergecap (Linux) |

## Completion boundary

Every candidate in the named supplemental comparison has a source-linked profile, an existing catalog match, a documented alias, or a stated exclusion. A continuously changing universe of vendor packages, versions and private management tools prevents a global completeness claim. Network activity and process ancestry depend on the actual operation, configuration, package and platform. These examples were researched from documentation, not captured from production tools.
