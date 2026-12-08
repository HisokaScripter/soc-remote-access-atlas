// Paired read-only observations on Windows. All devices, addresses and RPC examples are fictional.
const ATLAS_SCENARIOS = [
  {
    "id": "registry-value",
    "title": "Read the Windows product name",
    "profiles": [
      "Registry CLI (reg.exe)",
      "Remote Registry"
    ],
    "client": {
      "name": "soc-reg-01.example",
      "ip": "192.0.2.30"
    },
    "target": {
      "name": "srv-reg-01.example",
      "ip": "198.51.100.30"
    },
    "wireLabel": "SMB · TCP 445",
    "local": {
      "command": "reg.exe query \"HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\" /v ProductName",
      "after": "",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "reg.exe",
          "cmd": "reg.exe query \"HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\" /v ProductName",
          "role": "Requests ProductName from this computer’s HKLM hive."
        }
      ],
      "endpoint": [],
      "traffic": [
        {
          "label": "No cross-device traffic for this operation",
          "tuple": "",
          "detail": "The local registry API handles this read. There is no SMB session, named-pipe connection to a second host or destination TCP port."
        }
      ],
      "note": "reg.exe reads the local HKLM value through the registry API. No RemoteRegistry service or second reg.exe is required.",
      "pivot": "Use the caller, full reg.exe command and exit status. If registry auditing and a matching key SACL are configured, look for audited query access. A value-change event would describe a different operation."
    },
    "remote": {
      "command": "reg.exe query \"\\\\srv-reg-01.example\\HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\" /v ProductName",
      "after": "",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "reg.exe",
          "cmd": "reg.exe query \"\\\\srv-reg-01.example\\HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\" /v ProductName",
          "role": "Requests ProductName from the computer named at the start of the key path."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "RemoteRegistry",
          "cmd": "svchost.exe -k LocalService -p -s RemoteRegistry",
          "role": "Remote Registry reads the requested value under the caller’s authorized access. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "SMB named pipe · TCP 445",
          "tuple": "192.0.2.30:52960 → 198.51.100.30:445",
          "detail": "The operator initiates direct-hosted SMB. MS-RRP uses RPC over the winreg named pipe on IPC$. Replies use the same connection. The socket may be attributed to System, and an existing SMB session can be reused."
        }
      ],
      "note": "The workstation runs reg.exe. The RemoteRegistry service handles the read on the server if reachable and permitted. No reg.exe needs to start on the server.",
      "pivot": "Correlate the operator’s command and result with destination SMB activity for IPC$ and winreg. Detailed File Share event 5145 can show the access check when collected. Target logon or pipe evidence alone does not establish the value returned."
    },
    "sources": [
      {
        "title": "Microsoft · reg query and remote key syntax",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/reg-query"
      },
      {
        "title": "Microsoft · Remote Registry transports",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rrp/252486eb-febc-4c7a-a1d1-fdfca466bdb5"
      },
      {
        "title": "Microsoft · Remote Registry pipe and interface",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rrp/588030ab-dc10-4f4f-8d45-97ec7a4597dd"
      },
      {
        "title": "Microsoft · Service ports and dynamic RPC endpoints",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      },
      {
        "title": "Microsoft · Shared and split service hosts",
        "url": "https://learn.microsoft.com/en-us/windows/application-management/svchost-service-refactoring"
      },
      {
        "title": "Microsoft · Audit Registry and registry SACLs",
        "url": "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/audit-registry"
      },
      {
        "title": "Microsoft · Detailed File Share auditing, event 5145",
        "url": "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-5145"
      }
    ]
  },
  {
    "id": "computer-management",
    "title": "Open Computer Management and inspect the Services list",
    "profiles": [
      "Microsoft Management Console (mmc.exe)",
      "Computer Management (compmgmt.msc)"
    ],
    "client": {
      "name": "soc-comp-01.example",
      "ip": "192.0.2.31"
    },
    "target": {
      "name": "srv-comp-01.example",
      "ip": "198.51.100.31"
    },
    "wireLabel": "RPC · TCP 135 + dynamic",
    "local": {
      "command": "mmc.exe compmgmt.msc",
      "after": "Leave Computer Management (Local) selected. Open Services and Applications → Services and read the Status column.",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "mmc.exe",
          "cmd": "mmc.exe compmgmt.msc",
          "role": "Loads compmgmt.msc on the operator device. The snap-in uses the computer selected in its window."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager started at boot and maintains the service database on this device. It can answer queries without starting another process."
        }
      ],
      "traffic": [
        {
          "label": "No cross-device traffic for this operation",
          "tuple": "",
          "detail": "The client calls the SCM on the same machine. No cross-device RPC or SMB connection is needed for this status read."
        }
      ],
      "note": "The local Service Control Manager maintains the service status. Reading that status does not start the service being inspected.",
      "pivot": "Check the service name, the local console or CLI output and the user. A service install or state-change event would need a separate explanation."
    },
    "remote": {
      "command": "mmc.exe compmgmt.msc",
      "after": "Select the Computer Management root. Choose Action → Connect to another computer, enter srv-comp-01.example, then open Services and Applications → Services.",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "mmc.exe",
          "cmd": "mmc.exe compmgmt.msc",
          "role": "Loads compmgmt.msc on the operator device. The snap-in uses the computer selected in its window."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager started at boot and maintains the service database on this device. It can answer queries without starting another process."
        }
      ],
      "traffic": [
        {
          "label": "RPC endpoint discovery · TCP 135",
          "tuple": "192.0.2.31:52964 → 198.51.100.31:135",
          "detail": "On a fresh lookup the workstation asks the server’s RPC Endpoint Mapper for the interface endpoint. An existing binding can make this lookup absent from a short capture."
        },
        {
          "label": "SCM RPC · dynamic TCP port",
          "tuple": "192.0.2.31:52965 → 198.51.100.31:50317",
          "detail": "The workstation connects to the advertised port and receives the response on the same connection. 50317 is fictional. This illustrates RPC over TCP on a modern Windows target."
        },
        {
          "label": "Alternative transport · SMB / TCP 445",
          "tuple": "192.0.2.31:52966 → 198.51.100.31:445",
          "detail": "If the SCM client uses its named-pipe path, look for RPC over the svcctl pipe on SMB. This is an alternative to a successful RPC/TCP query, so a capture need not show both paths."
        }
      ],
      "note": "The destination’s existing services.exe answers the SCM request. Reading the list or a service status does not require starting a service, shell or copy of the client on the server. The console command line can be identical on both sides of this comparison.",
      "pivot": "Correlate the client time and account with destination firewall or RPC traces. Look for the SCM interface or svcctl pipe and the client’s returned status. TCP 135 alone identifies endpoint discovery only."
    },
    "sources": [
      {
        "title": "Microsoft · MMC command syntax",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mmc"
      },
      {
        "title": "Microsoft · Select another computer in Computer Management",
        "url": "https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/scm-services-connect-to-another-computer"
      },
      {
        "title": "Microsoft · Manage a server with remote MMC snap-ins",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/server-core/server-core-manage"
      },
      {
        "title": "Microsoft · Service Control Manager",
        "url": "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
      },
      {
        "title": "Microsoft · SCM transport selection and fallback",
        "url": "https://learn.microsoft.com/en-us/windows/win32/services/services-and-rpc-tcp"
      },
      {
        "title": "Microsoft · Service Control Manager RPC interface and pipe",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-scmr/e7a38186-cde2-40ad-90c7-650822bd6333"
      },
      {
        "title": "Microsoft · Service ports and dynamic RPC endpoints",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      }
    ]
  },
  {
    "id": "services-console",
    "title": "Inspect service status in the Services snap-in",
    "profiles": [
      "Services console (services.msc)"
    ],
    "client": {
      "name": "soc-svc-01.example",
      "ip": "192.0.2.32"
    },
    "target": {
      "name": "srv-svc-01.example",
      "ip": "198.51.100.32"
    },
    "wireLabel": "RPC · TCP 135 + dynamic",
    "local": {
      "command": "mmc.exe services.msc",
      "after": "Keep Services (Local) selected and read the Status column for Windows Event Log.",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "mmc.exe",
          "cmd": "mmc.exe services.msc",
          "role": "Loads services.msc on the operator device. The snap-in uses the computer selected in its window."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager started at boot and maintains the service database on this device. It can answer queries without starting another process."
        }
      ],
      "traffic": [
        {
          "label": "No cross-device traffic for this operation",
          "tuple": "",
          "detail": "The client calls the SCM on the same machine. No cross-device RPC or SMB connection is needed for this status read."
        }
      ],
      "note": "The local Service Control Manager maintains the service status. Reading that status does not start the service being inspected.",
      "pivot": "Check the service name, the local console or CLI output and the user. A service install or state-change event would need a separate explanation."
    },
    "remote": {
      "command": "mmc.exe services.msc",
      "after": "Right-click Services (Local), choose Connect to another computer, enter srv-svc-01.example, then read the status for Windows Event Log.",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "mmc.exe",
          "cmd": "mmc.exe services.msc",
          "role": "Loads services.msc on the operator device. The snap-in uses the computer selected in its window."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager started at boot and maintains the service database on this device. It can answer queries without starting another process."
        }
      ],
      "traffic": [
        {
          "label": "RPC endpoint discovery · TCP 135",
          "tuple": "192.0.2.32:52968 → 198.51.100.32:135",
          "detail": "On a fresh lookup the workstation asks the server’s RPC Endpoint Mapper for the interface endpoint. An existing binding can make this lookup absent from a short capture."
        },
        {
          "label": "SCM RPC · dynamic TCP port",
          "tuple": "192.0.2.32:52969 → 198.51.100.32:50324",
          "detail": "The workstation connects to the advertised port and receives the response on the same connection. 50324 is fictional. This illustrates RPC over TCP on a modern Windows target."
        },
        {
          "label": "Alternative transport · SMB / TCP 445",
          "tuple": "192.0.2.32:52970 → 198.51.100.32:445",
          "detail": "If the SCM client uses its named-pipe path, look for RPC over the svcctl pipe on SMB. This is an alternative to a successful RPC/TCP query, so a capture need not show both paths."
        }
      ],
      "note": "The destination’s existing services.exe answers the SCM request. Reading the list or a service status does not require starting a service, shell or copy of the client on the server. The console command line can be identical on both sides of this comparison.",
      "pivot": "Correlate the client time and account with destination firewall or RPC traces. Look for the SCM interface or svcctl pipe and the client’s returned status. TCP 135 alone identifies endpoint discovery only."
    },
    "sources": [
      {
        "title": "Microsoft · MMC command syntax",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mmc"
      },
      {
        "title": "Microsoft · Manage a server with remote MMC snap-ins",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/server-core/server-core-manage"
      },
      {
        "title": "Microsoft · Service Control Manager",
        "url": "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
      },
      {
        "title": "Microsoft · SCM transport selection and fallback",
        "url": "https://learn.microsoft.com/en-us/windows/win32/services/services-and-rpc-tcp"
      },
      {
        "title": "Microsoft · Service Control Manager RPC interface and pipe",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-scmr/e7a38186-cde2-40ad-90c7-650822bd6333"
      },
      {
        "title": "Microsoft · Service ports and dynamic RPC endpoints",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      }
    ]
  },
  {
    "id": "event-viewer",
    "title": "Read the System log in Event Viewer",
    "profiles": [
      "Event Viewer console (eventvwr.msc)"
    ],
    "client": {
      "name": "soc-evt-01.example",
      "ip": "192.0.2.33"
    },
    "target": {
      "name": "srv-evt-01.example",
      "ip": "198.51.100.33"
    },
    "wireLabel": "RPC · TCP 135 + dynamic",
    "local": {
      "command": "mmc.exe eventvwr.msc",
      "after": "Keep Event Viewer (Local) selected. Open Windows Logs → System and read the newest entry.",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "mmc.exe",
          "cmd": "mmc.exe eventvwr.msc",
          "role": "Loads eventvwr.msc on the operator device. The snap-in uses the computer selected in its window."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "EventLog",
          "cmd": "svchost.exe -k LocalServiceNetworkRestricted -p -s EventLog",
          "role": "Windows Event Log serves the requested System channel. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "No cross-device traffic for this operation",
          "tuple": "",
          "detail": "The client uses the local Windows Event Log service. This read requires no network event-log session."
        }
      ],
      "note": "Windows Event Log serves this read on the workstation. The selected event’s timestamp and provider identify the event being read, not the time or identity of its reader.",
      "pivot": "Use the calling process, selected computer and channel. For the CLI, inspect the query arguments and exit status. Normal reads may leave no per-read audit record."
    },
    "remote": {
      "command": "mmc.exe eventvwr.msc",
      "after": "Right-click the Event Viewer root, choose Connect to Another Computer and select srv-evt-01.example. Open Windows Logs → System on that host and read the newest entry.",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "mmc.exe",
          "cmd": "mmc.exe eventvwr.msc",
          "role": "Loads eventvwr.msc on the operator device. The snap-in uses the computer selected in its window."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "EventLog",
          "cmd": "svchost.exe -k LocalServiceNetworkRestricted -p -s EventLog",
          "role": "Windows Event Log serves the requested System channel. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "RPC endpoint discovery · TCP 135",
          "tuple": "192.0.2.33:52972 → 198.51.100.33:135",
          "detail": "On a fresh lookup the workstation asks the server’s RPC Endpoint Mapper for the interface endpoint. An existing binding can make this lookup absent from a short capture."
        },
        {
          "label": "Event Log RPC · dynamic TCP port",
          "tuple": "192.0.2.33:52973 → 198.51.100.33:50331",
          "detail": "The workstation connects to the advertised port and receives the response on the same connection. 50331 is fictional. This illustrates modern MS-EVEN6. Classic event-log APIs can use a different named-pipe protocol."
        }
      ],
      "note": "The destination’s EventLog service serves the System channel. The remote read does not launch Event Viewer, wevtutil.exe or a PowerShell session on the server. The console command line can be identical on both sides of this comparison.",
      "pivot": "Correlate the selected computer, operator identity, EventLog RPC binding and returned System record. A destination network logon can help if audited. It cannot identify the channel or prove the read succeeded on its own."
    },
    "sources": [
      {
        "title": "Microsoft · MMC command syntax",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mmc"
      },
      {
        "title": "Microsoft · Choose a computer in Event Viewer",
        "url": "https://learn.microsoft.com/en-us/host-integration-server/core/how-to-select-computers-in-event-viewer1"
      },
      {
        "title": "Microsoft · Accessing local and remote event logs",
        "url": "https://learn.microsoft.com/en-us/windows/win32/wes/accessing-remote-computers"
      },
      {
        "title": "Microsoft · Modern Event Log RPC transport",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-even6/3479d837-b759-4b13-9d5e-4c93eede7cb6"
      },
      {
        "title": "Microsoft · Legacy Event Log RPC transport",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-even/f9f6ba31-0ba4-4524-bb31-39a5ef4667ee"
      },
      {
        "title": "Microsoft · Service ports and dynamic RPC endpoints",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      },
      {
        "title": "Microsoft · Shared and split service hosts",
        "url": "https://learn.microsoft.com/en-us/windows/application-management/svchost-service-refactoring"
      }
    ]
  },
  {
    "id": "service-query",
    "title": "Query the Windows Event Log service status",
    "profiles": [
      "sc.exe — service query",
      "Service Control Manager / sc"
    ],
    "client": {
      "name": "soc-sc-01.example",
      "ip": "192.0.2.34"
    },
    "target": {
      "name": "srv-sc-01.example",
      "ip": "198.51.100.34"
    },
    "wireLabel": "RPC · TCP 135 + dynamic",
    "local": {
      "command": "sc.exe query EventLog",
      "after": "",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "sc.exe",
          "cmd": "sc.exe query EventLog",
          "role": "Asks the local SCM for the status of EventLog."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager started at boot and maintains the service database on this device. It can answer queries without starting another process."
        }
      ],
      "traffic": [
        {
          "label": "No cross-device traffic for this operation",
          "tuple": "",
          "detail": "The client calls the SCM on the same machine. No cross-device RPC or SMB connection is needed for this status read."
        }
      ],
      "note": "The local Service Control Manager maintains the service status. Reading that status does not start the service being inspected.",
      "pivot": "Check the service name, the local console or CLI output and the user. A service install or state-change event would need a separate explanation."
    },
    "remote": {
      "command": "sc.exe \\\\srv-sc-01.example query EventLog",
      "after": "",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "sc.exe",
          "cmd": "sc.exe \\\\srv-sc-01.example query EventLog",
          "role": "Asks the named machine’s SCM for the status of EventLog."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager started at boot and maintains the service database on this device. It can answer queries without starting another process."
        }
      ],
      "traffic": [
        {
          "label": "RPC endpoint discovery · TCP 135",
          "tuple": "192.0.2.34:52976 → 198.51.100.34:135",
          "detail": "On a fresh lookup the workstation asks the server’s RPC Endpoint Mapper for the interface endpoint. An existing binding can make this lookup absent from a short capture."
        },
        {
          "label": "SCM RPC · dynamic TCP port",
          "tuple": "192.0.2.34:52977 → 198.51.100.34:50338",
          "detail": "The workstation connects to the advertised port and receives the response on the same connection. 50338 is fictional. This illustrates RPC over TCP on a modern Windows target."
        },
        {
          "label": "Alternative transport · SMB / TCP 445",
          "tuple": "192.0.2.34:52978 → 198.51.100.34:445",
          "detail": "If the SCM client uses its named-pipe path, look for RPC over the svcctl pipe on SMB. This is an alternative to a successful RPC/TCP query, so a capture need not show both paths."
        }
      ],
      "note": "The destination’s existing services.exe answers the SCM request. Reading the list or a service status does not require starting a service, shell or copy of the client on the server.",
      "pivot": "Correlate the client time and account with destination firewall or RPC traces. Look for the SCM interface or svcctl pipe and the client’s returned status. TCP 135 alone identifies endpoint discovery only."
    },
    "sources": [
      {
        "title": "Microsoft · sc.exe query",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query"
      },
      {
        "title": "Microsoft · Service Control Manager",
        "url": "https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager"
      },
      {
        "title": "Microsoft · SCM transport selection and fallback",
        "url": "https://learn.microsoft.com/en-us/windows/win32/services/services-and-rpc-tcp"
      },
      {
        "title": "Microsoft · Service Control Manager RPC interface and pipe",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-scmr/e7a38186-cde2-40ad-90c7-650822bd6333"
      },
      {
        "title": "Microsoft · Service ports and dynamic RPC endpoints",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      }
    ]
  },
  {
    "id": "event-query",
    "title": "Read the newest System event with wevtutil",
    "profiles": [
      "wevtutil.exe — System configuration, devices and maintenance",
      "Event Viewer / Windows Event Utility"
    ],
    "client": {
      "name": "soc-log-01.example",
      "ip": "192.0.2.35"
    },
    "target": {
      "name": "srv-log-01.example",
      "ip": "198.51.100.35"
    },
    "wireLabel": "RPC · TCP 135 + dynamic",
    "local": {
      "command": "wevtutil.exe qe System /c:1 /rd:true /f:xml",
      "after": "",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "wevtutil.exe",
          "cmd": "wevtutil.exe qe System /c:1 /rd:true /f:xml",
          "role": "Reads one System event in reverse time order from the local computer."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "EventLog",
          "cmd": "svchost.exe -k LocalServiceNetworkRestricted -p -s EventLog",
          "role": "Windows Event Log serves the requested System channel. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "No cross-device traffic for this operation",
          "tuple": "",
          "detail": "The client uses the local Windows Event Log service. This read requires no network event-log session."
        }
      ],
      "note": "Windows Event Log serves this read on the workstation. The selected event’s timestamp and provider identify the event being read, not the time or identity of its reader.",
      "pivot": "Use the calling process, selected computer and channel. For the CLI, inspect the query arguments and exit status. Normal reads may leave no per-read audit record."
    },
    "remote": {
      "command": "wevtutil.exe qe System /c:1 /rd:true /f:xml /r:srv-log-01.example",
      "after": "",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "wevtutil.exe",
          "cmd": "wevtutil.exe qe System /c:1 /rd:true /f:xml /r:srv-log-01.example",
          "role": "Reads one System event in reverse time order from the computer named by /r."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "EventLog",
          "cmd": "svchost.exe -k LocalServiceNetworkRestricted -p -s EventLog",
          "role": "Windows Event Log serves the requested System channel. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "RPC endpoint discovery · TCP 135",
          "tuple": "192.0.2.35:52980 → 198.51.100.35:135",
          "detail": "On a fresh lookup the workstation asks the server’s RPC Endpoint Mapper for the interface endpoint. An existing binding can make this lookup absent from a short capture."
        },
        {
          "label": "Event Log RPC · dynamic TCP port",
          "tuple": "192.0.2.35:52981 → 198.51.100.35:50345",
          "detail": "The workstation connects to the advertised port and receives the response on the same connection. 50345 is fictional. This illustrates modern MS-EVEN6. Classic event-log APIs can use a different named-pipe protocol."
        }
      ],
      "note": "The destination’s EventLog service serves the System channel. The remote read does not launch Event Viewer, wevtutil.exe or a PowerShell session on the server.",
      "pivot": "Correlate the selected computer, operator identity, EventLog RPC binding and returned System record. A destination network logon can help if audited. It cannot identify the channel or prove the read succeeded on its own."
    },
    "sources": [
      {
        "title": "Microsoft · wevtutil query syntax",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil"
      },
      {
        "title": "Microsoft · Accessing local and remote event logs",
        "url": "https://learn.microsoft.com/en-us/windows/win32/wes/accessing-remote-computers"
      },
      {
        "title": "Microsoft · Modern Event Log RPC transport",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-even6/3479d837-b759-4b13-9d5e-4c93eede7cb6"
      },
      {
        "title": "Microsoft · Legacy Event Log RPC transport",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-even/f9f6ba31-0ba4-4524-bb31-39a5ef4667ee"
      },
      {
        "title": "Microsoft · Service ports and dynamic RPC endpoints",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      },
      {
        "title": "Microsoft · Shared and split service hosts",
        "url": "https://learn.microsoft.com/en-us/windows/application-management/svchost-service-refactoring"
      }
    ]
  },
  {
    "id": "scheduled-task-query",
    "title": "List registered tasks with schtasks",
    "profiles": [
      "schtasks.exe — Services, processes, scheduling and sessions",
      "Task Scheduler remote management"
    ],
    "client": {
      "name": "soc-task-01.example",
      "ip": "192.0.2.36"
    },
    "target": {
      "name": "srv-task-01.example",
      "ip": "198.51.100.36"
    },
    "wireLabel": "RPC · TCP 135 + dynamic",
    "local": {
      "command": "schtasks.exe /query /fo LIST",
      "after": "",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "schtasks.exe",
          "cmd": "schtasks.exe /query /fo LIST",
          "role": "Requests the task list from this computer and displays the result on the workstation."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "Schedule",
          "cmd": "svchost.exe -k netsvcs -p -s Schedule",
          "role": "Task Scheduler returns the registered tasks visible to the caller. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "No cross-device traffic for this operation",
          "tuple": "",
          "detail": "The client contacts Task Scheduler on this machine. Local service communication creates no cross-device RPC flow for this listing."
        }
      ],
      "note": "The local Task Scheduler service returns its task inventory. Listing a task does not launch its saved action.",
      "pivot": "Check the local process command and the selected task folder or query output. Task Scheduler action-start records refer to execution, a different operation."
    },
    "remote": {
      "command": "schtasks.exe /query /fo LIST /s srv-task-01.example",
      "after": "",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "schtasks.exe",
          "cmd": "schtasks.exe /query /fo LIST /s srv-task-01.example",
          "role": "Requests the task list from the computer named by /s and displays the result on the workstation."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "Schedule",
          "cmd": "svchost.exe -k netsvcs -p -s Schedule",
          "role": "Task Scheduler returns the registered tasks visible to the caller. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "RPC endpoint discovery · TCP 135",
          "tuple": "192.0.2.36:52984 → 198.51.100.36:135",
          "detail": "On a fresh lookup the workstation asks the server’s RPC Endpoint Mapper for the interface endpoint. An existing binding can make this lookup absent from a short capture."
        },
        {
          "label": "Task Scheduler RPC · dynamic TCP port",
          "tuple": "192.0.2.36:52985 → 198.51.100.36:50352",
          "detail": "The workstation connects to the advertised port and receives the response on the same connection. 50352 is fictional. This illustrates the modern ITaskSchedulerService interface. Older scheduling interfaces can use named pipes."
        }
      ],
      "note": "The Schedule service on the destination enumerates tasks visible to this identity. This request neither registers a task nor starts its action.",
      "pivot": "Correlate the selected host, client identity and RPC service endpoint with the returned task list. Audit events for task creation or task action starts are not expected consequences of a query."
    },
    "sources": [
      {
        "title": "Microsoft · schtasks query",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks-query"
      },
      {
        "title": "Microsoft · Task Scheduler RPC transports",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-tsch/400d77fe-2f1a-4a8e-a90b-a8f82fad5a20"
      },
      {
        "title": "Microsoft · Service ports and dynamic RPC endpoints",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      },
      {
        "title": "Microsoft · Shared and split service hosts",
        "url": "https://learn.microsoft.com/en-us/windows/application-management/svchost-service-refactoring"
      }
    ]
  },
  {
    "id": "task-scheduler-console",
    "title": "View the Task Scheduler Library in MMC",
    "profiles": [
      "Task Scheduler console (taskschd.msc)"
    ],
    "client": {
      "name": "soc-sched-01.example",
      "ip": "192.0.2.37"
    },
    "target": {
      "name": "srv-sched-01.example",
      "ip": "198.51.100.37"
    },
    "wireLabel": "RPC · TCP 135 + dynamic",
    "local": {
      "command": "mmc.exe taskschd.msc",
      "after": "Keep Task Scheduler (Local) selected. Open Task Scheduler Library and review the registered tasks.",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "mmc.exe",
          "cmd": "mmc.exe taskschd.msc",
          "role": "Loads taskschd.msc on the operator device. The snap-in uses the computer selected in its window."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "Schedule",
          "cmd": "svchost.exe -k netsvcs -p -s Schedule",
          "role": "Task Scheduler returns the registered tasks visible to the caller. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "No cross-device traffic for this operation",
          "tuple": "",
          "detail": "The client contacts Task Scheduler on this machine. Local service communication creates no cross-device RPC flow for this listing."
        }
      ],
      "note": "The local Task Scheduler service returns its task inventory. Listing a task does not launch its saved action.",
      "pivot": "Check the local process command and the selected task folder or query output. Task Scheduler action-start records refer to execution, a different operation."
    },
    "remote": {
      "command": "mmc.exe taskschd.msc",
      "after": "Select the Task Scheduler root, choose Action → Connect to Another Computer and enter srv-sched-01.example. Open the Task Scheduler Library on that host.",
      "operator": [
        {
          "d": 0,
          "exe": "cmd.exe",
          "cmd": "cmd.exe",
          "role": "One possible interactive command prompt that launches the illustrated tool. Other launchers are possible."
        },
        {
          "d": 1,
          "exe": "mmc.exe",
          "cmd": "mmc.exe taskschd.msc",
          "role": "Loads taskschd.msc on the operator device. The snap-in uses the computer selected in its window."
        }
      ],
      "endpoint": [
        {
          "d": 0,
          "exe": "services.exe",
          "cmd": "C:\\Windows\\System32\\services.exe",
          "role": "The Service Control Manager starts Windows services. This branch may have existed before the illustrated request."
        },
        {
          "d": 1,
          "exe": "svchost.exe",
          "service": "Schedule",
          "cmd": "svchost.exe -k netsvcs -p -s Schedule",
          "role": "Task Scheduler returns the registered tasks visible to the caller. Example service-host arguments vary across configurations. A shared host can omit -s. Match the service name to its PID at the time."
        }
      ],
      "traffic": [
        {
          "label": "RPC endpoint discovery · TCP 135",
          "tuple": "192.0.2.37:52988 → 198.51.100.37:135",
          "detail": "On a fresh lookup the workstation asks the server’s RPC Endpoint Mapper for the interface endpoint. An existing binding can make this lookup absent from a short capture."
        },
        {
          "label": "Task Scheduler RPC · dynamic TCP port",
          "tuple": "192.0.2.37:52989 → 198.51.100.37:50359",
          "detail": "The workstation connects to the advertised port and receives the response on the same connection. 50359 is fictional. This illustrates the modern ITaskSchedulerService interface. Older scheduling interfaces can use named pipes."
        }
      ],
      "note": "The Schedule service on the destination enumerates tasks visible to this identity. This request neither registers a task nor starts its action. The console command line can be identical on both sides of this comparison.",
      "pivot": "Correlate the selected host, client identity and RPC service endpoint with the returned task list. Audit events for task creation or task action starts are not expected consequences of a query."
    },
    "sources": [
      {
        "title": "Microsoft · MMC command syntax",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mmc"
      },
      {
        "title": "Microsoft · Manage a server with remote MMC snap-ins",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/server-core/server-core-manage"
      },
      {
        "title": "Microsoft Q&A · Select the host in Task Scheduler",
        "url": "https://learn.microsoft.com/en-us/answers/questions/1654837/query-scheduled-task-on-a-remote-computer-with-win"
      },
      {
        "title": "Microsoft · Task Scheduler RPC transports",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-tsch/400d77fe-2f1a-4a8e-a90b-a8f82fad5a20"
      },
      {
        "title": "Microsoft · Service ports and dynamic RPC endpoints",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      },
      {
        "title": "Microsoft · Shared and split service hosts",
        "url": "https://learn.microsoft.com/en-us/windows/application-management/svchost-service-refactoring"
      }
    ]
  }
];
