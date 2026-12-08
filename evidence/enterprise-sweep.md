# Enterprise management discovery and reconciliation

Reviewed on 2026-12-07. This pass complements Windows commands, MMC consoles and Sysinternals with role-specific and separately installed administrative clients. Example invocations are local help, a benign inventory command, a GUI launch, or an abbreviated image record. A live admin connection depends on its operation. Normalized image names below are case-insensitive.

## Windows Server role administration

All distinct .exe names in the [Microsoft RSAT overview](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) were compared with the combined Windows, MMC, Sysinternals and enterprise input sets. Cmdlets, libraries and MMC snap-ins run inside a host and do not add independent executables to this table.

| Published image | Where covered or why it is not separately listed |
|---|---|
| cluster.exe | Failover Cluster legacy CLI |
| dcdiag.exe | dcdiag.exe — Identity, policy, domain and security management |
| dcpromo.exe | dcpromo.exe — Identity, policy, domain and security management |
| ddnscmd.exe | The RSAT overview spells this Ddnscmd.exe. The Windows command reference documents Dnscmd.exe, already covered. Treat this as a source inconsistency, not an extra executable. |
| dfscmd.exe | DFSCmd legacy namespace manager |
| dfsdiag.exe | dfsdiag.exe — Identity, policy, domain and security management |
| dfsradmin.exe | DFS Replication administration CLI |
| dfsrdiag.exe | DFS Replication diagnostic utility |
| dfsutil.exe | dfsutil.exe — Identity, policy, domain and security management |
| dirquota.exe | File Server Resource Manager quota CLI |
| dsacls.exe | Directory ACL utility (DSACLS) |
| dsadd.exe | Directory object creation (DSAdd) |
| dsdbutil.exe | AD LDS database utility (DSDBUtil) |
| dsmgmt.exe | AD LDS management (DSMgmt) |
| dsmod.exe | Directory object modification (DSMod) |
| dsmove.exe | Directory object move or rename (DSMove) |
| dsquery.exe | Directory query (DSQuery) |
| dsrm.exe | Directory object removal (DSRm) |
| filescrn.exe | File Server Resource Manager screening CLI |
| gpfixup.exe | gpfixup.exe — Identity, policy, domain and security management |
| ksetup.exe | ksetup.exe — Identity, policy, domain and security management |
| ldp.exe | LDP directory browser |
| licmgr.exe | RD Licensing Manager (licmgr.exe); Remote Desktop Licensing Manager |
| netdom.exe | netdom.exe — Identity, policy, domain and security management |
| nlb.exe | Network Load Balancing CLI |
| nltest.exe | Domain trust diagnostics (NLTest) |
| nslookup.exe | nslookup.exe — Network configuration and diagnostics |
| ntdsutil.exe | AD database maintenance (NTDSUtil) |
| provisionstorage.exe | Storage Manager for SAN provisioning |
| repadmin.exe | Active Directory replication diagnostics |
| storrept.exe | File Server Resource Manager reports CLI |
| vmw.exe | The overview names an activation utility but lacks sufficient independent image and operation detail. Use the separately documented activation tooling until identity is corroborated. |
| w32tm.exe | Windows Time diagnostics |
| wlbs.exe | Windows Load Balancing Service legacy CLI |
| wsrmc.exe | Windows System Resource Manager CLI |
| ypclear.exe | Server for NIS management utility |

The directory and infrastructure follow-up cross-checked DSAdd, DSGet, DSMod, DSMove, DSQuery and DSRm, import/export formats, DSA snapshots, replication, role maintenance, DHCP diagnostics, legacy DNS checks, Windows Time, print migration and WSUS. PKI and DHCP also use tools represented elsewhere, including certutil.exe, certreq.exe, MMC consoles and hosted PowerShell tasks. The archive cited for DHCPLoc is a republished historical Microsoft support article.

## Configuration Manager and SQL Server

The [ConfigMgr support tools index](https://learn.microsoft.com/en-us/intune/configmgr/core/support/tools) and [SQL Database Engine command-line utilities index](https://learn.microsoft.com/en-us/sql/tools/command-prompt-utility-reference-database-engine) were checked against the standalone images and operator scenarios in the catalog.

ConfigMgr has stand-alone profiles for client/deployment/policy/power diagnostics, scheduling, distribution jobs, collection evaluation, content library administration, RBA, metering, update servicing, OneTrace, CMTrace, CMPivot, migration and service connections. The support suite and MDT are collections of multiple components. The Group Policy administrative template and Package Conversion Manager integration have no separate image attributed by this pass. The Support Center wrapper, retired Updates Publisher and a few helpers lack independently verified image details in these reviewed pages. No process identity was guessed for them.

SQL Agent (sqlagent.exe) and the database engine (sqlservr.exe) are service runtimes. The SQL CLI index explicitly identifies their start-from-console use for troubleshooting, but this client inventory avoids mislabeling a persistent server engine as an operator tool. SSMS, SqlPackage and sqlcmd are represented in companion collections. Replication agents are background job components and are distinguished from the operator-facing tablediff and maintenance clients.

## Vendor and cloud administration

Checked vendor documentation for Veeam consoles and recovery utilities, VMware Remote Console, Oracle VBoxManage, PDQ, Windows USB/IP tooling, AWS CLI, Kubernetes and OpenShift clients, HashiCorp tools and container engines. This is not a claim about every enterprise product or every vendor release. A web console, SDK, plug-in, daemon or optional shim is not automatically counted as an operator executable.

## Source register

| Image | Profile | Documentation |
|---|---|---|
| dsquery.exe | Directory query (DSQuery) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/directory-service-manage-objects) |
| dsget.exe | Directory object reader (DSGet) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/directory-service-manage-objects) |
| dsadd.exe | Directory object creation (DSAdd) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/directory-service-manage-objects) |
| dsmod.exe | Directory object modification (DSMod) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/directory-service-manage-objects) |
| dsmove.exe | Directory object move or rename (DSMove) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/directory-service-manage-objects) |
| dsrm.exe | Directory object removal (DSRm) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/directory-service-manage-objects) |
| csvde.exe | CSV directory interchange | [Source](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/dsde/importing-directory-objects-to-active-directory) |
| ldifde.exe | LDIF directory interchange | [Source](https://learn.microsoft.com/en-us/windows/win32/ad/ldif-scripts) |
| repadmin.exe | Active Directory replication diagnostics | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/diagnose-replication-failures) |
| ntdsutil.exe | AD database maintenance (NTDSUtil) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/complete-semantic-database-analysis-ad-db) |
| dsmgmt.exe | AD LDS management (DSMgmt) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| dsdbutil.exe | AD LDS database utility (DSDBUtil) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| dsamain.exe | Directory snapshot interface (DSAMain) | [Source](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/cc772168(v=ws.11)) |
| ldp.exe | LDP directory browser | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/enable-ldap-over-ssl-3rd-certification-authority) |
| dsacls.exe | Directory ACL utility (DSACLS) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| redircmp.exe | Default computer container redirection | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/redirect-users-computers-containers) |
| redirusr.exe | Default user container redirection | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/redirect-users-computers-containers) |
| nltest.exe | Domain trust diagnostics (NLTest) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| netdiag.exe | NetDiag legacy network diagnostics | [Source](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/cc731434(v=ws.11)) |
| djoin.exe | Offline domain join utility | [Source](https://learn.microsoft.com/en-us/windows-server/remote/remote-access/directaccess/directaccess-offline-domain-join) |
| w32tm.exe | Windows Time diagnostics | [Source](https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings) |
| dfsrdiag.exe | DFS Replication diagnostic utility | [Source](https://learn.microsoft.com/en-us/windows-server/storage/dfs-replication/install-dfs-replication) |
| dfsradmin.exe | DFS Replication administration CLI | [Source](https://learn.microsoft.com/en-us/windows-server/storage/dfs-replication/install-dfs-replication) |
| dfscmd.exe | DFSCmd legacy namespace manager | [Source](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/cc771134(v=ws.11)) |
| dirquota.exe | File Server Resource Manager quota CLI | [Source](https://learn.microsoft.com/en-us/windows-server/storage/fsrm/command-line-tools) |
| filescrn.exe | File Server Resource Manager screening CLI | [Source](https://learn.microsoft.com/en-us/windows-server/storage/fsrm/command-line-tools) |
| storrept.exe | File Server Resource Manager reports CLI | [Source](https://learn.microsoft.com/en-us/windows-server/storage/fsrm/command-line-tools) |
| cluster.exe | Failover Cluster legacy CLI | [Source](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/mscs/cluster-exe) |
| nlb.exe | Network Load Balancing CLI | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| wlbs.exe | Windows Load Balancing Service legacy CLI | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| PrintBrm.exe | Print queue migration (PrintBRM) | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/printing/back-up-restore-printers) |
| WsusUtil.exe | WSUS server utility | [Source](https://learn.microsoft.com/en-us/troubleshoot/mem/configmgr/update-management/troubleshoot-software-update-synchronization) |
| certmgr.exe | Certificate Manager SDK utility | [Source](https://learn.microsoft.com/en-us/windows/win32/seccrypto/certmgr) |
| esentutl.exe | ESE database utility | [Source](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/hh875603(v=ws.11)) |
| licmgr.exe | Remote Desktop Licensing Manager | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| bcp.exe | SQL bulk-copy client | [Source](https://learn.microsoft.com/en-us/sql/tools/bcp-utility) |
| dta.exe | SQL database tuning adviser CLI | [Source](https://learn.microsoft.com/en-us/sql/tools/dta/dta-utility) |
| dtexec.exe | SSIS package execution utility | [Source](https://learn.microsoft.com/en-us/sql/integration-services/packages/dtexec-utility) |
| DTExecUI.exe | SSIS package execution GUI | [Source](https://learn.microsoft.com/en-us/sql/tools/command-prompt-utility-reference-database-engine) |
| dtutil.exe | SSIS package management utility | [Source](https://learn.microsoft.com/en-us/sql/integration-services/dtutil-utility) |
| Microsoft.AnalysisServices.Deployment.exe | Analysis Services deployment wizard | [Source](https://learn.microsoft.com/en-us/analysis-services/deployment/deploy-model-solutions-using-the-deployment-wizard) |
| osql.exe | SQL legacy ODBC client | [Source](https://learn.microsoft.com/en-us/sql/tools/osql-utility) |
| Profiler.exe | SQL Server Profiler | [Source](https://learn.microsoft.com/en-us/sql/tools/profiler-utility) |
| rs.exe | Reporting Services script utility | [Source](https://learn.microsoft.com/en-us/sql/reporting-services/tools/rs-exe-utility-ssrs) |
| rsconfig.exe | Reporting Services connection utility | [Source](https://learn.microsoft.com/en-us/sql/reporting-services/tools/rsconfig-utility-ssrs) |
| rskeymgmt.exe | Reporting Services key management | [Source](https://learn.microsoft.com/en-us/sql/reporting-services/tools/rskeymgmt-utility-ssrs) |
| SQLdiag.exe | SQL Server diagnostics collector | [Source](https://learn.microsoft.com/en-us/sql/tools/sqldiag-utility) |
| sqllogship.exe | SQL log-shipping maintenance | [Source](https://learn.microsoft.com/en-us/sql/tools/sqllogship-application) |
| SqlLocalDB.exe | SQL Server LocalDB utility | [Source](https://learn.microsoft.com/en-us/sql/tools/sqllocaldb-utility) |
| sqlmaint.exe | SQL legacy maintenance plans | [Source](https://learn.microsoft.com/en-us/sql/tools/sqlmaint-utility) |
| sqlps.exe | SQL PowerShell legacy host | [Source](https://learn.microsoft.com/en-us/sql/tools/sqlps-utility) |
| tablediff.exe | SQL replication table comparison | [Source](https://learn.microsoft.com/en-us/sql/tools/tablediff-utility) |
| CliSpy.exe | ConfigMgr client diagnostic viewer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/clispy) |
| DeploymentMonitoringTool.exe | ConfigMgr deployment monitoring | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/deployment-monitoring-tool) |
| PolicySpy.exe | ConfigMgr Policy Spy | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/policy-spy) |
| PowerVwr.exe | ConfigMgr Power Viewer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/power-viewer-tool) |
| SendSchedule.exe | ConfigMgr Send Schedule | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/send-schedule-tool) |
| DPJobMgr.exe | ConfigMgr distribution queue manager | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/dp-job-manager) |
| CEViewer.exe | ConfigMgr collection evaluation viewer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/ceviewer) |
| ContentLibraryExplorer.exe | ConfigMgr content library explorer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/content-library-explorer) |
| ContentLibraryTransfer.exe | ConfigMgr content library transfer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/content-library-transfer) |
| ContentOwnershipTool.exe | ConfigMgr content ownership utility | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/content-ownership-tool) |
| RBAViewer.exe | ConfigMgr role audit viewer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/rbaviewer) |
| CMTrace.exe | ConfigMgr CMTrace log viewer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/cmtrace) |
| CMPivot.exe | ConfigMgr CMPivot client | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/servers/manage/cmpivot) |
| CMUpdateReset.exe | ConfigMgr update reset utility | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/servers/manage/update-reset-tool) |
| ContentLibraryCleanup.exe | ConfigMgr distribution-point cleanup | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/plan-design/hierarchy/content-library-cleanup-tool) |
| ExtendMigrateToAzure.exe | ConfigMgr Azure migration utility | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/azure-migration-tool) |
| OfflineUpdateExporter.exe | ConfigMgr offline update exporter | [Source](https://learn.microsoft.com/en-us/intune/configmgr/sum/get-started/synchronize-office-updates-disconnected) |
| ServiceConnectionTool.exe | ConfigMgr service connection tool | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/servers/manage/use-the-service-connection-tool) |
| Preinst.exe | ConfigMgr hierarchy maintenance | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/servers/manage/hierarchy-maintenance-tool-preinst.exe) |
| CMPowerLogViewer.exe | ConfigMgr OneTrace log viewer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/support-center-onetrace) |
| CCMSetup.exe | ConfigMgr client installer | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/clients/deploy/about-client-installation-properties) |
| VmmAdminUI.exe | System Center VMM console | [Source](https://learn.microsoft.com/en-us/system-center/vmm/install-console) |
| Microsoft.EnterpriseManagement.Monitoring.Console.exe | System Center Operations Manager console | [Source](https://learn.microsoft.com/en-us/system-center/scom/manage-clear-healthservice-cache) |
| Veeam.Backup.Shell.exe | Veeam Backup and Replication console | [Source](https://helpcenter.veeam.com/docs/vbr/cloud/cc_remote_console_launch.html) |
| Veeam.Backup.Validator.exe | Veeam Backup Validator | [Source](https://helpcenter.veeam.com/docs/vbr/userguide/backup_validator_validate.html) |
| VBoxManage.exe | VirtualBox command-line manager | [Source](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/vboxmanage.html) |
| vmrc.exe | VMware Remote Console client | [Source](https://knowledge.broadcom.com/external/article/442703/vcfvvf-9x-vmware-remote-console-vmrc-131.html) |
| PDQInventory.exe | PDQ Inventory command line | [Source](https://docs.pdq.com/current-version/Inventory/cli-inventory-reference.htm) |
| PDQDeploy.exe | PDQ Deploy command line | [Source](https://help.pdq.com/hc/en-us/articles/360050686511-PDQ-Command-Line-Interface-CLI) |
| usbipd.exe | USB/IP device management for WSL | [Source](https://learn.microsoft.com/en-us/windows/wsl/connect-usb) |
| wsrmc.exe | Windows System Resource Manager CLI | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| ProvisionStorage.exe | Storage Manager for SAN provisioning | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| ypclear.exe | Server for NIS management utility | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools) |
| Veeam.Backup.Extractor.exe | Veeam Extract Utility GUI | [Source](https://helpcenter.veeam.com/docs/vbr/userguide/extract_utility.html) |
| extract.exe | Veeam Extract Utility CLI | [Source](https://helpcenter.veeam.com/docs/vbr/userguide/extract_utility.html) |
| Veeam.Backup.Configuration.Restore.exe | Veeam configuration database restore | [Source](https://helpcenter.veeam.com/docs/vbr/userguide/restore_vbr_launch.html) |
| aws.exe | AWS CLI for Windows | [Source](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) |
| kubectl.exe | Kubernetes command-line client | [Source](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_version/) |
| helm.exe | Helm Kubernetes package manager | [Source](https://helm.sh/docs/helm/helm_version/) |
| oc.exe | OpenShift administrative client | [Source](https://github.com/openshift/oc) |
| terraform.exe | Terraform infrastructure client | [Source](https://developer.hashicorp.com/terraform/cli/commands/version) |
| packer.exe | Packer image build client | [Source](https://developer.hashicorp.com/packer/docs/commands) |
| vagrant.exe | Vagrant development VM manager | [Source](https://developer.hashicorp.com/vagrant/docs/cli) |
| docker.exe | Docker command-line client for Windows | [Source](https://docs.docker.com/reference/cli/docker/) |
| podman.exe | Podman command-line client for Windows | [Source](https://podman.io/docs/installation) |
| kubelogin.exe | Azure Kubernetes authentication helper | [Source](https://azure.github.io/kubelogin/) |
| DHCPLoc.exe | Legacy DHCP server locator | [Source](https://jeffpar.github.io/kbarchive/kb/186/Q186462/) |
| DNSLint.exe | DNSLint legacy DNS diagnostics | [Source](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/replication-error-1722-rpc-server-unavailable) |
| rendom.exe | Directory domain rename tool | [Source](https://learn.microsoft.com/en-us/windows/win32/adschema/r-ds-execute-intentions-script) |
| RunMeterSumm.exe | ConfigMgr software metering summarization | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/support/run-meter-summ) |
| UploadOfflineFeedback.exe | ConfigMgr offline feedback uploader | [Source](https://learn.microsoft.com/en-us/intune/configmgr/core/understand/product-feedback) |
