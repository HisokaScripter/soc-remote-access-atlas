const ATLAS_PROFILES = [
  {
    "name": "PsExec / PSEXESVC",
    "group": "Remote execution",
    "platform": "Windows",
    "availability": "Optional Microsoft Sysinternals download",
    "mode": "direct",
    "client": [
      "PsExec.exe",
      "PsExec64.exe"
    ],
    "endpoint": [
      "PSEXESVC.exe",
      "services.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / SMB",
        "port": "445",
        "detail": "File transfer and named-pipe traffic. Service control can add RPC endpoint-mapper and dynamic-port traffic."
      }
    ],
    "trees": [
      {
        "label": "Temporary service and example inventory process",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "PSEXESVC.exe",
            "cmd": "C:\\Windows\\PSEXESVC.exe",
            "role": "Default remote helper. It runs as a Windows service and starts the requested program."
          },
          {
            "d": 2,
            "exe": "hostname.exe",
            "cmd": "C:\\Windows\\System32\\hostname.exe",
            "role": "One benign example of a child returning the target's hostname."
          }
        ]
      }
    ],
    "note": "PsExec runs on the operator's device. PSEXESVC is the usual service and image name on the destination. A different child or service name is possible.",
    "pivot": "Match System 7045 or audited Security 4697 to the service image and child in 4688 or Sysmon 1. Correlate the SMB source and the operator's support ticket.",
    "sources": [
      {
        "title": "Microsoft Sysinternals · PsExec",
        "url": "https://learn.microsoft.com/en-us/sysinternals/downloads/psexec"
      },
      {
        "title": "JPCERT/CC · PsExec process and network records",
        "url": "https://jpcertcc.github.io/ToolAnalysisResultSheet/details/PsExec.htm"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-01.example",
        "ip": "192.0.2.21"
      },
      "endpoint": {
        "name": "srv-psexec-01.example",
        "ip": "198.51.100.21"
      },
      "relay": {
        "name": "gw-psexec-01.example",
        "ip": "203.0.113.21"
      }
    },
    "clients": {
      "PsExec.exe": "PsExec.exe \\\\{target} …",
      "PsExec64.exe": "PsExec64.exe \\\\{target} …"
    }
  },
  {
    "name": "WinRM command-line client",
    "group": "Windows management",
    "platform": "Windows",
    "availability": "Windows component where the WinRM script and its scripting engine are present",
    "mode": "direct",
    "client": [
      "cscript.exe",
      "cmd.exe"
    ],
    "endpoint": [
      "svchost.exe",
      "WinRM"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / WS-Man",
        "port": "5985",
        "detail": "Default HTTP listener. HTTPS uses TCP 5986 when configured."
      }
    ],
    "trees": [
      {
        "label": "WinRM listener service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k NetworkService -p -s WinRM",
            "role": "Hosts WinRM. HTTP.sys can own the listening socket in network telemetry."
          }
        ]
      }
    ],
    "note": "The command spelled winrm is normally winrm.cmd, which invokes cscript.exe to run winrm.vbs. A WS-Man identification request can finish in the service without starting a shell.",
    "pivot": "On the origin, look for winrm.vbs in the script host command line. On the target, inspect WinRM/Operational and the authenticated principal. A listener alone does not identify an operation.",
    "sources": [
      {
        "title": "Microsoft · WinRM client and server components",
        "url": "https://learn.microsoft.com/en-us/windows/win32/winrm/about-windows-remote-management"
      },
      {
        "title": "Microsoft · WinRM listeners and default ports",
        "url": "https://learn.microsoft.com/en-us/windows/win32/winrm/installation-and-configuration-for-windows-remote-management"
      },
      {
        "title": "JPCERT/CC · WinRM process evidence",
        "url": "https://jpcertcc.github.io/ToolAnalysisResultSheet/details/WinRM.htm"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-02.example",
        "ip": "192.0.2.22"
      },
      "endpoint": {
        "name": "srv-winrm-02.example",
        "ip": "198.51.100.22"
      },
      "relay": {
        "name": "gw-winrm-02.example",
        "ip": "203.0.113.22"
      }
    },
    "clients": {
      "cscript.exe": "cscript.exe //nologo C:\\Windows\\System32\\winrm.vbs identify -r:{target}",
      "cmd.exe": "cmd.exe /c winrm.cmd identify -r:{target}"
    }
  },
  {
    "name": "Windows Remote Shell / WinRS",
    "group": "Remote execution",
    "platform": "Windows",
    "availability": "Windows component, WinRM listener and remote shell policy required",
    "mode": "direct",
    "client": [
      "winrs.exe"
    ],
    "endpoint": [
      "WinrsHost.exe",
      "WinRM"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / WS-Man",
        "port": "5985",
        "detail": "Default HTTP listener. HTTPS uses TCP 5986 when configured."
      }
    ],
    "trees": [
      {
        "label": "Remote shell activation",
        "nodes": [
          {
            "d": 0,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k DcomLaunch -p",
            "role": "COM activation host. It can start a provider process on behalf of a different service."
          },
          {
            "d": 1,
            "exe": "WinrsHost.exe",
            "cmd": "C:\\Windows\\System32\\WinrsHost.exe -Embedding",
            "role": "Hosts the Windows Remote Shell plug-in for the cmd shell resource."
          },
          {
            "d": 2,
            "exe": "cmd.exe",
            "cmd": "C:\\Windows\\System32\\cmd.exe /c ver",
            "role": "Example shell child printing the operating-system version."
          }
        ]
      },
      {
        "label": "WinRM listener service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k NetworkService -p -s WinRM",
            "role": "Hosts WinRM. HTTP.sys can own the listening socket in network telemetry."
          }
        ]
      }
    ],
    "note": "WinrsHost.exe and wsmprovhost.exe are different leads. The shell resource URI and provider distinguish WinRS from PowerShell remoting over the same port.",
    "pivot": "Correlate the WinRM/Operational shell resource URI and ShellId with parent and child creation. The listener and COM activation parent may be different svchost PIDs.",
    "sources": [
      {
        "title": "Microsoft · Windows Remote Shell",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/winrs"
      },
      {
        "title": "JPCERT/CC · WinRS parent and child processes",
        "url": "https://jpcertcc.github.io/ToolAnalysisResultSheet/details/WinRS.htm"
      },
      {
        "title": "Microsoft · WinRM listeners and default ports",
        "url": "https://learn.microsoft.com/en-us/windows/win32/winrm/installation-and-configuration-for-windows-remote-management"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-03.example",
        "ip": "192.0.2.23"
      },
      "endpoint": {
        "name": "srv-windows-03.example",
        "ip": "198.51.100.23"
      },
      "relay": {
        "name": "gw-windows-03.example",
        "ip": "203.0.113.23"
      }
    },
    "clients": {
      "winrs.exe": "winrs.exe … {target} …"
    }
  },
  {
    "name": "PowerShell remoting over WinRM",
    "group": "Remote execution",
    "platform": "Windows",
    "availability": "Windows PowerShell is an OS component. PowerShell 7 is a separate install. The target endpoint must be configured.",
    "mode": "direct",
    "client": [
      "powershell.exe",
      "pwsh.exe"
    ],
    "endpoint": [
      "wsmprovhost.exe",
      "WinRM"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / WS-Man over TLS",
        "port": "5986",
        "detail": "Configured HTTPS listener. HTTP normally uses TCP 5985."
      }
    ],
    "trees": [
      {
        "label": "PowerShell plug-in on a Windows PowerShell endpoint",
        "nodes": [
          {
            "d": 0,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k DcomLaunch -p",
            "role": "Example activation parent. Verify its actual PID and service group on this build."
          },
          {
            "d": 1,
            "exe": "wsmprovhost.exe",
            "cmd": "C:\\Windows\\System32\\wsmprovhost.exe -Embedding",
            "role": "Hosts the remote PowerShell runspace. A built-in cmdlet can complete inside this process."
          }
        ]
      },
      {
        "label": "WinRM listener service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k NetworkService -p -s WinRM",
            "role": "Hosts WinRM. HTTP.sys can own the listening socket in network telemetry."
          }
        ]
      }
    ],
    "note": "The example uses the Windows PowerShell endpoint. pwsh.exe on the client does not select a PowerShell 7 server endpoint by itself. A separately registered 7.x endpoint can coexist.",
    "pivot": "Inspect WinRM session records and PowerShell/Operational on the target. Script block event 4104 depends on logging. A cmdlet may leave no separate powershell.exe process.",
    "sources": [
      {
        "title": "Microsoft · PowerShell remoting FAQ",
        "url": "https://learn.microsoft.com/en-gb/powershell/scripting/security/remoting/powershell-remoting-faq?view=powershell-7.4"
      },
      {
        "title": "MITRE CAR · Remote PowerShell sessions",
        "url": "https://car.mitre.org/analytics/CAR-2014-11-004/"
      },
      {
        "title": "Microsoft · WSMan remoting and versioned endpoints",
        "url": "https://learn.microsoft.com/en-us/powershell/scripting/learn/remoting/wsman-remoting-in-powershell-core?view=powershell-7.4"
      },
      {
        "title": "Microsoft · Remoting events and security",
        "url": "https://learn.microsoft.com/en-us/powershell/scripting/learn/remoting/winrmsecurity"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-04.example",
        "ip": "192.0.2.24"
      },
      "endpoint": {
        "name": "srv-powershell-04.example",
        "ip": "198.51.100.24"
      },
      "relay": {
        "name": "gw-powershell-04.example",
        "ip": "203.0.113.24"
      }
    },
    "clients": {
      "powershell.exe": "powershell.exe … {target} …",
      "pwsh.exe": "pwsh.exe … {target} …"
    }
  },
  {
    "name": "CIM inventory over WS-Man",
    "group": "Windows management",
    "platform": "Windows",
    "availability": "Windows PowerShell CIM cmdlets or PowerShell 7 on Windows",
    "mode": "direct",
    "client": [
      "powershell.exe",
      "pwsh.exe"
    ],
    "endpoint": [
      "WinRM",
      "WmiPrvSE.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / WS-Man",
        "port": "5985",
        "detail": "Default HTTP listener. HTTPS uses TCP 5986 when configured."
      }
    ],
    "trees": [
      {
        "label": "WinRM listener service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k NetworkService -p -s WinRM",
            "role": "Hosts WinRM. HTTP.sys can own the listening socket in network telemetry."
          }
        ]
      },
      {
        "label": "WMI provider host, if needed",
        "nodes": [
          {
            "d": 0,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k DcomLaunch -p",
            "role": "COM activation host. It can start a provider process on behalf of a different service."
          },
          {
            "d": 1,
            "exe": "WmiPrvSE.exe",
            "cmd": "C:\\Windows\\System32\\wbem\\WmiPrvSE.exe -secured -Embedding",
            "role": "Hosts the provider for the requested class. Windows can reuse an existing instance."
          }
        ]
      }
    ],
    "note": "A remote CIM session defaults to WS-Man when a computer name is supplied. An inventory request can reach a WMI provider via the WinRM WMI plug-in without opening an interactive PowerShell runspace.",
    "pivot": "Join WinRM and WMI-Activity telemetry by target, user and time. Identify the class or operation when the logs expose it. A provider PID can predate the request.",
    "sources": [
      {
        "title": "Microsoft · CIM session transport selection",
        "url": "https://learn.microsoft.com/en-us/powershell/module/cimcmdlets/new-cimsession?view=powershell-7.4"
      },
      {
        "title": "Microsoft · WinRM architecture and WMI plug-in",
        "url": "https://learn.microsoft.com/en-us/windows/win32/winrm/windows-remote-management-architecture"
      },
      {
        "title": "Microsoft · WMI provider hosting",
        "url": "https://learn.microsoft.com/en-us/windows/win32/wmisdk/provider-hosting-and-security"
      },
      {
        "title": "JPCERT/CC · WinRM process evidence",
        "url": "https://jpcertcc.github.io/ToolAnalysisResultSheet/details/WinRM.htm"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-05.example",
        "ip": "192.0.2.25"
      },
      "endpoint": {
        "name": "srv-cim-05.example",
        "ip": "198.51.100.25"
      },
      "relay": {
        "name": "gw-cim-05.example",
        "ip": "203.0.113.25"
      }
    },
    "clients": {
      "powershell.exe": "powershell.exe -NoProfile -Command \"Get-CimInstance -ClassName Win32_OperatingSystem -ComputerName {target}\"",
      "pwsh.exe": "pwsh.exe -NoProfile -Command \"Get-CimInstance -ClassName Win32_OperatingSystem -ComputerName {target}\""
    }
  },
  {
    "name": "WMI inventory over DCOM",
    "group": "Windows management",
    "platform": "Windows",
    "availability": "WMI is built in. WMIC is deprecated and may be absent. Windows PowerShell 5.1 can use DCOM.",
    "mode": "direct",
    "client": [
      "wmic.exe",
      "powershell.exe",
      "wbemtest.exe"
    ],
    "endpoint": [
      "Winmgmt",
      "WmiPrvSE.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / RPC",
        "port": "135",
        "detail": "Endpoint Mapper lookup."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / MSRPC",
        "port": "50172",
        "detail": "Example negotiated server port in the modern default range 49152–65535. Use the port returned by the mapper."
      }
    ],
    "trees": [
      {
        "label": "Windows Management Instrumentation service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k netsvcs -p -s Winmgmt",
            "role": "Manages WMI requests and delegates dynamic classes to providers."
          }
        ]
      },
      {
        "label": "WMI provider host, if needed",
        "nodes": [
          {
            "d": 0,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k DcomLaunch -p",
            "role": "COM activation host. It can start a provider process on behalf of a different service."
          },
          {
            "d": 1,
            "exe": "WmiPrvSE.exe",
            "cmd": "C:\\Windows\\System32\\wbem\\WmiPrvSE.exe -secured -Embedding",
            "role": "Hosts the provider for the requested class. Windows can reuse an existing instance."
          }
        ]
      },
      {
        "label": "Alternate operation only · provider starts a requested process",
        "nodes": [
          {
            "d": 0,
            "exe": "WmiPrvSE.exe",
            "cmd": "C:\\Windows\\System32\\wbem\\WmiPrvSE.exe -secured -Embedding",
            "role": "This separate example is a WMI process-start method, rather than the inventory query shown above."
          },
          {
            "d": 1,
            "exe": "hostname.exe",
            "cmd": "C:\\Windows\\System32\\hostname.exe",
            "role": "Example child of the provider for an approved hostname collection. Match the method and parent."
          }
        ]
      }
    ],
    "note": "This is a read-only inventory example. No child program needs to run. WMI also supports methods whose process effects depend on the provider and operation.",
    "pivot": "Check WMI-Activity, provider PID, namespace, client machine and RPC flow at the same time. Ordinary monitoring products can generate this pattern.",
    "sources": [
      {
        "title": "Microsoft · WMIC utility deprecation",
        "url": "https://learn.microsoft.com/en-us/windows/win32/wmisdk/wmic"
      },
      {
        "title": "Microsoft · WMI infrastructure",
        "url": "https://learn.microsoft.com/en-us/windows/win32/wmisdk/wmi-infrastructure"
      },
      {
        "title": "Microsoft · WMI provider hosting",
        "url": "https://learn.microsoft.com/en-us/windows/win32/wmisdk/provider-hosting-and-security"
      },
      {
        "title": "Microsoft · Windows service and RPC ports",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      },
      {
        "title": "JPCERT/CC · WMI process creation telemetry",
        "url": "https://jpcertcc.github.io/ToolAnalysisResultSheet/details/wmiexec-vbs.htm"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-06.example",
        "ip": "192.0.2.26"
      },
      "endpoint": {
        "name": "srv-wmi-06.example",
        "ip": "198.51.100.26"
      },
      "relay": {
        "name": "gw-wmi-06.example",
        "ip": "203.0.113.26"
      }
    },
    "clients": {
      "wmic.exe": "wmic.exe /node:\"{target}\" os get Caption",
      "powershell.exe": "powershell.exe -NoProfile -Command \"Get-WmiObject -Class Win32_OperatingSystem -ComputerName {target}\"",
      "wbemtest.exe": "C:\\Windows\\System32\\wbem\\wbemtest.exe"
    }
  },
  {
    "name": "Remote Desktop Connection / RDP",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "mstsc client is bundled on Windows. Hosting depends on Windows edition, policy and configuration.",
    "mode": "direct",
    "client": [
      "mstsc.exe"
    ],
    "endpoint": [
      "svchost.exe",
      "TermService",
      "winlogon.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / RDP",
        "port": "3389",
        "detail": "Default direct RDP listener. UDP 3389 can supplement TCP when negotiated."
      }
    ],
    "trees": [
      {
        "label": "Remote Desktop listener service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k NetworkService -p -s TermService",
            "role": "Hosts Remote Desktop Services. Service group and flags vary by Windows release."
          }
        ]
      },
      {
        "label": "New full-desktop logon, separate session branch",
        "nodes": [
          {
            "d": 0,
            "exe": "winlogon.exe",
            "cmd": "C:\\Windows\\System32\\winlogon.exe",
            "role": "Per-session logon process. This is separate from the listener."
          },
          {
            "d": 1,
            "exe": "userinit.exe",
            "cmd": "C:\\Windows\\System32\\userinit.exe",
            "role": "Initializes the user's environment and can exit after starting the shell."
          },
          {
            "d": 2,
            "exe": "explorer.exe",
            "cmd": "C:\\Windows\\explorer.exe",
            "role": "The desktop shell in this standard full-desktop example."
          }
        ]
      }
    ],
    "note": "The listener exists before the connection. A fresh desktop logon can create the separate session branch shown. Reconnecting to a disconnected session can reuse the existing desktop.",
    "pivot": "Match RemoteConnectionManager and LocalSessionManager events to Security 4624 type 10 for a new remote-interactive logon. Check session ID and reconnect events separately.",
    "sources": [
      {
        "title": "Microsoft · Identify the TermService listener PID",
        "url": "https://learn.microsoft.com/troubleshoot/windows-server/remote/remote-desktop-cannot-connect-remote-computer"
      },
      {
        "title": "Microsoft · Ports used by RDS roles",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/remote/ports-used-by-rds"
      },
      {
        "title": "Microsoft · Windows logon and desktop shell",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/user-profiles-and-logon/cannot-log-on-windows"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-07.example",
        "ip": "192.0.2.27"
      },
      "endpoint": {
        "name": "srv-remote-07.example",
        "ip": "198.51.100.27"
      },
      "relay": {
        "name": "gw-remote-07.example",
        "ip": "203.0.113.27"
      }
    },
    "clients": {
      "mstsc.exe": "mstsc.exe /v:{target}"
    }
  },
  {
    "name": "Remote Desktop via RD Gateway",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Optional Windows Server RD Gateway role and an RDP client",
    "mode": "brokered",
    "client": [
      "mstsc.exe"
    ],
    "endpoint": [
      "svchost.exe",
      "TermService",
      "winlogon.exe"
    ],
    "relay": "RD Gateway",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP / HTTPS",
        "port": "443",
        "detail": "External client establishes the RD Gateway tunnel. Optional UDP transport uses 3391."
      },
      {
        "from": "relay",
        "to": "endpoint",
        "proto": "TCP / RDP",
        "port": "3389",
        "detail": "Gateway forwards the session to the RD Session Host on this network."
      }
    ],
    "trees": [
      {
        "label": "Remote Desktop listener service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k NetworkService -p -s TermService",
            "role": "Hosts Remote Desktop Services. Service group and flags vary by Windows release."
          }
        ]
      },
      {
        "label": "New full-desktop logon, separate session branch",
        "nodes": [
          {
            "d": 0,
            "exe": "winlogon.exe",
            "cmd": "C:\\Windows\\System32\\winlogon.exe",
            "role": "Per-session logon process. This is separate from the listener."
          },
          {
            "d": 1,
            "exe": "userinit.exe",
            "cmd": "C:\\Windows\\System32\\userinit.exe",
            "role": "Initializes the user's environment and can exit after starting the shell."
          },
          {
            "d": 2,
            "exe": "explorer.exe",
            "cmd": "C:\\Windows\\explorer.exe",
            "role": "The desktop shell in this standard full-desktop example."
          }
        ]
      }
    ],
    "note": "The target is the session host. Its visible network peer can be the gateway, while the original workstation appears in gateway-side records. RemoteApp and reconnects have different desktop trees.",
    "pivot": "Join TerminalServices-Gateway/Operational on the gateway with session-host logon records using account, requested resource, and time. Do not equate the gateway IP with the user.",
    "sources": [
      {
        "title": "Microsoft · Ports used by RDS roles",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/remote/ports-used-by-rds"
      },
      {
        "title": "Microsoft · Remote Desktop Services roles",
        "url": "https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-roles"
      },
      {
        "title": "Microsoft · Identify the TermService listener PID",
        "url": "https://learn.microsoft.com/troubleshoot/windows-server/remote/remote-desktop-cannot-connect-remote-computer"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-08.example",
        "ip": "192.0.2.28"
      },
      "endpoint": {
        "name": "srv-remote-08.example",
        "ip": "198.51.100.28"
      },
      "relay": {
        "name": "gw-remote-08.example",
        "ip": "203.0.113.28"
      }
    },
    "clients": {
      "mstsc.exe": "mstsc.exe \"C:\\Support\\Connections\\{target}-via-gateway.rdp\""
    }
  },
  {
    "name": "Microsoft Quick Assist",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Microsoft Store app on supported Windows builds, often preinstalled or managed",
    "mode": "brokered",
    "client": [
      "QuickAssist.exe"
    ],
    "endpoint": [
      "QuickAssist.exe"
    ],
    "relay": "Microsoft Quick Assist relay",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP / TLS",
        "port": "443",
        "detail": "Helper opens outbound HTTPS to the Microsoft assistance service."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP / TLS",
        "port": "443",
        "detail": "Managed device opens outbound HTTPS to the Microsoft assistance service."
      }
    ],
    "trees": [
      {
        "label": "Sharer's interactive session",
        "nodes": [
          {
            "d": 0,
            "exe": "QuickAssist.exe",
            "cmd": "QuickAssist.exe",
            "role": "Sharing application on the assisted device. Its launcher and package path vary."
          }
        ]
      }
    ],
    "note": "Both people open the application. The sharer consents to viewing and can grant control. The relay carries the shared desktop over HTTPS. Seeing the app start does not establish that a session occurred.",
    "pivot": "Correlate app launch and outbound traffic with the user's account and help-desk ticket. Ask who initiated contact and whether viewing or control was approved.",
    "sources": [
      {
        "title": "Microsoft · How Quick Assist establishes a session",
        "url": "https://learn.microsoft.com/en-us/windows/client-management/client-tools/quick-assist"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-09.example",
        "ip": "192.0.2.29"
      },
      "endpoint": {
        "name": "srv-microsoft-09.example",
        "ip": "198.51.100.29"
      },
      "relay": {
        "name": "gw-microsoft-09.example",
        "ip": "203.0.113.29"
      }
    },
    "clients": {
      "QuickAssist.exe": "QuickAssist.exe"
    }
  },
  {
    "name": "Microsoft Intune Remote Help",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Optional licensed Intune Remote Help app and tenant configuration",
    "mode": "brokered",
    "client": [
      "RemoteHelp.exe"
    ],
    "endpoint": [
      "RemoteHelp.exe",
      "RHService.exe",
      "RemoteHelpRDP.exe"
    ],
    "relay": "Microsoft Intune Remote Help service",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP / TLS",
        "port": "443",
        "detail": "Helper opens outbound HTTPS to the Remote Help service."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP / TLS",
        "port": "443",
        "detail": "Managed device opens outbound HTTPS to the Remote Help service."
      }
    ],
    "trees": [
      {
        "label": "Background service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "RHService.exe",
            "cmd": "\"C:\\Program Files\\Remote help\\RHService.exe\"",
            "role": "Installed Remote Help service. Its presence shows availability."
          }
        ]
      },
      {
        "label": "Attended session components, parentage omitted",
        "nodes": [
          {
            "d": 0,
            "exe": "RemoteHelp.exe",
            "cmd": "\"C:\\Program Files\\Remote help\\RemoteHelp.exe\"",
            "role": "User-facing app on the device receiving assistance."
          },
          {
            "d": 0,
            "exe": "RemoteHelpRDP.exe",
            "cmd": "\"C:\\Program Files\\Remote help\\RemoteHelpRDP.exe\"",
            "role": "RDP component. Correlate its lifetime with the support session."
          }
        ]
      }
    ],
    "note": "This example is attended Windows support. Microsoft lists three Windows executables. Their launch ancestry depends on version and session mode.",
    "pivot": "Use the Intune Remote Help session report to match helper, sharer, device and time. Compare the helper's tenant identity and role to the approved service request.",
    "sources": [
      {
        "title": "Microsoft · Remote Help executables",
        "url": "https://learn.microsoft.com/en-gb/intune/remote-help/deploy"
      },
      {
        "title": "Microsoft · Remote Help networking and auditing",
        "url": "https://learn.microsoft.com/en-us/intune/remote-help/plan"
      },
      {
        "title": "Microsoft · Deploy Remote Help",
        "url": "https://learn.microsoft.com/en-us/intune/remote-help/deploy"
      },
      {
        "title": "Microsoft · Monitor sessions and collect logs",
        "url": "https://learn.microsoft.com/en-us/intune/remote-help/troubleshoot"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-10.example",
        "ip": "192.0.2.30"
      },
      "endpoint": {
        "name": "srv-microsoft-10.example",
        "ip": "198.51.100.30"
      },
      "relay": {
        "name": "gw-microsoft-10.example",
        "ip": "203.0.113.30"
      }
    },
    "clients": {
      "RemoteHelp.exe": "\"C:\\Program Files\\Remote help\\RemoteHelp.exe\""
    }
  },
  {
    "name": "Configuration Manager Remote Control",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Optional Configuration Manager client, viewer and remote control policy",
    "mode": "direct",
    "client": [
      "CmRcViewer.exe"
    ],
    "endpoint": [
      "CmRcService.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / ConfigMgr remote control",
        "port": "2701",
        "detail": "Viewer connects directly to the managed client's remote control service."
      }
    ],
    "trees": [
      {
        "label": "Configuration Manager client service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "CmRcService.exe",
            "cmd": "C:\\Windows\\CCM\\RemCtrl\\CmRcService.exe",
            "role": "Handles remote control on the managed client. The service can be active before the session."
          }
        ]
      }
    ],
    "note": "The viewer runs on the support machine. The example uses the normal client installation folder. Screen viewing or input on an existing desktop need not create a new shell.",
    "pivot": "Compare CmRcViewer.log on the viewer with CmRcService.log on the client. Verify the operator, permitted viewers and whether local consent was required by policy.",
    "sources": [
      {
        "title": "Microsoft · Configuration Manager viewer",
        "url": "https://learn.microsoft.com/en-us/intune/configmgr/core/clients/manage/remote-control/remotely-administer-a-windows-client-computer"
      },
      {
        "title": "Microsoft · Configuration Manager client file locations",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/mem/configmgr/endpoint-protection/recommended-antivirus-exclusions"
      },
      {
        "title": "Microsoft · Configuration Manager network ports",
        "url": "https://learn.microsoft.com/en-us/intune/configmgr/core/plan-design/hierarchy/ports"
      },
      {
        "title": "Microsoft · Configuration Manager log reference",
        "url": "https://learn.microsoft.com/en-us/intune/configmgr/core/plan-design/hierarchy/log-files"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-11.example",
        "ip": "192.0.2.31"
      },
      "endpoint": {
        "name": "srv-configuratio-11.example",
        "ip": "198.51.100.31"
      },
      "relay": {
        "name": "gw-configuratio-11.example",
        "ip": "203.0.113.31"
      }
    },
    "clients": {
      "CmRcViewer.exe": "CmRcViewer.exe {target}"
    }
  },
  {
    "name": "Service Control Manager / sc",
    "group": "Windows management",
    "platform": "Windows",
    "availability": "Windows component, remote SCM access depends on policy",
    "mode": "direct",
    "client": [
      "sc.exe",
      "mmc.exe"
    ],
    "endpoint": [
      "services.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / RPC",
        "port": "135",
        "detail": "Endpoint Mapper lookup."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / MSRPC",
        "port": "50184",
        "detail": "Example negotiated server port in the modern default range 49152–65535. Use the port returned by the mapper."
      }
    ],
    "trees": [
      {
        "label": "Existing Service Control Manager",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          }
        ]
      }
    ],
    "note": "A remote status query can complete inside services.exe with no new target process. Starting a stopped service may create its configured service process or use an existing shared host. RPC over SMB named pipes is another supported transport.",
    "pivot": "Use the client request, RPC peer and any resulting service transition together. System 7045 records service installation. An ordinary query does not produce a 7045.",
    "sources": [
      {
        "title": "Microsoft · Remote Service Control Manager transports",
        "url": "https://learn.microsoft.com/en-us/windows/win32/services/services-and-rpc-tcp"
      },
      {
        "title": "Microsoft · Service Controller queries",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query"
      },
      {
        "title": "Microsoft · Windows service and RPC ports",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-12.example",
        "ip": "192.0.2.32"
      },
      "endpoint": {
        "name": "srv-service-12.example",
        "ip": "198.51.100.32"
      },
      "relay": {
        "name": "gw-service-12.example",
        "ip": "203.0.113.32"
      }
    },
    "clients": {
      "sc.exe": "sc.exe \\\\{target} query Spooler",
      "mmc.exe": "mmc.exe C:\\Windows\\System32\\services.msc"
    }
  },
  {
    "name": "Task Scheduler remote management",
    "group": "Windows management",
    "platform": "Windows",
    "availability": "Windows component where remote task management is permitted",
    "mode": "direct",
    "client": [
      "schtasks.exe",
      "mmc.exe"
    ],
    "endpoint": [
      "svchost.exe",
      "Schedule"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / RPC",
        "port": "135",
        "detail": "Endpoint Mapper lookup."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / MSRPC",
        "port": "50188",
        "detail": "Example negotiated server port in the modern default range 49152–65535. Use the port returned by the mapper."
      }
    ],
    "trees": [
      {
        "label": "Existing Task Scheduler service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k netsvcs -p -s Schedule",
            "role": "Hosts the Schedule service. An RPC request to list tasks needs no new child."
          }
        ]
      },
      {
        "label": "Alternate event · an executable task runs later on an older build",
        "nodes": [
          {
            "d": 0,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k netsvcs",
            "role": "Service host for the scheduler on the example build."
          },
          {
            "d": 1,
            "exe": "taskeng.exe",
            "cmd": "C:\\Windows\\System32\\taskeng.exe",
            "role": "Task engine seen on older Windows versions. The engine is not universal."
          },
          {
            "d": 2,
            "exe": "hostname.exe",
            "cmd": "C:\\Windows\\System32\\hostname.exe",
            "role": "Example benign action. Attribute it to the specific task instance."
          }
        ]
      }
    ],
    "note": "This example is a task query using the modern scheduler interface. Task registration is separate from execution. An action can run on a later trigger and its parent varies by Windows build and action type.",
    "pivot": "Look for Security 4698 only if a task was created. TaskScheduler/Operational and task XML can tie a later action or completion to the task name and instance.",
    "sources": [
      {
        "title": "Microsoft · Remote scheduled task operations",
        "url": "https://learn.microsoft.com/en-us/windows/win32/taskschd/schtasks"
      },
      {
        "title": "Microsoft · Task Scheduler RPC transports",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-tsch/400d77fe-2f1a-4a8e-a90b-a8f82fad5a20"
      },
      {
        "title": "Microsoft · Security event 4698",
        "url": "https://learn.microsoft.com/windows/security/threat-protection/auditing/event-4698"
      },
      {
        "title": "JPCERT/CC · Example Task Scheduler execution tree",
        "url": "https://jpcertcc.github.io/ToolAnalysisResultSheet/details/schtasks.htm"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-13.example",
        "ip": "192.0.2.33"
      },
      "endpoint": {
        "name": "srv-task-13.example",
        "ip": "198.51.100.33"
      },
      "relay": {
        "name": "gw-task-13.example",
        "ip": "203.0.113.33"
      }
    },
    "clients": {
      "schtasks.exe": "schtasks.exe /query /s {target} /tn \"\\Microsoft\\Windows\\Defrag\\ScheduledDefrag\"",
      "mmc.exe": "mmc.exe C:\\Windows\\System32\\taskschd.msc"
    }
  },
  {
    "name": "Remote Registry",
    "group": "Windows management",
    "platform": "Windows",
    "availability": "Bundled Windows service. Startup settings and remote access restrictions vary.",
    "mode": "direct",
    "client": [
      "reg.exe",
      "regedit.exe"
    ],
    "endpoint": [
      "svchost.exe",
      "RemoteRegistry"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / SMB + MSRPC",
        "port": "445",
        "detail": "The Remote Registry protocol uses the winreg named pipe over SMB."
      }
    ],
    "trees": [
      {
        "label": "Remote Registry service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k LocalService -p -s RemoteRegistry",
            "role": "Services remote registry requests inside svchost. It can already be running or start on demand."
          }
        ]
      }
    ],
    "note": "Opening a remote registry key does not require reg.exe or regedit.exe on the managed device. Shared hosting may omit the service-specific switch.",
    "pivot": "Match the winreg pipe and SMB account with the service PID. Registry value-change events require auditing and apply to changes, so an uneventful read can leave sparse evidence.",
    "sources": [
      {
        "title": "Microsoft · Remote Registry named pipe",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rrp/01e7fc6d-0c96-425a-a26a-6b75c67ca77d"
      },
      {
        "title": "Microsoft · Remote Registry over SMB",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rrp/252486eb-febc-4c7a-a1d1-fdfca466bdb5"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-14.example",
        "ip": "192.0.2.34"
      },
      "endpoint": {
        "name": "srv-remote-14.example",
        "ip": "198.51.100.34"
      },
      "relay": {
        "name": "gw-remote-14.example",
        "ip": "203.0.113.34"
      }
    },
    "clients": {
      "reg.exe": "reg.exe query \"\\\\{target}\\HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\" /v DisplayVersion",
      "regedit.exe": "C:\\Windows\\regedit.exe"
    }
  },
  {
    "name": "Event Viewer / Windows Event Utility",
    "group": "Windows management",
    "platform": "Windows",
    "availability": "Windows component where remote event log management is allowed",
    "mode": "direct",
    "client": [
      "mmc.exe",
      "wevtutil.exe",
      "powershell.exe"
    ],
    "endpoint": [
      "svchost.exe",
      "EventLog"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / RPC",
        "port": "135",
        "detail": "Endpoint Mapper lookup."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / MSRPC",
        "port": "50212",
        "detail": "Example negotiated server port in the modern default range 49152–65535. Use the port returned by the mapper."
      }
    ],
    "trees": [
      {
        "label": "Windows Event Log service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k LocalServiceNetworkRestricted -p -s EventLog",
            "role": "Reads the requested channel for the remote caller."
          }
        ]
      }
    ],
    "note": "Event Viewer uses the eventvwr.msc snap-in inside mmc.exe. This example reads a modern remote log over MS-EVEN6. The viewer and wevtutil.exe do not need to appear on the destination.",
    "pivot": "Correlate the event-log RPC interface, source process and account. Distinguish an on-demand read from a Windows Event Forwarding subscription over WS-Man.",
    "sources": [
      {
        "title": "Microsoft · Event Log Remoting protocol",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-even6"
      },
      {
        "title": "Microsoft · Event Log dynamic RPC endpoint",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-even6/3479d837-b759-4b13-9d5e-4c93eede7cb6"
      },
      {
        "title": "Microsoft · Windows Event Utility",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-15.example",
        "ip": "192.0.2.35"
      },
      "endpoint": {
        "name": "srv-event-15.example",
        "ip": "198.51.100.35"
      },
      "relay": {
        "name": "gw-event-15.example",
        "ip": "203.0.113.35"
      }
    },
    "clients": {
      "mmc.exe": "mmc.exe C:\\Windows\\System32\\eventvwr.msc",
      "wevtutil.exe": "wevtutil.exe gl System /r:{target}",
      "powershell.exe": "powershell.exe -NoProfile -Command \"Get-WinEvent -ListLog System -ComputerName {target}\""
    }
  },
  {
    "name": "SMB file share access",
    "group": "File access",
    "platform": "Windows",
    "availability": "Windows SMB client and server components, subject to sharing and firewall policy",
    "mode": "direct",
    "client": [
      "explorer.exe",
      "net.exe",
      "robocopy.exe"
    ],
    "endpoint": [
      "System",
      "LanmanServer"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / SMB",
        "port": "445",
        "detail": "Standard direct-hosted SMB2/SMB3 path, using a share on the managed device."
      }
    ],
    "trees": [
      {
        "label": "Kernel SMB server context",
        "nodes": [
          {
            "d": 0,
            "exe": "System",
            "cmd": "No user-mode command line",
            "role": "Kernel System process, commonly PID 4. SMB server drivers such as srv2.sys are drivers, not process children."
          }
        ]
      },
      {
        "label": "Server service, separate component",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k netsvcs -p -s LanmanServer",
            "role": "Manages Windows file sharing. The kernel stack services file traffic."
          }
        ]
      }
    ],
    "note": "A share browse or file copy does not start the copied file. Source-side file access can originate in an application although network events are attributed to System.",
    "pivot": "Match share events 5140 or 5145, where audited, to the requesting IP, account and relative path. Look for a separate process start before concluding that a file ran.",
    "sources": [
      {
        "title": "Microsoft · SMB client and server components",
        "url": "https://learn.microsoft.com/troubleshoot/windows-server/networking/troubleshoot-smb-guidance"
      },
      {
        "title": "Microsoft · Detailed File Share event 5145",
        "url": "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-5145"
      },
      {
        "title": "Microsoft · Windows service and RPC ports",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-16.example",
        "ip": "192.0.2.36"
      },
      "endpoint": {
        "name": "srv-smb-16.example",
        "ip": "198.51.100.36"
      },
      "relay": {
        "name": "gw-smb-16.example",
        "ip": "203.0.113.36"
      }
    },
    "clients": {
      "explorer.exe": "explorer.exe \"\\\\{target}\\SupportDocs\"",
      "net.exe": "net.exe use \"\\\\{target}\\SupportDocs\" /persistent:no",
      "robocopy.exe": "robocopy.exe \"\\\\{target}\\SupportDocs\" \"C:\\Support\\Preview\" *.txt /L"
    }
  },
  {
    "name": "Windows Remote Assistance / MSRA",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Classic Windows component on supported editions, controlled by Remote Assistance policy",
    "mode": "direct",
    "client": [
      "msra.exe"
    ],
    "endpoint": [
      "msra.exe",
      "raserver.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / RPC",
        "port": "135",
        "detail": "Offered assistance starts with a lookup on the RPC endpoint mapper."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / DCOM",
        "port": "50233",
        "detail": "Illustrative dynamic RPC port for MS-RAI. The helper retrieves the connection details from the assisted device."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / Remote Assistance",
        "port": "50234",
        "detail": "Separate illustrative listener from the Remote Assistance connection string. Actual address and port come from the ticket."
      }
    ],
    "trees": [
      {
        "label": "Assisted user's session, component roots shown",
        "nodes": [
          {
            "d": 0,
            "exe": "msra.exe",
            "cmd": "C:\\Windows\\System32\\msra.exe",
            "role": "Interactive Remote Assistance application on the assisted computer."
          },
          {
            "d": 0,
            "exe": "raserver.exe",
            "cmd": "C:\\Windows\\System32\\raserver.exe",
            "role": "Remote Assistance server component used in offered assistance. Direct parent is omitted."
          }
        ]
      }
    ],
    "note": "This is the classic offered-assistance workflow on a reachable Windows network. Invitation, NAT traversal and OS version can change setup and transport. Quick Assist is a separate product.",
    "pivot": "Review Remote Assistance session logs if logging is enabled and confirm the helper identity, policy and consent. The negotiated address in an invitation helps validate the flow.",
    "sources": [
      {
        "title": "Microsoft · Remote Assistance executable firewall exceptions and logs",
        "url": "https://learn.microsoft.com/en-us/windows/client-management/mdm/policy-csp-remoteassistance"
      },
      {
        "title": "Microsoft · Remote Assistance negotiated listener",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rai/1f30867a-99ce-48b5-a72c-660e00d92722"
      },
      {
        "title": "Microsoft · Remote Assistance initiation through DCOM",
        "url": "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rai/bfb09813-ed0e-4180-bbaa-be84c125bce8"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-17.example",
        "ip": "192.0.2.37"
      },
      "endpoint": {
        "name": "srv-windows-17.example",
        "ip": "198.51.100.37"
      },
      "relay": {
        "name": "gw-windows-17.example",
        "ip": "203.0.113.37"
      }
    },
    "clients": {
      "msra.exe": "C:\\Windows\\System32\\msra.exe"
    }
  },
  {
    "name": "Windows Admin Center gateway",
    "group": "Windows management",
    "platform": "Windows Server",
    "availability": "Optional Windows Admin Center gateway and browser, managed node configured for WinRM",
    "mode": "brokered",
    "client": [
      "msedge.exe",
      "chrome.exe"
    ],
    "endpoint": [
      "WinRM",
      "wsmprovhost.exe"
    ],
    "relay": "Windows Admin Center gateway",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP / HTTPS",
        "port": "443",
        "detail": "Configured HTTPS port in this gateway deployment. The installation sets the listening port."
      },
      {
        "from": "relay",
        "to": "endpoint",
        "proto": "TCP / WS-Man",
        "port": "5985",
        "detail": "Gateway initiates WinRM to the managed node. Configured HTTPS can use 5986."
      }
    ],
    "trees": [
      {
        "label": "WinRM listener service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k NetworkService -p -s WinRM",
            "role": "Hosts WinRM. HTTP.sys can own the listening socket in network telemetry."
          }
        ]
      },
      {
        "label": "PowerShell plug-in on a Windows PowerShell endpoint",
        "nodes": [
          {
            "d": 0,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k DcomLaunch -p",
            "role": "Example activation parent. Verify its actual PID and service group on this build."
          },
          {
            "d": 1,
            "exe": "wsmprovhost.exe",
            "cmd": "C:\\Windows\\System32\\wsmprovhost.exe -Embedding",
            "role": "Hosts the remote PowerShell runspace. A built-in cmdlet can complete inside this process."
          }
        ]
      }
    ],
    "note": "Example of an administration extension using remote PowerShell. Other extensions can use WMI or a different service. The host-side peer in this layout is the gateway.",
    "pivot": "Check WindowsAdminCenter event 4000 where recorded on the managed node for the originating gateway and user. Compare it with gateway events, the requested action and WinRM telemetry.",
    "sources": [
      {
        "title": "Microsoft · Windows Admin Center installation topologies",
        "url": "https://learn.microsoft.com/en-us/windows-server/manage/windows-admin-center/plan/installation-options"
      },
      {
        "title": "Microsoft · How the Windows Admin Center gateway manages nodes",
        "url": "https://learn.microsoft.com/en-us/windows-server/manage/windows-admin-center/understand/what-is"
      },
      {
        "title": "Microsoft · Windows Admin Center event logging",
        "url": "https://learn.microsoft.com/en-us/windows-server/manage/windows-admin-center/use/logging"
      },
      {
        "title": "Microsoft · PowerShell remoting FAQ",
        "url": "https://learn.microsoft.com/en-gb/powershell/scripting/security/remoting/powershell-remoting-faq?view=powershell-7.4"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-18.example",
        "ip": "192.0.2.38"
      },
      "endpoint": {
        "name": "srv-windows-18.example",
        "ip": "198.51.100.38"
      },
      "relay": {
        "name": "gw-windows-18.example",
        "ip": "203.0.113.38"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe \"https://{relay}/\"",
      "chrome.exe": "chrome.exe \"https://{relay}/\""
    }
  },
  {
    "name": "Hyper-V Virtual Machine Connection",
    "group": "Virtual console",
    "platform": "Windows Hyper-V host",
    "availability": "Optional Hyper-V role and management tools",
    "mode": "direct",
    "client": [
      "vmconnect.exe"
    ],
    "endpoint": [
      "vmms.exe",
      "vmwp.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / VMConnect",
        "port": "2179",
        "detail": "Console connection to the Hyper-V host. This is not a network connection to the guest."
      }
    ],
    "trees": [
      {
        "label": "Hyper-V host for a running VM",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Service Control Manager. This long-lived process starts Windows service processes."
          },
          {
            "d": 1,
            "exe": "vmms.exe",
            "cmd": "C:\\Windows\\System32\\vmms.exe",
            "role": "Virtual Machine Management Service in the management OS."
          }
        ]
      },
      {
        "label": "Existing VM worker, immediate parent omitted",
        "nodes": [
          {
            "d": 0,
            "exe": "vmwp.exe",
            "cmd": "C:\\Windows\\System32\\vmwp.exe",
            "role": "Worker for an existing running VM. It follows the VM lifecycle. Confirm its creator PID on this host and build."
          }
        ]
      }
    ],
    "note": "The managed device in this diagram is the virtualization host. Basic console access can show guest firmware or the guest desktop. Connecting to an already-running VM need not start another vmwp.exe.",
    "pivot": "Correlate the management workstation and host-side connection with the VM's identifier and Hyper-V logs. Inspect guest logons separately if attributing actions inside the VM.",
    "sources": [
      {
        "title": "Microsoft · Hyper-V Virtual Machine Connection",
        "url": "https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/virtual-machine-connection"
      },
      {
        "title": "Microsoft · Hyper-V management and worker roles",
        "url": "https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/architecture"
      },
      {
        "title": "Microsoft · Hyper-V connectivity and VMConnect ports",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/virtualization/hyper-v-cluster-connectivity-management-configuration"
      }
    ],
    "section": "Windows administration",
    "hosts": {
      "client": {
        "name": "ops-19.example",
        "ip": "192.0.2.39"
      },
      "endpoint": {
        "name": "hyperv-19.example",
        "ip": "198.51.100.39"
      },
      "relay": {
        "name": "gw-hyperv-19.example",
        "ip": "203.0.113.39"
      }
    },
    "clients": {
      "vmconnect.exe": "vmconnect.exe {target} \"Training-VM\""
    }
  },
  {
    "name": "TeamViewer Host",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "TeamViewer.exe"
    ],
    "endpoint": [
      "TeamViewer_Service.exe",
      "TeamViewer_Desktop.exe"
    ],
    "relay": "TeamViewer router",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "5938",
        "detail": "Operator side opens an outbound connection. Preferred router port in this TCP example. UDP 5938 is also supported."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "5938",
        "detail": "Managed device opens a separate outbound connection. Preferred router port in this TCP example. UDP 5938 is also supported."
      }
    ],
    "trees": [
      {
        "label": "Installed Host service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "TeamViewer_Service.exe",
            "cmd": "\"C:\\Program Files\\TeamViewer\\TeamViewer_Service.exe\"",
            "role": "Background host for the managed installation."
          }
        ]
      },
      {
        "label": "Desktop component · parent varies",
        "nodes": [
          {
            "d": 0,
            "exe": "TeamViewer_Desktop.exe",
            "cmd": "\"TeamViewer_Desktop.exe\"",
            "role": "Desktop-side helper. Seeing its image alone does not identify a technician."
          }
        ]
      }
    ],
    "note": "The diagram shows a relayed connection. TeamViewer can negotiate a peer path and documents 443 and 80 fallbacks, subject to product and version.",
    "pivot": "Match connection times and partner ID in host connection history with the approved support account, then verify the executable signer and installation path.",
    "sources": [
      {
        "title": "TeamViewer · Ports and connection modes",
        "url": "https://www.teamviewer.com/en-us/global/support/knowledge-base/teamviewer-remote/troubleshooting/ports-used-by-teamviewer/"
      },
      {
        "title": "TeamViewer · Host executables",
        "url": "https://dl.teamviewer.com/docs/en/TeamViewer_Tensor_SetupGuide_EmailSolution.pdf#page=11"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-20.example",
        "ip": "192.0.2.40"
      },
      "endpoint": {
        "name": "srv-teamviewer-20.example",
        "ip": "198.51.100.40"
      },
      "relay": {
        "name": "gw-teamviewer-20.example",
        "ip": "203.0.113.40"
      }
    },
    "clients": {
      "TeamViewer.exe": "TeamViewer.exe"
    }
  },
  {
    "name": "AnyDesk",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation or portable",
    "mode": "brokered",
    "client": [
      "AnyDesk.exe"
    ],
    "endpoint": [
      "AnyDesk.exe"
    ],
    "relay": "AnyDesk relay",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "6568",
        "detail": "Operator side opens an outbound connection. One supported relay port. TCP 80 or 443 may also be used."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "6568",
        "detail": "Managed device opens a separate outbound connection. One supported relay port. TCP 80 or 443 may also be used."
      }
    ],
    "trees": [
      {
        "label": "Installed service example",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "AnyDesk.exe",
            "cmd": "\"C:\\Program Files (x86)\\AnyDesk\\AnyDesk.exe\" --service",
            "role": "Installed background service. The same image can run as a foreground application."
          }
        ]
      }
    ],
    "note": "Portable attended copies can run under a user launcher. A direct session can instead use the configured local port, commonly TCP 7070. Discovery multicast is a different signal.",
    "pivot": "Separate installed service-mode processes from interactive copies in Downloads. Compare the session trace and remote AnyDesk ID with the service desk ticket.",
    "sources": [
      {
        "title": "AnyDesk · Network ports",
        "url": "https://support.anydesk.com/docs/firewall"
      },
      {
        "title": "AnyDesk · Direct and relayed settings",
        "url": "https://support.anydesk.com/docs/settings"
      },
      {
        "title": "AnyDesk · Windows executable",
        "url": "https://support.anydesk.com/docs/command-line-interface-for-windows"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-21.example",
        "ip": "192.0.2.41"
      },
      "endpoint": {
        "name": "srv-anydesk-21.example",
        "ip": "198.51.100.41"
      },
      "relay": {
        "name": "gw-anydesk-21.example",
        "ip": "203.0.113.41"
      }
    },
    "clients": {
      "AnyDesk.exe": "\"C:\\Program Files (x86)\\AnyDesk\\AnyDesk.exe\""
    }
  },
  {
    "name": "ConnectWise ScreenConnect",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "ScreenConnect.WindowsClient.exe"
    ],
    "endpoint": [
      "ScreenConnect.ClientService.exe",
      "ScreenConnect.WindowsClient.exe"
    ],
    "relay": "ScreenConnect cloud relay",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. Cloud relay example. Self-hosted instances can use another relay port."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. Cloud relay example. Self-hosted instances can use another relay port."
      }
    ],
    "trees": [
      {
        "label": "Observed Access-client pattern",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "ScreenConnect.ClientService.exe",
            "cmd": "\"C:\\Program Files (x86)\\ScreenConnect Client (a1b2c3d4)\\ScreenConnect.ClientService.exe\"",
            "role": "Persistent Access client service tied to a ScreenConnect instance."
          },
          {
            "d": 2,
            "exe": "ScreenConnect.WindowsClient.exe",
            "cmd": "\"ScreenConnect.WindowsClient.exe\"",
            "role": "Interactive session component observed beneath ClientService. More than one instance is possible."
          }
        ]
      }
    ],
    "note": "WindowsClient can appear on either side. The installation instance and service parent help distinguish the managed Access client from the technician console.",
    "pivot": "Compare the instance suffix and relay hostname with the authorized tenant. A second, signed instance may belong to a different organization.",
    "sources": [
      {
        "title": "JPCERT/CC conference · Observed ScreenConnect process tree and relay connection",
        "url": "https://jsac.jpcert.or.jp/archive/2023/pdf/JSAC2023_1_1_yamashige-nakatani-tanaka_en.pdf#page=48"
      },
      {
        "title": "Microsoft Security · Windows service and client components",
        "url": "https://www.microsoft.com/en-us/security/blog/2026/09/29/phishing-abuses-rmm-tools-persistent-access/"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-22.example",
        "ip": "192.0.2.42"
      },
      "endpoint": {
        "name": "srv-connectwise-22.example",
        "ip": "198.51.100.42"
      },
      "relay": {
        "name": "gw-connectwise-22.example",
        "ip": "203.0.113.42"
      }
    },
    "clients": {
      "ScreenConnect.WindowsClient.exe": "ScreenConnect.WindowsClient.exe"
    }
  },
  {
    "name": "Splashtop Streamer",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "strwinclt.exe"
    ],
    "endpoint": [
      "SRService.exe",
      "SRAgent.exe",
      "SRManager.exe"
    ],
    "relay": "Splashtop relay",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. Relayed cloud session over TLS."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. Relayed cloud session over TLS."
      }
    ],
    "trees": [
      {
        "label": "Persistent Streamer",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "SRService.exe",
            "cmd": "\"C:\\Program Files (x86)\\Splashtop\\Splashtop Remote\\Server\\SRService.exe\"",
            "role": "SplashtopRemoteService keeps the installed Streamer available."
          },
          {
            "d": 2,
            "exe": "SRManager.exe",
            "cmd": "\"C:\\Program Files (x86)\\Splashtop\\Splashtop Remote\\Server\\SRManager.exe\"",
            "role": "Streamer management process commonly launched by SRService.exe."
          }
        ]
      }
    ],
    "note": "Splashtop Business runs on the operator side. An RMM integration can deploy the same Streamer, so the binary may be present without a standalone Splashtop rollout.",
    "pivot": "Use team session history, deployment inventory and the target Streamer identity to distinguish an authorized integration from an unapproved enrollment.",
    "sources": [
      {
        "title": "Splashtop · Firewall and network guidance",
        "url": "https://support-splashtopbusiness.splashtop.com/hc/en-us/articles/115001811966-What-Are-the-Firewall-Exceptions-and-IP-addresses-of-Splashtop-Servers-Services"
      },
      {
        "title": "Splashtop · Streamer service",
        "url": "https://support-splashtopbusiness.splashtop.com/hc/en-us/articles/5020918785819-Common-problems-that-cause-Streamer-to-go-offline"
      },
      {
        "title": "FortiGuard IR · Observed executable metadata",
        "url": "https://www.fortinet.com/content/dam/fortinet/assets/threat-reports/report-fortiguard-incident-response.pdf#page=34"
      },
      {
        "title": "Windows package inventory · Business client 3.8.601",
        "url": "https://www.advanceduninstaller.com/Splashtop-Business-b6cb723d1578381b53dc33d7d3c6f617-application.htm"
      },
      {
        "title": "EchoTrail · Observed Streamer process ancestry",
        "url": "https://echotrail.io/insights/srservice.exe/"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-23.example",
        "ip": "192.0.2.43"
      },
      "endpoint": {
        "name": "srv-splashtop-23.example",
        "ip": "198.51.100.43"
      },
      "relay": {
        "name": "gw-splashtop-23.example",
        "ip": "203.0.113.43"
      }
    },
    "clients": {
      "strwinclt.exe": "strwinclt.exe"
    }
  },
  {
    "name": "Splashtop SOS",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party, attended portable tool",
    "mode": "brokered",
    "client": [
      "strwinclt.exe"
    ],
    "endpoint": [
      "SplashtopSOS.exe",
      "SRAgentSOS.exe",
      "SRManagerSOS.exe",
      "SRServiceSOS.exe"
    ],
    "relay": "Splashtop relay",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. Same cloud transport as Splashtop Business."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. Same cloud transport as Splashtop Business."
      }
    ],
    "trees": [
      {
        "label": "User opens SOS from Downloads",
        "nodes": [
          {
            "d": 0,
            "exe": "explorer.exe",
            "cmd": "C:\\Windows\\explorer.exe",
            "role": "Interactive Windows shell in this example. Other launchers can produce a different parent."
          },
          {
            "d": 1,
            "exe": "SplashtopSOS.exe",
            "cmd": "\"C:\\Users\\analyst\\Downloads\\SplashtopSOS.exe\"",
            "role": "Illustrative download name. Custom-branded packages may use another name."
          }
        ]
      },
      {
        "label": "Extracted session component · direct parent not asserted",
        "nodes": [
          {
            "d": 0,
            "exe": "SRManagerSOS.exe",
            "cmd": "\"C:\\Users\\analyst\\AppData\\Local\\Temp\\unpacksos\\18421\\SRManagerSOS.exe\"",
            "role": "One temporary SOS runtime component."
          }
        ]
      }
    ],
    "note": "SOS extracts session-specific components into a numbered temporary folder. The presence of SRServiceSOS.exe in this package does not establish a persistent Streamer installation.",
    "pivot": "Line up the download origin, interactive user, temporary extraction time and technician session history. Compare the SOS suffix to ordinary Streamer processes.",
    "sources": [
      {
        "title": "Splashtop · SOS temporary runtime and processes",
        "url": "https://support-splashtopbusiness.splashtop.com/hc/en-us/articles/51759917608731-What-Antivirus-EDR-and-Firewall-Exceptions-Are-Required-for-Splashtop-SOS"
      },
      {
        "title": "Splashtop · Firewall and network guidance",
        "url": "https://support-splashtopbusiness.splashtop.com/hc/en-us/articles/115001811966-What-Are-the-Firewall-Exceptions-and-IP-addresses-of-Splashtop-Servers-Services"
      },
      {
        "title": "Windows package inventory · Business client 3.8.601",
        "url": "https://www.advanceduninstaller.com/Splashtop-Business-b6cb723d1578381b53dc33d7d3c6f617-application.htm"
      },
      {
        "title": "Splashtop · Standard SOS executable name",
        "url": "https://support-splashtopbusiness.splashtop.com/hc/en-us/articles/212724643-How-to-fix-SOS-not-downloading-opening"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-24.example",
        "ip": "192.0.2.44"
      },
      "endpoint": {
        "name": "srv-splashtop-24.example",
        "ip": "198.51.100.44"
      },
      "relay": {
        "name": "gw-splashtop-24.example",
        "ip": "203.0.113.44"
      }
    },
    "clients": {
      "strwinclt.exe": "strwinclt.exe"
    }
  },
  {
    "name": "BeyondTrust Remote Support · attended client",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party session download",
    "mode": "brokered",
    "client": [
      "bomgar-rep.exe"
    ],
    "endpoint": [
      "bomgar-scc-<uid>.exe",
      "bomgar-scc.exe"
    ],
    "relay": "BeyondTrust support appliance",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. TLS session to the organization’s support site."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. TLS session to the organization’s support site."
      }
    ],
    "trees": [
      {
        "label": "User opens customer client from Downloads",
        "nodes": [
          {
            "d": 0,
            "exe": "explorer.exe",
            "cmd": "C:\\Windows\\explorer.exe",
            "role": "Interactive Windows shell in this example. Other launchers can produce a different parent."
          },
          {
            "d": 1,
            "exe": "bomgar-scc-<uid>.exe",
            "cmd": "\"C:\\Users\\analyst\\Downloads\\bomgar-scc-a08b19c7.exe\"",
            "role": "Customer-side packaged client. The UID is generated by the support site."
          }
        ]
      }
    ],
    "note": "This is an attended session using a Bomgar-named package. The persistent Jump Client is a separate deployment mode and has a different lifecycle.",
    "pivot": "Identify the appliance hostname in DNS or proxy telemetry and match it to the approved support site and its session report. A familiar vendor name cannot identify the tenant.",
    "sources": [
      {
        "title": "BeyondTrust · Remote Support clients and appliance ports",
        "url": "https://docs.beyondtrust.com/rs/v25.1/docs/on-prem-network"
      },
      {
        "title": "BeyondTrust · Representative console guide",
        "url": "https://www.beyondtrust.com/docs/archive/remote-support/24-1/rs-rep-console-24-1.pdf#page=127"
      },
      {
        "title": "BeyondTrust · Representative console executable",
        "url": "https://docs.beyondtrust.com/rs/reference/client-scripting-api"
      },
      {
        "title": "BeyondTrust · Customer client download lifecycle",
        "url": "https://docs.beyondtrust.com/rs/v24.3/docs/session-gen"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-25.example",
        "ip": "192.0.2.45"
      },
      "endpoint": {
        "name": "srv-beyondtrust-25.example",
        "ip": "198.51.100.45"
      },
      "relay": {
        "name": "gw-beyondtrust-25.example",
        "ip": "203.0.113.45"
      }
    },
    "clients": {
      "bomgar-rep.exe": "bomgar-rep.exe"
    }
  },
  {
    "name": "LogMeIn Central / Pro",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "LMIIgnition.exe"
    ],
    "endpoint": [
      "LogMeIn.exe",
      "LMIGuardianSvc.exe",
      "LogMeInSystray.exe"
    ],
    "relay": "LogMeIn gateway",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. Gateway-mediated example. Direct session paths can also occur."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. Gateway-mediated example. Direct session paths can also occur."
      }
    ],
    "trees": [
      {
        "label": "Guardian service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "LMIGuardianSvc.exe",
            "cmd": "\"LMIGuardianSvc.exe\"",
            "role": "Guardian service monitors LogMeIn components. Its presence alone is weak session evidence."
          }
        ]
      },
      {
        "label": "Host engine · parent not asserted",
        "nodes": [
          {
            "d": 0,
            "exe": "LogMeIn.exe",
            "cmd": "\"LogMeIn.exe\"",
            "role": "Host-side remote access component. LogMeInSystray.exe is a separate desktop application."
          }
        ]
      }
    ],
    "note": "LMIIgnition.exe is the operator client. A long-lived Guardian process or a systray icon can be present while nobody is connected.",
    "pivot": "Match the host access log with the Central or Pro account activity. Separate the Guardian service lifetime from the recorded remote-control interval.",
    "sources": [
      {
        "title": "LogMeIn Central · Windows components and firewall",
        "url": "https://lmi-documentation-origin.azurewebsites.net/webhelp/EN/CentralUserGuide/LogMeIn/c_lmi_firewalls.html"
      },
      {
        "title": "GoTo · Central and Pro security architecture",
        "url": "https://www.goto.com/-/media/PDFs/trust-resource-center/Central-Pro-TOMs-Aug2025"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-26.example",
        "ip": "192.0.2.46"
      },
      "endpoint": {
        "name": "srv-logmein-26.example",
        "ip": "198.51.100.46"
      },
      "relay": {
        "name": "gw-logmein-26.example",
        "ip": "203.0.113.46"
      }
    },
    "clients": {
      "LMIIgnition.exe": "LMIIgnition.exe"
    }
  },
  {
    "name": "LogMeIn Resolve (GoTo Resolve)",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "GoToResolveUnattended.exe",
      "GoToResolveRemoteControl.exe"
    ],
    "relay": "GoTo Media Service",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. TCP media-service example. UDP 15000 is an alternative."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. TCP media-service example. UDP 15000 is an alternative."
      }
    ],
    "trees": [
      {
        "label": "Installed build 1.27 · observed branch",
        "nodes": [
          {
            "d": 0,
            "exe": "GoToResolveUnattended.exe",
            "cmd": "\"GoToResolveUnattended.exe\"",
            "role": "Unattended endpoint supervisor. Upper service wrappers vary by version."
          },
          {
            "d": 1,
            "exe": "GoToResolveRemoteControl.exe",
            "cmd": "\"C:\\Program Files (x86)\\GoTo Resolve Unattended\\800123\\GoToResolveRemoteControl.exe\" -LogLevel 2",
            "role": "Remote-control module observed under the unattended supervisor."
          }
        ]
      }
    ],
    "note": "The technician may use a web console or the installed console. The endpoint can have several support modules running before anyone views the desktop.",
    "pivot": "Tie the installation’s organization or company ID to the approved tenant and the specific support session. Module startup by itself cannot establish what the operator did.",
    "sources": [
      {
        "title": "GoTo · Resolve session transport and identity",
        "url": "https://www.goto.com/-/media/PDFs/trust-resource-center/Q3-2025-GoTo-Resolve-TOMs#page=4"
      },
      {
        "title": "Recorded Windows process metadata · Resolve 1.27.1, parent and child",
        "url": "https://any.run/report/036cd70928477e0e7de9cc04ca3ff2bd5f2b3fc26ef24aa6c56f51a521b255a8/fba49da1-6f1e-482c-9a2d-442a102f8500"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-27.example",
        "ip": "192.0.2.47"
      },
      "endpoint": {
        "name": "srv-logmein-27.example",
        "ip": "198.51.100.47"
      },
      "relay": {
        "name": "gw-logmein-27.example",
        "ip": "203.0.113.47"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "Chrome Remote Desktop · unattended host",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Optional Google host installation",
    "mode": "brokered",
    "client": [
      "chrome.exe"
    ],
    "endpoint": [
      "remoting_host.exe",
      "remoting_network.exe",
      "remoting_desktop.exe"
    ],
    "relay": "Google signaling / TURN services",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. HTTPS signaling and authentication."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. HTTPS signaling and authentication."
      },
      {
        "from": "client",
        "to": "relay",
        "proto": "UDP",
        "port": "3478",
        "detail": "Operator side opens an outbound connection. TURN example. UDP is preferred when supported."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "UDP",
        "port": "3478",
        "detail": "Managed device opens a separate outbound connection. TURN example. UDP is preferred when supported."
      }
    ],
    "trees": [
      {
        "label": "Windows host and workers",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "remoting_host.exe",
            "cmd": "\"remoting_host.exe\"",
            "role": "Host daemon independent of an open Chrome browser."
          },
          {
            "d": 2,
            "exe": "remoting_network.exe",
            "cmd": "\"remoting_network.exe\"",
            "role": "Worker handles signaling and authentication."
          },
          {
            "d": 2,
            "exe": "remoting_desktop.exe",
            "cmd": "\"remoting_desktop.exe\"",
            "role": "Worker captures the desktop and injects input for the Windows session."
          }
        ]
      }
    ],
    "note": "One relayed path is shown. ICE can select direct connectivity. A separate remoting_peer_connection.exe worker is present on some versions and rollout cohorts.",
    "pivot": "Look for the installed host service, enrollment and interactive session at the same time. Normal Chrome browsing to a Google domain is weak evidence.",
    "sources": [
      {
        "title": "Chromium · Windows remote host process roles",
        "url": "https://chromium.googlesource.com/chromium/src.git/%2B/refs/heads/main/remoting/SECURITY.md"
      },
      {
        "title": "Google · Remote Desktop network guide",
        "url": "https://support.google.com/chrome/a/answer/16364503?hl=en"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-28.example",
        "ip": "192.0.2.48"
      },
      "endpoint": {
        "name": "srv-chrome-28.example",
        "ip": "198.51.100.48"
      },
      "relay": {
        "name": "gw-chrome-28.example",
        "ip": "203.0.113.48"
      }
    },
    "clients": {
      "chrome.exe": "chrome.exe"
    }
  },
  {
    "name": "RustDesk · self-hosted relay",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Third-party installation or portable",
    "mode": "brokered",
    "client": [
      "rustdesk.exe"
    ],
    "endpoint": [
      "rustdesk.exe"
    ],
    "relay": "Self-hosted hbbr relay",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "21117",
        "detail": "Operator side opens an outbound connection. Default native-client relay connection after direct negotiation fails."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "21117",
        "detail": "Managed device opens a separate outbound connection. Default native-client relay connection after direct negotiation fails."
      }
    ],
    "trees": [
      {
        "label": "Installed Windows host",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "rustdesk.exe",
            "cmd": "\"C:\\Program Files\\RustDesk\\rustdesk.exe\" --service",
            "role": "Installed service supervises the session worker."
          },
          {
            "d": 2,
            "exe": "rustdesk.exe",
            "cmd": "\"C:\\Program Files\\RustDesk\\rustdesk.exe\" --server",
            "role": "Server-mode worker in the selected Windows session."
          }
        ]
      }
    ],
    "note": "hbbs handles signaling and registration. hbbr carries relayed traffic only when needed. Those server processes normally belong to infrastructure, not the controlled client.",
    "pivot": "Compare the configured rendezvous and relay server with the approved deployment. A self-hosted relay can be outside vendor-owned IP ranges.",
    "sources": [
      {
        "title": "RustDesk · Rendezvous and relay server roles",
        "url": "https://rustdesk.com/docs/en/self-host/"
      },
      {
        "title": "RustDesk source · Windows service and session worker",
        "url": "https://raw.githubusercontent.com/rustdesk/rustdesk/master/src/platform/windows.rs"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-29.example",
        "ip": "192.0.2.49"
      },
      "endpoint": {
        "name": "srv-rustdesk-29.example",
        "ip": "198.51.100.49"
      },
      "relay": {
        "name": "gw-rustdesk-29.example",
        "ip": "203.0.113.49"
      }
    },
    "clients": {
      "rustdesk.exe": "rustdesk.exe"
    }
  },
  {
    "name": "RealVNC Connect · direct",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "direct",
    "client": [
      "vncviewer.exe"
    ],
    "endpoint": [
      "vncserver.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "5900",
        "detail": "Viewer opens a connection to the RealVNC Server listener. TCP example."
      }
    ],
    "trees": [
      {
        "label": "Server in Service Mode",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "vncserver.exe",
            "cmd": "\"C:\\Program Files\\RealVNC\\VNC Server\\vncserver.exe\" -service",
            "role": "Service Mode shares the managed machine desktop."
          }
        ]
      }
    ],
    "note": "Direct connectivity depends on deployment and subscription. RealVNC cloud connectivity is a separate mode. Other VNC products use this port as well.",
    "pivot": "Check the publisher, image path, RealVNC Server connection log and source socket. Port 5900 by itself cannot distinguish the VNC implementation.",
    "sources": [
      {
        "title": "RealVNC · Server and Viewer on Windows",
        "url": "https://help.realvnc.com/hc/en-us/articles/360002253218-Starting-and-Stopping-RealVNC-Connect"
      },
      {
        "title": "RealVNC · Direct connections",
        "url": "https://help.realvnc.com/hc/en-us/articles/360002249797-All-About-Direct-Connections"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-30.example",
        "ip": "192.0.2.50"
      },
      "endpoint": {
        "name": "srv-realvnc-30.example",
        "ip": "198.51.100.50"
      },
      "relay": {
        "name": "gw-realvnc-30.example",
        "ip": "203.0.113.50"
      }
    },
    "clients": {
      "vncviewer.exe": "\"C:\\Program Files\\RealVNC\\VNC Viewer\\vncviewer.exe\" {target}"
    }
  },
  {
    "name": "TightVNC",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "direct",
    "client": [
      "tvnviewer.exe"
    ],
    "endpoint": [
      "tvnserver.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "5900",
        "detail": "Viewer connects to a configured RFB listener. 5900 is the default main port."
      }
    ],
    "trees": [
      {
        "label": "Installed server",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "tvnserver.exe",
            "cmd": "\"C:\\Program Files\\TightVNC\\tvnserver.exe\"",
            "role": "TightVNC Server can run as a service or a user application."
          }
        ]
      }
    ],
    "note": "tvnserver.exe identifies the Windows server. A viewer connection can reuse a running server without starting another process at session time.",
    "pivot": "Check the listening process and the source host of the accepted TCP connection. Compare its service registration and configured RFB port with the workstation baseline.",
    "sources": [
      {
        "title": "TightVNC · Windows server image and service mode",
        "url": "https://www.tightvnc.com/doc/win/TightVNC_2.7_for_Windows_Server_Command-Line_Options.pdf"
      },
      {
        "title": "TightVNC · Configurable RFB listener",
        "url": "https://www.tightvnc.com/doc/win/TightVNC_2.7_for_Windows_Installing_from_MSI_Packages.pdf#page=5"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-31.example",
        "ip": "192.0.2.51"
      },
      "endpoint": {
        "name": "srv-tightvnc-31.example",
        "ip": "198.51.100.51"
      },
      "relay": {
        "name": "gw-tightvnc-31.example",
        "ip": "203.0.113.51"
      }
    },
    "clients": {
      "tvnviewer.exe": "tvnviewer.exe"
    }
  },
  {
    "name": "UltraVNC",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "direct",
    "client": [
      "vncviewer.exe"
    ],
    "endpoint": [
      "winvnc.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "5900",
        "detail": "Classic direct RFB connection to the Windows server. Listener is configurable."
      }
    ],
    "trees": [
      {
        "label": "Installed server service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "winvnc.exe",
            "cmd": "\"C:\\Program Files\\uvnc bvba\\UltraVNC\\winvnc.exe\" -service",
            "role": "UltraVNC service component in an installed deployment."
          }
        ]
      },
      {
        "label": "Interactive desktop component · verify parent",
        "nodes": [
          {
            "d": 0,
            "exe": "winvnc.exe",
            "cmd": "\"winvnc.exe\"",
            "role": "A second copy can run in the user desktop session."
          }
        ]
      }
    ],
    "note": "Two winvnc.exe instances can be normal service and desktop components. Other applications can bundle UltraVNC.",
    "pivot": "Compare image path and Windows session ID for both instances. Check which PID owns the listener and which management product installed the files.",
    "sources": [
      {
        "title": "UltraVNC · Windows installer source",
        "url": "https://github.com/ultravnc/UltraVNC/blob/main/UltraVNC_installer_x64.iss"
      },
      {
        "title": "UltraVNC developer · Service and desktop processes",
        "url": "https://forum.uvnc.com/viewtopic.php?t=37567"
      },
      {
        "title": "UltraVNC source · Windows service and executable arguments",
        "url": "https://github.com/ultravnc/ultravnc/blob/main/winvnc/winvnc/UltraVNCService.cpp"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-32.example",
        "ip": "192.0.2.52"
      },
      "endpoint": {
        "name": "srv-ultravnc-32.example",
        "ip": "198.51.100.52"
      },
      "relay": {
        "name": "gw-ultravnc-32.example",
        "ip": "203.0.113.52"
      }
    },
    "clients": {
      "vncviewer.exe": "vncviewer.exe"
    }
  },
  {
    "name": "Radmin Server 3",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "direct",
    "client": [
      "radmin.exe"
    ],
    "endpoint": [
      "rserver3.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "4899",
        "detail": "Radmin Viewer connects to the configured Radmin Server listener."
      }
    ],
    "trees": [
      {
        "label": "Installed server",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "rserver3.exe",
            "cmd": "\"rserver3.exe\"",
            "role": "Radmin 3 server service. Older major versions use different filenames."
          }
        ]
      }
    ],
    "note": "Radmin Viewer and Radmin Server have different names. Radmin VPN is separate software and its presence does not establish a remote-control session.",
    "pivot": "Compare the peer address and connection mode in the server records with the permitted viewer machines. Validate service image metadata for the installed major version.",
    "sources": [
      {
        "title": "Famatech · Radmin Server and default port",
        "url": "https://helpdesk.radmin.com/kb/faq.php?id=331"
      },
      {
        "title": "Famatech · Radmin 3 user manual (mirror)",
        "url": "https://manualzz.com/doc/4182846/famatech-radmin-v3.0-remote-control-software-user-manual"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-33.example",
        "ip": "192.0.2.53"
      },
      "endpoint": {
        "name": "srv-radmin-33.example",
        "ip": "198.51.100.53"
      },
      "relay": {
        "name": "gw-radmin-33.example",
        "ip": "203.0.113.53"
      }
    },
    "clients": {
      "radmin.exe": "radmin.exe"
    }
  },
  {
    "name": "Remote Utilities Host",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "direct",
    "client": [
      "rutview.exe"
    ],
    "endpoint": [
      "rutserv.exe",
      "rfusclient.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "5650",
        "detail": "Direct example. Viewer opens a TCP connection to the Host."
      }
    ],
    "trees": [
      {
        "label": "Installed Host service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "rutserv.exe",
            "cmd": "\"C:\\Program Files (x86)\\Remote Utilities - Host\\rutserv.exe\"",
            "role": "Remote Utilities Host service component."
          }
        ]
      },
      {
        "label": "Companion host process · verify parent",
        "nodes": [
          {
            "d": 0,
            "exe": "rfusclient.exe",
            "cmd": "\"C:\\Program Files (x86)\\Remote Utilities - Host\\rfusclient.exe\"",
            "role": "Despite its name, this process is part of the remote Host installation."
          }
        ]
      }
    ],
    "note": "Internet-ID mode reverses the network pattern. Both parties contact the public server on outbound TCP 5655, with TCP 443 as a fallback.",
    "pivot": "Use the Host connection log and image signer to distinguish Remote Utilities from other remote-control products. Decide whether the observed peer is a viewer or an Internet-ID relay.",
    "sources": [
      {
        "title": "Remote Utilities · Windows host processes",
        "url": "https://www.remoteutilities.com/support/kb/rfusclient-exe-and-rutserv-exe-what-are-they/"
      },
      {
        "title": "Remote Utilities · Direct and Internet-ID ports",
        "url": "https://www.remoteutilities.com/support/docs/ports-used-by-remote-utilities/"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-34.example",
        "ip": "192.0.2.54"
      },
      "endpoint": {
        "name": "srv-remote-34.example",
        "ip": "198.51.100.54"
      },
      "relay": {
        "name": "gw-remote-34.example",
        "ip": "203.0.113.54"
      }
    },
    "clients": {
      "rutview.exe": "rutview.exe"
    }
  },
  {
    "name": "Dameware Mini Remote Control",
    "group": "Remote desktop",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "direct",
    "client": [
      "DWRCC.exe"
    ],
    "endpoint": [
      "DWRCS.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "6129",
        "detail": "Direct Mini Remote Control client-to-agent connection."
      }
    ],
    "trees": [
      {
        "label": "Installed client agent service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "DWRCS.exe",
            "cmd": "\"C:\\Windows\\dwrcs\\DWRCS.exe\"",
            "role": "Despite the vendor term “client agent”, this process resides on the controlled machine."
          }
        ]
      }
    ],
    "note": "DWRCC.exe is the operator console. DWRCS.exe is the target service. This example covers Mini Remote Control direct mode, distinct from Dameware Remote Everywhere.",
    "pivot": "Compare the service install time and image path with the source workstation of TCP 6129 traffic. Distinguish the support console from the endpoint agent in EDR.",
    "sources": [
      {
        "title": "SolarWinds · Windows client agent service",
        "url": "https://documentation.solarwinds.com/en/success_center/dameware/content/install-dameware-client-stand-alone.htm"
      },
      {
        "title": "SolarWinds · Mini Remote Control client and port",
        "url": "https://documentation.solarwinds.com/en/success_center/dameware/content/cli_functionality.htm"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-35.example",
        "ip": "192.0.2.55"
      },
      "endpoint": {
        "name": "srv-dameware-35.example",
        "ip": "198.51.100.55"
      },
      "relay": {
        "name": "gw-dameware-35.example",
        "ip": "203.0.113.55"
      }
    },
    "clients": {
      "DWRCC.exe": "DWRCC.exe"
    }
  },
  {
    "name": "MeshCentral",
    "group": "Endpoint management",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "meshagent.exe"
    ],
    "relay": "Organization’s MeshCentral server",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. HTTPS / WebSocket relay example."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. HTTPS / WebSocket relay example."
      }
    ],
    "trees": [
      {
        "label": "Installed Mesh Agent",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "meshagent.exe",
            "cmd": "\"C:\\Program Files\\Mesh Agent\\meshagent.exe\"",
            "role": "Persistent agent maintains a control channel to the configured server."
          }
        ]
      }
    ],
    "note": "The operator uses a web browser. A session can start on a WebSocket relay and upgrade to WebRTC. An agent heartbeat can occur with no support session.",
    "pivot": "Compare the server named in meshagent.msh and the corresponding server-side session events. Vendor-domain-only searches miss private MeshCentral deployments.",
    "sources": [
      {
        "title": "MeshCentral · Agent paths and service",
        "url": "https://docs.meshcentral.com/meshcentral/agents/"
      },
      {
        "title": "MeshAgent · Control channel and session design",
        "url": "https://github.com/Ylianst/MeshAgent/blob/master/docs/Architecture.md"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-36.example",
        "ip": "192.0.2.56"
      },
      "endpoint": {
        "name": "srv-meshcentral-36.example",
        "ip": "198.51.100.56"
      },
      "relay": {
        "name": "gw-meshcentral-36.example",
        "ip": "203.0.113.56"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe https://{relay}/"
    }
  },
  {
    "name": "N-able Take Control",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "TakeControlRDViewer.exe"
    ],
    "endpoint": [
      "BASupSrvc.exe",
      "BASupSrvcUpdater.exe",
      "BASupTSHelper.exe",
      "BASupSrvcCnfg.exe"
    ],
    "relay": "N-able Take Control infrastructure",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. Relayed HTTPS transport in this example."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. Relayed HTTPS transport in this example."
      }
    ],
    "trees": [
      {
        "label": "Installed services",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "BASupSrvc.exe",
            "cmd": "\"BASupSrvc.exe\"",
            "role": "Session service and persistent connection to the management infrastructure."
          },
          {
            "d": 1,
            "exe": "BASupSrvcUpdater.exe",
            "cmd": "\"BASupSrvcUpdater.exe\"",
            "role": "Separate service that watches or updates the main service."
          }
        ]
      },
      {
        "label": "During a session · verify parent",
        "nodes": [
          {
            "d": 0,
            "exe": "BASupTSHelper.exe",
            "cmd": "\"BASupTSHelper.exe\"",
            "role": "Elevated image-capture helper that can run during a session."
          }
        ]
      }
    ],
    "note": "BASupSrvcCnfg.exe supports in-session chat and can be loaded for each logged-in user. Multiple instances do not imply multiple technicians.",
    "pivot": "Look for the session helper near the technician connection time. The updater and ongoing service connections have different roles and can occur without screen control.",
    "sources": [
      {
        "title": "N-able · Take Control roles",
        "url": "https://documentation.n-able.com/N-central/userguide/Content/MSPA/MSPC_services.htm"
      },
      {
        "title": "N-able · Take Control communication",
        "url": "https://documentation.n-able.com/remote-management/userguide/Content/take-control/take-control-comms-agent-12-0.htm"
      },
      {
        "title": "N-able · Viewer executable and path",
        "url": "https://status.n-able.com/2020/12/17/solarwinds-take-control-digital-certificate-update/"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-37.example",
        "ip": "192.0.2.57"
      },
      "endpoint": {
        "name": "srv-nable-37.example",
        "ip": "198.51.100.57"
      },
      "relay": {
        "name": "gw-nable-37.example",
        "ip": "203.0.113.57"
      }
    },
    "clients": {
      "TakeControlRDViewer.exe": "\"C:\\Users\\analyst\\AppData\\Local\\Take Control Viewer\\TakeControlRDViewer.exe\""
    }
  },
  {
    "name": "Zoho Assist · unattended access",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "ZohoURSService.exe",
      "ZohoURS.exe",
      "ZohoTray.exe"
    ],
    "relay": "Zoho Assist gateway",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. HTTPS / secure WebSocket example."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. HTTPS / secure WebSocket example."
      }
    ],
    "trees": [
      {
        "label": "Unattended Support service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "ZohoURSService.exe",
            "cmd": "\"ZohoURSService.exe\"",
            "role": "Persistent Windows service used by the unattended deployment."
          }
        ]
      },
      {
        "label": "Endpoint notification component · verify parent",
        "nodes": [
          {
            "d": 0,
            "exe": "ZohoTray.exe",
            "cmd": "\"ZohoTray.exe\"",
            "role": "User-session tray component listed by the vendor."
          }
        ]
      }
    ],
    "note": "Attended customer plug-ins and unattended agents have different process sets. Browser cobrowsing is a separate feature and does not require these endpoint images.",
    "pivot": "Correlate the unattended enrollment and technician session with the regional Zoho tenant, signer, and gateway DNS. Port 443 alone cannot attribute access.",
    "sources": [
      {
        "title": "Zoho · Assist executables and ports",
        "url": "https://www.zoho.com/assist/help/troubleshooting/firewall-configuration.html"
      },
      {
        "title": "Zoho · Unattended service and gateway",
        "url": "https://www.zoho.com/assist/help/troubleshooting/offline-issue.html"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-38.example",
        "ip": "192.0.2.58"
      },
      "endpoint": {
        "name": "srv-zoho-38.example",
        "ip": "198.51.100.58"
      },
      "relay": {
        "name": "gw-zoho-38.example",
        "ip": "203.0.113.58"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "RemotePC",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "RPCViewerUI.exe"
    ],
    "endpoint": [
      "RemotePCService.exe",
      "RemotePCDesktop.exe",
      "RPCFTHost.exe"
    ],
    "relay": "RemotePC cloud",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. RemotePC cloud connection example."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. RemotePC cloud connection example."
      }
    ],
    "trees": [
      {
        "label": "Installed service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "RemotePCService.exe",
            "cmd": "\"RemotePCService.exe\"",
            "role": "Managed device background service."
          }
        ]
      },
      {
        "label": "Desktop-side component · parent not asserted",
        "nodes": [
          {
            "d": 0,
            "exe": "RemotePCDesktop.exe",
            "cmd": "\"RemotePCDesktop.exe\"",
            "role": "Endpoint desktop component from the Windows package."
          }
        ]
      }
    ],
    "note": "RPCFTHost.exe and RPCFTViewer.exe identify file-transfer roles in the package. Their presence on disk is insufficient to conclude that files moved.",
    "pivot": "Check the managed RemotePC device, account activity and connection interval. If investigating transfer, look for the host-side transfer process and file events.",
    "sources": [
      {
        "title": "RemotePC · Windows executables and network",
        "url": "https://login.remotepc.com/faq_firewall"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-39.example",
        "ip": "192.0.2.59"
      },
      "endpoint": {
        "name": "srv-remotepc-39.example",
        "ip": "198.51.100.59"
      },
      "relay": {
        "name": "gw-remotepc-39.example",
        "ip": "203.0.113.59"
      }
    },
    "clients": {
      "RPCViewerUI.exe": "RPCViewerUI.exe"
    }
  },
  {
    "name": "ISL Online AlwaysOn",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "ISLLight.exe"
    ],
    "endpoint": [
      "ISLAlwaysOnService.exe",
      "ISLAlwaysOn.exe",
      "ISLLightFast.exe",
      "ISLAlwaysOnTray.exe"
    ],
    "relay": "ISL Conference Proxy",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "7615",
        "detail": "Operator side opens an outbound connection. Self-hosted Conference Proxy main transport example."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "7615",
        "detail": "Managed device opens a separate outbound connection. Self-hosted Conference Proxy main transport example."
      }
    ],
    "trees": [
      {
        "label": "Watchdog service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "ISLAlwaysOnService.exe",
            "cmd": "\"ISLAlwaysOnService.exe\"",
            "role": "Monitors the persistent AlwaysOn component."
          }
        ]
      },
      {
        "label": "Documented session launch",
        "nodes": [
          {
            "d": 0,
            "exe": "ISLAlwaysOn.exe",
            "cmd": "\"ISLAlwaysOn.exe\"",
            "role": "AlwaysOn process in this session."
          },
          {
            "d": 1,
            "exe": "ISLLightFast.exe",
            "cmd": "\"ISLLightFast.exe\"",
            "role": "Launched on connection in the documented mode that skips downloading a client."
          }
        ]
      }
    ],
    "note": "The watchdog, per-session tray process and on-connection helper have different lifetimes. The proxy can also accept connections on 80 or 443.",
    "pivot": "Look for the transition from an idle AlwaysOn service to ISLLightFast.exe under ISLAlwaysOn.exe, then compare its timestamp with the proxy session record.",
    "sources": [
      {
        "title": "ISL Online · Watchdog, tray and session launch",
        "url": "https://islonline.pdq.com/hc/en-us/articles/57405361971355-Executables-Processes"
      },
      {
        "title": "ISL Online · Conference Proxy ports",
        "url": "https://help.islonline.com/166125"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-40.example",
        "ip": "192.0.2.60"
      },
      "endpoint": {
        "name": "srv-isl-40.example",
        "ip": "198.51.100.60"
      },
      "relay": {
        "name": "gw-isl-40.example",
        "ip": "203.0.113.60"
      }
    },
    "clients": {
      "ISLLight.exe": "ISLLight.exe"
    }
  },
  {
    "name": "SimpleHelp · Remote Access",
    "group": "Remote support",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "SimpleHelp Technician.exe"
    ],
    "endpoint": [
      "SimpleService.exe",
      "Remote Access Service.exe",
      "Remote Access.exe"
    ],
    "relay": "Organization’s SimpleHelp server",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. One configured server port. A private SimpleHelp server can listen on other ports."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. One configured server port. A private SimpleHelp server can listen on other ports."
      }
    ],
    "trees": [
      {
        "label": "Observed Windows wrapper branch",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "SimpleService.exe",
            "cmd": "\"SimpleService.exe\"",
            "role": "Windows service wrapper in the observed installation."
          },
          {
            "d": 2,
            "exe": "Remote Access Service.exe",
            "cmd": "\"C:\\ProgramData\\JWrapper-Remote Access\\JWAppsSharedConfig\\SimpleGatewayService\\Remote Access Service.exe\"",
            "role": "Registered access component started by the wrapper in this build."
          }
        ]
      }
    ],
    "note": "SimpleHelp can be deployed by an external support vendor. The JWrapper service bundle is distinct from the transient customer Remote Support application.",
    "pivot": "Check logs beneath ProgramData\\JWrapper-Remote Access and identify the configured server. A server belonging to a supplier needs a matching account and work order.",
    "sources": [
      {
        "title": "SimpleHelp · Remote Access installation and logs",
        "url": "https://guides.simple-help.com/kb---locating-the-remote-access-service-installation-folder"
      },
      {
        "title": "SimpleHelp · Server network topology",
        "url": "https://guides.simple-help.com/kb---network-ports-and-routing-requirements-for-the-simplehelp-server"
      },
      {
        "title": "Recorded Windows process metadata · SimpleService parent and child",
        "url": "https://any.run/report/0e63d6a927b0ba63babc835396b3fa4d6ae7334a635d5e6b18f59c992d6a5fe2/5aae35fa-b16c-40bd-bc69-a7254c9f9391"
      },
      {
        "title": "SimpleHelp Community · Windows technician process",
        "url": "https://community.simple-help.com/t/font-size-in-technician-console/1325"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-41.example",
        "ip": "192.0.2.61"
      },
      "endpoint": {
        "name": "srv-simplehelp-41.example",
        "ip": "198.51.100.61"
      },
      "relay": {
        "name": "gw-simplehelp-41.example",
        "ip": "203.0.113.61"
      }
    },
    "clients": {
      "SimpleHelp Technician.exe": "\"SimpleHelp Technician.exe\""
    }
  },
  {
    "name": "Kaseya VSA · Live Connect",
    "group": "Endpoint management",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "msedge.exe",
      "KaseyaLiveConnect.exe"
    ],
    "endpoint": [
      "AgentMon.exe",
      "KaseyaRemoteControlHost.exe"
    ],
    "relay": "Kaseya VSA server",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Administrator opens the VSA web console."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "5721",
        "detail": "Agent check-in to the VSA. This management connection can exist while idle."
      }
    ],
    "trees": [
      {
        "label": "Persistent agent",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "AgentMon.exe",
            "cmd": "\"AgentMon.exe\"",
            "role": "VSA agent service maintains its connection to the management server."
          }
        ]
      },
      {
        "label": "Remote-control host component · verify parent",
        "nodes": [
          {
            "d": 0,
            "exe": "KaseyaRemoteControlHost.exe",
            "cmd": "\"KaseyaRemoteControlHost.exe\"",
            "role": "Remote-control host executable listed for VSA Windows agents."
          }
        ]
      }
    ],
    "note": "Shown flows cover console access and agent signaling. The Live Connect transport can also use UDP 5721. Product generation and enabled features change the process set.",
    "pivot": "Check the VSA server GUID in the agent installation path and correlate VSA activity with the session helper. A routine AgentMon check-in is insufficient evidence of screen access.",
    "sources": [
      {
        "title": "Kaseya · Agent service check-in",
        "url": "https://helpdesk.kaseya.com/hc/en-gb/articles/229037128-Troubleshooting-Kaseya-Agent-check-in-problems"
      },
      {
        "title": "Kaseya · VSA and Live Connect ports",
        "url": "https://helpdesk.kaseya.com/hc/en-gb/articles/229026208-What-ports-does-Kaseya-use"
      },
      {
        "title": "Kaseya · Windows operator client components",
        "url": "https://helpdesk.kaseya.com/hc/en-gb/articles/360002344972-Live-Connect-Fails-to-Connect-and-Just-Spins"
      },
      {
        "title": "Kaseya · Host and agent process names",
        "url": "https://helpdesk.kaseya.com/hc/en-gb/articles/229014948-Anti-Virus-and-Firewall-Exclusions-and-Trusted-Apps"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-42.example",
        "ip": "192.0.2.62"
      },
      "endpoint": {
        "name": "srv-kaseya-42.example",
        "ip": "198.51.100.62"
      },
      "relay": {
        "name": "gw-kaseya-42.example",
        "ip": "203.0.113.62"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe https://{relay}/",
      "KaseyaLiveConnect.exe": "KaseyaLiveConnect.exe"
    }
  },
  {
    "name": "ManageEngine Endpoint Central · remote control",
    "group": "Endpoint management",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "dcagentservice.exe",
      "dcrdservice.exe"
    ],
    "relay": "Endpoint Central server",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "8443",
        "detail": "Operator side opens an outbound connection. Secure server-mediated remote-control connection for this on-premises example."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "8443",
        "detail": "Managed device opens a separate outbound connection. Secure server-mediated remote-control connection for this on-premises example."
      }
    ],
    "trees": [
      {
        "label": "Managed agent service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "dcagentservice.exe",
            "cmd": "\"dcagentservice.exe\"",
            "role": "Endpoint management service. Agent activity includes inventory and patching."
          }
        ]
      },
      {
        "label": "Remote desktop component · verify parent",
        "nodes": [
          {
            "d": 0,
            "exe": "dcrdservice.exe",
            "cmd": "\"dcrdservice.exe\"",
            "role": "Remote desktop service image listed in the Windows agent package."
          }
        ]
      }
    ],
    "note": "The HTML5 viewer is a browser. A direct mode uses UDP 8443 between viewer and agent. Agent directories vary between DesktopCentral_Agent and UEMS_Agent across releases.",
    "pivot": "Look for an Endpoint Central remote-control audit entry with a technician and target. Distinguish a desktop session from normal inventory or patch traffic.",
    "sources": [
      {
        "title": "ManageEngine · Remote control ports and viewer",
        "url": "https://www.manageengine.com/products/desktop-central/help/tools/remote_desktop_pre-requisites.html"
      },
      {
        "title": "ManageEngine · Windows agent and remote desktop executables",
        "url": "https://www.manageengine.com/desktop-management-msp/desktop_agent_symantec_endpoint.html"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-43.example",
        "ip": "192.0.2.63"
      },
      "endpoint": {
        "name": "srv-manageengine-43.example",
        "ip": "198.51.100.63"
      },
      "relay": {
        "name": "gw-manageengine-43.example",
        "ip": "203.0.113.63"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "Atera · Splashtop integration",
    "group": "Endpoint management",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "strwinclt.exe"
    ],
    "endpoint": [
      "AteraAgent.exe",
      "SRService.exe"
    ],
    "relay": "Splashtop relay",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. Splashtop screen transport only. Atera has its own management backend."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. Splashtop screen transport only. Atera has its own management backend."
      }
    ],
    "trees": [
      {
        "label": "Two independently managed Windows services",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "AteraAgent.exe",
            "cmd": "\"C:\\Program Files\\ATERA Networks\\AteraAgent\\Agent\\AteraAgent.exe\"",
            "role": "Atera management service provides RMM functions."
          },
          {
            "d": 1,
            "exe": "SRService.exe",
            "cmd": "\"SRService.exe\"",
            "role": "Installed Splashtop Streamer carries desktop-access functionality for this integration."
          }
        ]
      }
    ],
    "note": "Atera supplies management and launches the selected integration. Two services sharing services.exe as a parent does not mean AteraAgent.exe directly spawned the desktop session.",
    "pivot": "Compare Atera device and technician activity to the Splashtop connection window. AteraAgent traffic and Splashtop relay traffic answer different questions.",
    "sources": [
      {
        "title": "Atera · Core and remote integration flows",
        "url": "https://support.atera.com/hc/en-us/articles/360015461139-Firewall-settings-for-Atera-s-integrations"
      },
      {
        "title": "Atera · Splashtop remote access integration",
        "url": "https://support.atera.com/hc/en-us/articles/115001957308-Splashtop-remote-access"
      },
      {
        "title": "Atera · Agent service and installed path",
        "url": "https://support.atera.com/hc/en-us/articles/230088608-Agent-missing-from-the-Console"
      },
      {
        "title": "FortiGuard IR · Observed executable metadata",
        "url": "https://www.fortinet.com/content/dam/fortinet/assets/threat-reports/report-fortiguard-incident-response.pdf#page=34"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-44.example",
        "ip": "192.0.2.64"
      },
      "endpoint": {
        "name": "srv-atera-44.example",
        "ip": "198.51.100.64"
      },
      "relay": {
        "name": "gw-atera-44.example",
        "ip": "203.0.113.64"
      }
    },
    "clients": {
      "strwinclt.exe": "strwinclt.exe"
    }
  },
  {
    "name": "DWService · installed agent",
    "group": "Endpoint management",
    "platform": "Windows",
    "availability": "Third-party installation",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "dwagsvc.exe",
      "dwagent.exe"
    ],
    "relay": "DWService node",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator side opens an outbound connection. Browser and endpoint use the DWService infrastructure."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Managed device opens a separate outbound connection. Browser and endpoint use the DWService infrastructure."
      }
    ],
    "trees": [
      {
        "label": "Installed Windows service and runtime",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager starts an installed service. A service may have started at boot, long before this connection."
          },
          {
            "d": 1,
            "exe": "dwagsvc.exe",
            "cmd": "\"C:\\Program Files\\DWAgent\\native\\dwagsvc.exe\" run",
            "role": "Service wrapper in the observed installed build."
          },
          {
            "d": 2,
            "exe": "dwagent.exe",
            "cmd": "\"C:\\Program Files\\DWAgent\\runtime\\dwagent.exe\" -S -m agent -filelog",
            "role": "Bundled Python runtime running the agent module. This child carries the network traffic."
          }
        ]
      }
    ],
    "note": "The native service wrapper starts the bundled agent runtime. Use the installed paths, service registration and parent relationship to distinguish this mode from a temporary user launch.",
    "pivot": "Correlate agent identity and session activity with the organization’s DWService account. The node IPs change, so retain the DNS/proxy name alongside the endpoint process.",
    "sources": [
      {
        "title": "DWService · Agent network image and port",
        "url": "https://docs.dwservice.net/docs/site/basic-definitions/firewall/"
      },
      {
        "title": "DWService · Windows service, runtime and path",
        "url": "https://docs.dwservice.net/docs/site/troubleshootfaq/how-do-i-manually-remove-the-agent-on-a-windows/"
      },
      {
        "title": "Recorded Windows process metadata · DWAgent service and child",
        "url": "https://any.run/report/04313637d81f1ee9d55bbf82713c89ba78c8c593c5ed2289bf5b79a51c8d227e/1171068c-0df6-4976-86d2-d94ad2e852a9"
      }
    ],
    "section": "Remote support and RMM",
    "hosts": {
      "client": {
        "name": "tech-45.example",
        "ip": "192.0.2.65"
      },
      "endpoint": {
        "name": "srv-dwservice-45.example",
        "ip": "198.51.100.65"
      },
      "relay": {
        "name": "gw-dwservice-45.example",
        "ip": "203.0.113.65"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "OpenSSH interactive shell",
    "group": "Remote shell",
    "platform": "Linux / Unix",
    "availability": "Common OS package; install and enablement vary.",
    "mode": "direct",
    "client": [
      "ssh",
      "ssh.exe"
    ],
    "endpoint": [
      "sshd",
      "sshd-session",
      "sshd-auth",
      "bash"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "Encrypted SSH transport to the configured listener."
      }
    ],
    "trees": [
      {
        "label": "Connection setup · upstream 10.x",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "/usr/sbin/sshd -D",
            "role": "Listening SSH service. Its start time can predate the connection."
          },
          {
            "d": 1,
            "exe": "sshd-session",
            "cmd": "sshd-session: learner [priv]",
            "role": "Per-connection monitor in an OpenSSH 9.8+ layout. The displayed process title can change."
          },
          {
            "d": 2,
            "exe": "sshd-auth",
            "cmd": "sshd-auth: learner [net]",
            "role": "Transient authentication helper. It can exit before the shell starts."
          }
        ]
      },
      {
        "label": "Authenticated user branch · example",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd-session",
            "cmd": "sshd-session: learner@pts/2",
            "role": "User session worker. Privilege-separation processes can add another generation."
          },
          {
            "d": 1,
            "exe": "bash",
            "cmd": "-bash",
            "role": "Interactive login shell for this example account."
          }
        ]
      }
    ],
    "note": "Upstream 9.8 split the listener and session executable. Version 10.0 split out authentication. Earlier packages commonly show several generations named sshd.",
    "pivot": "Join the accepted-login record to the source address, user, terminal and child shell. Seeing only the listener establishes availability.",
    "sources": [
      {
        "title": "OpenSSH server manual",
        "url": "https://man.openbsd.org/sshd"
      },
      {
        "title": "OpenSSH 9.8 · listener and session split",
        "url": "https://www.openssh.org/txt/release-9.8"
      },
      {
        "title": "OpenSSH 10.0 · authentication helper",
        "url": "https://www.openssh.org/txt/release-10.0"
      },
      {
        "title": "OpenSSH · example pre- and post-authentication process trees",
        "url": "https://raw.githubusercontent.com/openssh/openssh-portable/master/README.privsep"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-46.example",
        "ip": "192.0.2.66"
      },
      "endpoint": {
        "name": "node-openssh-46.example",
        "ip": "198.51.100.66"
      },
      "relay": {
        "name": "gw-openssh-46.example",
        "ip": "203.0.113.66"
      }
    },
    "clients": {
      "ssh": "ssh {target}",
      "ssh.exe": "ssh.exe {target}"
    }
  },
  {
    "name": "PuTTY and Plink over SSH",
    "group": "Remote shell",
    "platform": "Linux / Unix",
    "availability": "Third-party Windows client suite; target runs an SSH service.",
    "mode": "direct",
    "client": [
      "putty.exe",
      "plink.exe"
    ],
    "endpoint": [
      "sshd",
      "bash"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "Windows client to a Unix SSH service. PuTTY can also use other protocols."
      }
    ],
    "trees": [
      {
        "label": "Older OpenSSH build · user-session subtree",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "sshd: learner@pts/4",
            "role": "Authenticated SSH worker; this example uses a pre-9.8 image."
          },
          {
            "d": 1,
            "exe": "bash",
            "cmd": "-bash",
            "role": "Example interactive shell. A noninteractive Plink session can have different descendants."
          }
        ]
      }
    ],
    "note": "PuTTY supplies a GUI terminal; Plink supplies a command-line interface. Both can look like ordinary SSH on the target. Pageant is a local key agent.",
    "pivot": "To distinguish PuTTY from Plink, use source-device process and network events. A target sshd child generally cannot identify the Windows client binary.",
    "sources": [
      {
        "title": "PuTTY project · clients and roles",
        "url": "https://www.chiark.greenend.org.uk/~sgtatham/putty/latest.html"
      },
      {
        "title": "OpenSSH server manual",
        "url": "https://man.openbsd.org/sshd"
      },
      {
        "title": "OpenSSH 9.8 · listener and session split",
        "url": "https://www.openssh.org/txt/release-9.8"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-47.example",
        "ip": "192.0.2.67"
      },
      "endpoint": {
        "name": "node-putty-47.example",
        "ip": "198.51.100.67"
      },
      "relay": {
        "name": "gw-putty-47.example",
        "ip": "203.0.113.67"
      }
    },
    "clients": {
      "putty.exe": "putty.exe {target}",
      "plink.exe": "plink.exe {target}"
    }
  },
  {
    "name": "Windows OpenSSH Server",
    "group": "Remote shell",
    "platform": "Windows",
    "availability": "Windows optional capability on supported builds; installed by default on Windows Server 2025.",
    "mode": "direct",
    "client": [
      "ssh.exe",
      "ssh",
      "putty.exe"
    ],
    "endpoint": [
      "sshd.exe",
      "cmd.exe",
      "ssh-shellhost.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "Inbound to the server's OpenSSH listener; default firewall rule uses TCP 22."
      }
    ],
    "trees": [
      {
        "label": "Installed Windows service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager."
          },
          {
            "d": 1,
            "exe": "sshd.exe",
            "cmd": "\"C:\\Windows\\System32\\OpenSSH\\sshd.exe\"",
            "role": "OpenSSH SSH Server service in the in-box installation."
          }
        ]
      },
      {
        "label": "Interactive branch · shell image",
        "nodes": [
          {
            "d": 0,
            "exe": "cmd.exe",
            "cmd": "C:\\Windows\\System32\\cmd.exe",
            "role": "Default interactive shell. The immediate parent and console helper differ by Windows and OpenSSH build."
          }
        ]
      }
    ],
    "note": "The configured DefaultShell can be PowerShell or another shell. Older PTY implementations may use ssh-shellhost.exe. Current Windows builds can use ConPTY.",
    "pivot": "Check the OpenSSH/Operational log, sshd service image and shell configuration. Align the shell process start with the accepted SSH user and client address.",
    "sources": [
      {
        "title": "Microsoft · OpenSSH configuration and Windows shell",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh-server-configuration"
      },
      {
        "title": "Microsoft · OpenSSH installation and default listener",
        "url": "https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_install_firstuse"
      },
      {
        "title": "Win32-OpenSSH · Windows terminal implementation differences",
        "url": "https://github.com/PowerShell/Win32-OpenSSH/wiki/TTY-PTY-support-in-Windows-OpenSSH"
      },
      {
        "title": "Microsoft · OpenSSH capability availability by Windows version",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/cant-install-openssh-features"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-48.example",
        "ip": "192.0.2.68"
      },
      "endpoint": {
        "name": "srv-windows-48.example",
        "ip": "198.51.100.68"
      },
      "relay": {
        "name": "gw-windows-48.example",
        "ip": "203.0.113.68"
      }
    },
    "clients": {
      "ssh.exe": "ssh.exe {target}",
      "ssh": "ssh {target}",
      "putty.exe": "putty.exe {target}"
    }
  },
  {
    "name": "PowerShell remoting over SSH",
    "group": "Remote shell",
    "platform": "Linux",
    "availability": "PowerShell plus a configured OpenSSH subsystem; optional.",
    "mode": "direct",
    "client": [
      "pwsh",
      "pwsh.exe",
      "ssh",
      "ssh.exe"
    ],
    "endpoint": [
      "sshd",
      "sshd-session",
      "pwsh"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "SSH carries PowerShell remoting traffic; WSMan is not used for this path."
      }
    ],
    "trees": [
      {
        "label": "SSH listener and per-connection process",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "/usr/sbin/sshd -D",
            "role": "Listening SSH service. Its start time can predate the connection."
          },
          {
            "d": 1,
            "exe": "sshd-session",
            "cmd": "sshd-session: learner [priv]",
            "role": "Per-connection monitor in an OpenSSH 9.8+ layout. The displayed process title can change."
          }
        ]
      },
      {
        "label": "Configured subsystem · target image",
        "nodes": [
          {
            "d": 0,
            "exe": "pwsh",
            "cmd": "/usr/bin/pwsh -sshs -NoLogo",
            "role": "SSH subsystem host for PowerShell remoting. Shell wrappers and immediate parents can vary."
          }
        ]
      }
    ],
    "note": "The transport determines the host process. The destination here is Linux and the SSH subsystem starts pwsh. A wsmprovhost.exe process is not expected.",
    "pivot": "Match the SSH acceptance, configured powershell subsystem, and pwsh process arguments. Review PowerShell logs where collected.",
    "sources": [
      {
        "title": "Microsoft · PowerShell SSH subsystem",
        "url": "https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/ssh-remoting-in-powershell"
      },
      {
        "title": "OpenSSH 9.8 · listener and session split",
        "url": "https://www.openssh.org/txt/release-9.8"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-49.example",
        "ip": "192.0.2.69"
      },
      "endpoint": {
        "name": "node-powershell-49.example",
        "ip": "198.51.100.69"
      },
      "relay": {
        "name": "gw-powershell-49.example",
        "ip": "203.0.113.69"
      }
    },
    "clients": {
      "pwsh": "pwsh -NoLogo",
      "pwsh.exe": "pwsh.exe -NoLogo",
      "ssh": "ssh … {target} … powershell",
      "ssh.exe": "ssh.exe … {target} … powershell"
    }
  },
  {
    "name": "SFTP clients and WinSCP",
    "group": "File access",
    "platform": "Linux / Unix",
    "availability": "OpenSSH subsystem plus built-in or separately installed clients.",
    "mode": "direct",
    "client": [
      "sftp",
      "sftp.exe",
      "WinSCP.exe",
      "WinSCP.com",
      "psftp.exe"
    ],
    "endpoint": [
      "sshd",
      "sshd-session",
      "sftp-server"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "SFTP runs inside SSH; no FTP data port is opened."
      }
    ],
    "trees": [
      {
        "label": "External-subsystem example",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd-session",
            "cmd": "sshd-session: learner@notty",
            "role": "Authenticated session handling a subsystem request; a PTY is unnecessary."
          },
          {
            "d": 1,
            "exe": "sftp-server",
            "cmd": "/usr/lib/openssh/sftp-server",
            "role": "External SFTP subsystem, shown with a common Linux path. A wrapper can change its immediate parent."
          }
        ]
      }
    ],
    "note": "An internal-sftp configuration handles transfers inside an SSH process and produces no sftp-server executable. WinSCP also supports other protocols.",
    "pivot": "Check the server's Subsystem setting before treating a missing child as anomalous. Use file audit or configured SFTP transaction logs to establish which files were accessed.",
    "sources": [
      {
        "title": "OpenSSH SFTP server manual",
        "url": "https://man.openbsd.org/sftp-server"
      },
      {
        "title": "OpenSSH server configuration and subsystems",
        "url": "https://man.openbsd.org/sshd_config"
      },
      {
        "title": "WinSCP · supported protocols",
        "url": "https://winscp.net/eng/docs/protocols"
      },
      {
        "title": "PuTTY project · clients and roles",
        "url": "https://www.chiark.greenend.org.uk/~sgtatham/putty/latest.html"
      },
      {
        "title": "OpenSSH 9.8 · listener and session split",
        "url": "https://www.openssh.org/txt/release-9.8"
      },
      {
        "title": "WinSCP · GUI and console executable roles",
        "url": "https://winscp.net/eng/docs/executables"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-50.example",
        "ip": "192.0.2.70"
      },
      "endpoint": {
        "name": "node-sftp-50.example",
        "ip": "198.51.100.70"
      },
      "relay": {
        "name": "gw-sftp-50.example",
        "ip": "203.0.113.70"
      }
    },
    "clients": {
      "sftp": "sftp {target}",
      "sftp.exe": "sftp.exe {target}",
      "WinSCP.exe": "WinSCP.exe",
      "WinSCP.com": "WinSCP.com",
      "psftp.exe": "psftp.exe {target}"
    }
  },
  {
    "name": "OpenSSH scp file copy",
    "group": "File access",
    "platform": "Linux / Unix",
    "availability": "OpenSSH client utility and an SSH/SFTP server.",
    "mode": "direct",
    "client": [
      "scp",
      "scp.exe"
    ],
    "endpoint": [
      "sshd",
      "sshd-session",
      "sftp-server"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "Modern OpenSSH scp normally uses SFTP over SSH."
      }
    ],
    "trees": [
      {
        "label": "Internal SFTP deployment · connection setup",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "/usr/sbin/sshd -D",
            "role": "Listening SSH service. Its start time can predate the connection."
          },
          {
            "d": 1,
            "exe": "sshd-session",
            "cmd": "sshd-session: learner [priv]",
            "role": "Per-connection monitor in an OpenSSH 9.8+ layout. The displayed process title can change."
          }
        ]
      }
    ],
    "note": "Since OpenSSH 9.0, scp defaults to SFTP. In this internal-sftp example there is no scp or sftp-server image on the target. Legacy SCP mode can start a remote scp process.",
    "pivot": "Use the source process and target file events to distinguish scp from another SFTP client. The port and server-side image alone cannot make that distinction.",
    "sources": [
      {
        "title": "OpenSSH scp manual",
        "url": "https://man.openbsd.org/scp"
      },
      {
        "title": "OpenSSH 9.0 · SCP transport change",
        "url": "https://www.openssh.org/txt/release-9.0"
      },
      {
        "title": "OpenSSH server configuration and subsystems",
        "url": "https://man.openbsd.org/sshd_config"
      },
      {
        "title": "OpenSSH 9.8 · listener and session split",
        "url": "https://www.openssh.org/txt/release-9.8"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-51.example",
        "ip": "192.0.2.71"
      },
      "endpoint": {
        "name": "node-openssh-51.example",
        "ip": "198.51.100.71"
      },
      "relay": {
        "name": "gw-openssh-51.example",
        "ip": "203.0.113.71"
      }
    },
    "clients": {
      "scp": "scp … {target}:…",
      "scp.exe": "scp.exe … {target}:…"
    }
  },
  {
    "name": "rsync over SSH",
    "group": "File access",
    "platform": "Linux / Unix",
    "availability": "Optional rsync utility on both hosts plus SSH.",
    "mode": "direct",
    "client": [
      "rsync",
      "ssh"
    ],
    "endpoint": [
      "sshd",
      "rsync"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "rsync selected SSH as its transport."
      }
    ],
    "trees": [
      {
        "label": "Transport side",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "/usr/sbin/sshd -D",
            "role": "Listening SSH service. Its start time can predate the connection."
          }
        ]
      },
      {
        "label": "Remote transfer worker",
        "nodes": [
          {
            "d": 0,
            "exe": "rsync",
            "cmd": "rsync --server [transfer arguments]",
            "role": "Server-side rsync invoked for the transfer; bracketed text represents omitted file details. Shell wrappers can intervene."
          }
        ]
      }
    ],
    "note": "The remote rsync is a per-transfer process. A permanently listening rsync daemon and TCP 873 are unnecessary for this mode.",
    "pivot": "Compare the account and paths touched with the backup or deployment job. Look for a short-lived rsync worker close to the SSH authentication time.",
    "sources": [
      {
        "title": "rsync · transports and default daemon port",
        "url": "https://www.samba.org/ftp/rsync/generated-files/rsync.1.html"
      },
      {
        "title": "OpenSSH server manual",
        "url": "https://man.openbsd.org/sshd"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-52.example",
        "ip": "192.0.2.72"
      },
      "endpoint": {
        "name": "node-rsync-52.example",
        "ip": "198.51.100.72"
      },
      "relay": {
        "name": "gw-rsync-52.example",
        "ip": "203.0.113.72"
      }
    },
    "clients": {
      "rsync": "rsync … {target}:…",
      "ssh": "ssh {target} rsync …"
    }
  },
  {
    "name": "rsync daemon",
    "group": "File access",
    "platform": "Linux / Unix",
    "availability": "Optional service, enabled separately from SSH.",
    "mode": "direct",
    "client": [
      "rsync"
    ],
    "endpoint": [
      "rsync"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "873",
        "detail": "Direct rsync daemon protocol. This port is independent of SSH."
      }
    ],
    "trees": [
      {
        "label": "Example supervised standalone daemon",
        "nodes": [
          {
            "d": 0,
            "exe": "systemd",
            "cmd": "/usr/lib/systemd/systemd",
            "role": "System service manager."
          },
          {
            "d": 1,
            "exe": "rsync",
            "cmd": "/usr/bin/rsync --daemon --no-detach",
            "role": "Long-lived listener serving configured modules. Socket activation may produce a different root."
          }
        ]
      }
    ],
    "note": "This profile is the native daemon transport. Some environments protect it with a separate transport, which changes what is visible on the wire.",
    "pivot": "Correlate the connecting host, daemon module, transferred paths and rsync logs. Check the module's read/write permissions and scheduled jobs.",
    "sources": [
      {
        "title": "rsync · transports and default daemon port",
        "url": "https://www.samba.org/ftp/rsync/generated-files/rsync.1.html"
      },
      {
        "title": "rsyncd.conf manual · daemon startup modes",
        "url": "https://manpages.debian.org/trixie/rsync/rsyncd.conf.5.en.html"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-53.example",
        "ip": "192.0.2.73"
      },
      "endpoint": {
        "name": "node-rsync-53.example",
        "ip": "198.51.100.73"
      },
      "relay": {
        "name": "gw-rsync-53.example",
        "ip": "203.0.113.73"
      }
    },
    "clients": {
      "rsync": "rsync --list-only rsync://{target}/training/"
    }
  },
  {
    "name": "Mosh mobile terminal",
    "group": "Remote shell",
    "platform": "Linux / Unix",
    "availability": "Optional client and server binaries. SSH is used during setup.",
    "mode": "direct",
    "client": [
      "mosh",
      "mosh-client",
      "ssh"
    ],
    "endpoint": [
      "sshd",
      "mosh-server",
      "bash"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "Short SSH authentication and server startup."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "UDP",
        "port": "60012",
        "detail": "Illustrative selected port in the default 60000–61000 range; ongoing roaming session."
      }
    ],
    "trees": [
      {
        "label": "Setup only",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "/usr/sbin/sshd -D",
            "role": "Listening SSH service. Its start time can predate the connection."
          }
        ]
      },
      {
        "label": "Continuing terminal after setup",
        "nodes": [
          {
            "d": 0,
            "exe": "mosh-server",
            "cmd": "mosh-server [session arguments]",
            "role": "Detached per-user server. Brackets denote abbreviated arguments."
          },
          {
            "d": 1,
            "exe": "bash",
            "cmd": "-bash",
            "role": "Illustrative account login shell under the Mosh session."
          }
        ]
      }
    ],
    "note": "The SSH flow can end while the terminal remains active over UDP. Client addresses can change during a legitimate roaming session.",
    "pivot": "Align the first UDP exchange with the earlier SSH login, listening mosh-server PID and account. A change of client address alone need not mean a new login.",
    "sources": [
      {
        "title": "Mosh · SSH setup, UDP transport and roaming",
        "url": "https://mosh.org/"
      },
      {
        "title": "Mosh server manual · default shell and port selection",
        "url": "https://manpages.debian.org/testing/mosh/mosh-server.1.en.html"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-54.example",
        "ip": "192.0.2.74"
      },
      "endpoint": {
        "name": "node-mosh-54.example",
        "ip": "198.51.100.74"
      },
      "relay": {
        "name": "gw-mosh-54.example",
        "ip": "203.0.113.74"
      }
    },
    "clients": {
      "mosh": "mosh {target}",
      "mosh-client": "mosh-client … 60012",
      "ssh": "ssh … {target} … mosh-server …"
    }
  },
  {
    "name": "xrdp with an Xorg desktop",
    "group": "Remote desktop",
    "platform": "Linux",
    "availability": "Third-party RDP server with an Xorg backend.",
    "mode": "direct",
    "client": [
      "mstsc.exe",
      "xfreerdp",
      "remmina"
    ],
    "endpoint": [
      "xrdp",
      "xrdp-sesman",
      "xrdp-sesexec",
      "Xorg"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "3389",
        "detail": "Direct RDP to the xrdp front end."
      }
    ],
    "trees": [
      {
        "label": "RDP listener · service",
        "nodes": [
          {
            "d": 0,
            "exe": "systemd",
            "cmd": "/usr/lib/systemd/systemd",
            "role": "System service manager."
          },
          {
            "d": 1,
            "exe": "xrdp",
            "cmd": "/usr/sbin/xrdp --nodaemon",
            "role": "Network-facing RDP server in a foreground systemd unit."
          }
        ]
      },
      {
        "label": "Session-manager branch · 0.10.x example",
        "nodes": [
          {
            "d": 0,
            "exe": "xrdp-sesman",
            "cmd": "/usr/sbin/xrdp-sesman --nodaemon",
            "role": "Separate service managing sessions."
          },
          {
            "d": 1,
            "exe": "xrdp-sesexec",
            "cmd": "xrdp-sesexec",
            "role": "Authenticates and manages this session; introduced after the 0.9.x architecture."
          }
        ]
      },
      {
        "label": "New Xorg-backed desktop",
        "nodes": [
          {
            "d": 0,
            "exe": "Xorg",
            "cmd": "/usr/lib/xorg/Xorg :10",
            "role": "Example virtual display server. Its actual arguments include distro-specific options."
          }
        ]
      }
    ],
    "note": "xrdp and xrdp-sesman have different jobs. A reconnect can reuse an existing session and X server. An Xvnc backend produces a different display process.",
    "pivot": "Join xrdp and xrdp-sesman logs by user, time and display number. Distinguish creation of a new desktop from reconnecting to an existing one.",
    "sources": [
      {
        "title": "xrdp · capabilities and port",
        "url": "https://github.com/neutrinolabs/xrdp/blob/devel/README.md"
      },
      {
        "title": "xrdp · session management after 0.9.x",
        "url": "https://github.com/neutrinolabs/xrdp/wiki/SessionManagementArchitecture"
      },
      {
        "title": "xrdp · session and display-server configuration",
        "url": "https://github.com/neutrinolabs/xrdp/blob/devel/sesman/sesman.ini.in"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-55.example",
        "ip": "192.0.2.75"
      },
      "endpoint": {
        "name": "node-xrdp-55.example",
        "ip": "198.51.100.75"
      },
      "relay": {
        "name": "gw-xrdp-55.example",
        "ip": "203.0.113.75"
      }
    },
    "clients": {
      "mstsc.exe": "mstsc.exe /v:{target}",
      "xfreerdp": "xfreerdp /v:{target}",
      "remmina": "remmina -c \"rdp://{target}\""
    }
  },
  {
    "name": "GNOME Remote Desktop",
    "group": "Remote desktop",
    "platform": "Linux",
    "availability": "GNOME component; Remote Login or Desktop Sharing must be enabled.",
    "mode": "direct",
    "client": [
      "mstsc.exe",
      "remmina",
      "xfreerdp"
    ],
    "endpoint": [
      "gnome-remote-desktop-daemon"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "3389",
        "detail": "RDP to GNOME Remote Login. If both modes are enabled, desktop sharing may use 3390 instead."
      }
    ],
    "trees": [
      {
        "label": "System service · remote login",
        "nodes": [
          {
            "d": 0,
            "exe": "systemd",
            "cmd": "/usr/lib/systemd/systemd",
            "role": "System service manager."
          },
          {
            "d": 1,
            "exe": "gnome-remote-desktop-daemon",
            "cmd": "/usr/libexec/gnome-remote-desktop-daemon --system",
            "role": "System-mode component handling remote login. Per-user and handover processes may also appear."
          }
        ]
      }
    ],
    "note": "Remote Login and sharing the currently logged-in desktop are different modes. Both can present RDP on a Linux device.",
    "pivot": "Use the system or per-user journal, daemon arguments and configured GNOME mode to determine whether the session was a new login or sharing an existing desk.",
    "sources": [
      {
        "title": "GNOME · remote login and sharing ports",
        "url": "https://help.gnome.org/gnome-help/remote-login.html"
      },
      {
        "title": "GNOME · supported modes and services",
        "url": "https://github.com/GNOME/gnome-remote-desktop/blob/main/docs/configuration.md"
      },
      {
        "title": "GNOME Discourse · recorded system and user service commands",
        "url": "https://discourse.gnome.org/t/with-ssh-only-access-how-do-you-configure-headless-gnome-remote-desktop/24998"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-56.example",
        "ip": "192.0.2.76"
      },
      "endpoint": {
        "name": "node-gnome-56.example",
        "ip": "198.51.100.76"
      },
      "relay": {
        "name": "gw-gnome-56.example",
        "ip": "203.0.113.76"
      }
    },
    "clients": {
      "mstsc.exe": "mstsc.exe /v:{target}",
      "remmina": "remmina -c \"rdp://{target}\"",
      "xfreerdp": "xfreerdp /v:{target}"
    }
  },
  {
    "name": "TigerVNC virtual desktop",
    "group": "Remote desktop",
    "platform": "Linux / Unix",
    "availability": "Third-party VNC server package.",
    "mode": "direct",
    "client": [
      "vncviewer",
      "vncviewer.exe"
    ],
    "endpoint": [
      "Xvnc",
      "vncsession"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "5901",
        "detail": "RFB for virtual display :1. Default is TCP 5900 plus the display number."
      }
    ],
    "trees": [
      {
        "label": "Session launcher",
        "nodes": [
          {
            "d": 0,
            "exe": "vncsession",
            "cmd": "vncsession learner :1",
            "role": "Example service-managed user session; a wrapper can launch the X server."
          }
        ]
      },
      {
        "label": "Display server and network endpoint",
        "nodes": [
          {
            "d": 0,
            "exe": "Xvnc",
            "cmd": "Xvnc :1",
            "role": "Creates a virtual X display and speaks VNC to the viewer."
          }
        ]
      }
    ],
    "note": "A virtual display can outlive its viewer. Different packaging may use a prefixed executable name. The visible desktop can be distinct from the physical console.",
    "pivot": "Match the listening port to the display, then look up the owning user and the viewer connection time. A new viewer may attach to a long-running Xvnc.",
    "sources": [
      {
        "title": "TigerVNC · virtual X server and display numbers",
        "url": "https://tigervnc.org/doc/Xvnc.html"
      },
      {
        "title": "TigerVNC · session startup",
        "url": "https://tigervnc.org/doc/vncsession.html"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-57.example",
        "ip": "192.0.2.77"
      },
      "endpoint": {
        "name": "node-tigervnc-57.example",
        "ip": "198.51.100.77"
      },
      "relay": {
        "name": "gw-tigervnc-57.example",
        "ip": "203.0.113.77"
      }
    },
    "clients": {
      "vncviewer": "vncviewer {target}:1",
      "vncviewer.exe": "vncviewer.exe {target}:1"
    }
  },
  {
    "name": "TigerVNC shared physical display",
    "group": "Remote desktop",
    "platform": "Linux / Unix",
    "availability": "Optional x0vncserver component on an X11 desktop.",
    "mode": "direct",
    "client": [
      "vncviewer",
      "vncviewer.exe"
    ],
    "endpoint": [
      "x0vncserver"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "5900",
        "detail": "Default direct-start RFB listener for an existing display."
      }
    ],
    "trees": [
      {
        "label": "Example per-user launch",
        "nodes": [
          {
            "d": 0,
            "exe": "bash",
            "cmd": "/bin/bash",
            "role": "Illustrative launching shell. An autostart service or socket unit can be the parent instead."
          },
          {
            "d": 1,
            "exe": "x0vncserver",
            "cmd": "x0vncserver -display :0",
            "role": "Shares existing X display :0 without creating a separate X server."
          }
        ]
      }
    ],
    "note": "This TigerVNC component shares a display that is already running. A new Xvnc process is not a prerequisite for the connection.",
    "pivot": "Identify which display and local user were active during the VNC session. Compare the program's arguments with the existing graphical session.",
    "sources": [
      {
        "title": "TigerVNC · existing X display sharing",
        "url": "https://tigervnc.org/doc/x0vncserver.html"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-58.example",
        "ip": "192.0.2.78"
      },
      "endpoint": {
        "name": "node-tigervnc-58.example",
        "ip": "198.51.100.78"
      },
      "relay": {
        "name": "gw-tigervnc-58.example",
        "ip": "203.0.113.78"
      }
    },
    "clients": {
      "vncviewer": "vncviewer {target}:0",
      "vncviewer.exe": "vncviewer.exe {target}:0"
    }
  },
  {
    "name": "macOS Screen Sharing",
    "group": "Remote desktop",
    "platform": "macOS",
    "availability": "Built-in Screen Sharing service, enabled in Sharing settings.",
    "mode": "direct",
    "client": [
      "Screen Sharing"
    ],
    "endpoint": [
      "screensharingd",
      "ScreensharingAgent"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "5900",
        "detail": "Direct standard-mode Screen Sharing/VNC. Other Apple connection modes can differ."
      }
    ],
    "trees": [
      {
        "label": "Listener",
        "nodes": [
          {
            "d": 0,
            "exe": "launchd",
            "cmd": "/sbin/launchd",
            "role": "macOS service manager."
          },
          {
            "d": 1,
            "exe": "screensharingd",
            "cmd": "screensharingd",
            "role": "Listens for screen-sharing requests. Its availability does not identify the viewer."
          }
        ]
      },
      {
        "label": "User-session component",
        "nodes": [
          {
            "d": 0,
            "exe": "ScreensharingAgent",
            "cmd": "ScreensharingAgent",
            "role": "Communicates with screensharingd to give access to an existing session; shown separately from the listener."
          }
        ]
      }
    ],
    "note": "The service can share an existing desktop without starting a shell. Screen Sharing and Apple Remote Desktop can both involve TCP 5900.",
    "pivot": "Review the Sharing configuration and the macOS unified log around the incoming flow. Compare the viewer identity, account and session-association evidence.",
    "sources": [
      {
        "title": "Apple · direct Screen Sharing connections",
        "url": "https://support.apple.com/guide/mac-help/change-screen-sharing-connection-settings-mac-mchl67d5398b/mac"
      },
      {
        "title": "macOS manual · screensharingd (mirror)",
        "url": "https://manp.gs/mac/8/screensharingd"
      },
      {
        "title": "macOS manual · ScreensharingAgent (mirror)",
        "url": "https://manp.gs/mac/8/ScreensharingAgent"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-59.example",
        "ip": "192.0.2.79"
      },
      "endpoint": {
        "name": "mac-macos-59.example",
        "ip": "198.51.100.79"
      },
      "relay": {
        "name": "gw-macos-59.example",
        "ip": "203.0.113.79"
      }
    },
    "clients": {
      "Screen Sharing": "\"/System/Library/CoreServices/Applications/Screen Sharing.app/Contents/MacOS/Screen Sharing\""
    }
  },
  {
    "name": "Apple Remote Desktop management",
    "group": "Remote administration",
    "platform": "macOS",
    "availability": "Remote Management is built into macOS; the administrator app is separate.",
    "mode": "direct",
    "client": [
      "Remote Desktop"
    ],
    "endpoint": [
      "ARDAgent",
      "screensharingd"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "3283",
        "detail": "ARD reporting channel in this example."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "5900",
        "detail": "Separate observe/control function if requested."
      }
    ],
    "trees": [
      {
        "label": "Management service",
        "nodes": [
          {
            "d": 0,
            "exe": "ARDAgent",
            "cmd": "/System/Library/CoreServices/RemoteManagement/ARDAgent.app/Contents/MacOS/ARDAgent",
            "role": "Remote Management agent. Parent and user context can depend on the job and macOS version."
          }
        ]
      },
      {
        "label": "Screen observation component, when used",
        "nodes": [
          {
            "d": 0,
            "exe": "screensharingd",
            "cmd": "screensharingd",
            "role": "Handles VNC screen connections. No process-parent edge to ARDAgent is presumed."
          }
        ]
      }
    ],
    "note": "ARD can report on a managed Mac without an interactive desktop. Apple also documents UDP 3283 for additional data and UDP 5900 for sending or sharing a screen.",
    "pivot": "Distinguish a report from a control session using the admin task history, account permissions and actual ports observed.",
    "sources": [
      {
        "title": "Apple · Remote Desktop port reference by function",
        "url": "https://support.apple.com/guide/remote-desktop/tcp-and-udp-port-reference-apd0c903fec/mac"
      },
      {
        "title": "Apple · Remote Management and permissions",
        "url": "https://support.apple.com/guide/remote-desktop/apd8b1c65bd/mac"
      },
      {
        "title": "macOS manual · ARDAgent (mirror)",
        "url": "https://manp.gs/mac/8/ARDAgent"
      },
      {
        "title": "macOS manual · screensharingd (mirror)",
        "url": "https://manp.gs/mac/8/screensharingd"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-60.example",
        "ip": "192.0.2.80"
      },
      "endpoint": {
        "name": "mac-apple-60.example",
        "ip": "198.51.100.80"
      },
      "relay": {
        "name": "gw-apple-60.example",
        "ip": "203.0.113.80"
      }
    },
    "clients": {
      "Remote Desktop": "\"/Applications/Remote Desktop.app/Contents/MacOS/Remote Desktop\""
    }
  },
  {
    "name": "Cockpit web console",
    "group": "Remote administration",
    "platform": "Linux",
    "availability": "Optional Cockpit package and systemd socket.",
    "mode": "direct",
    "client": [
      "firefox",
      "chrome",
      "msedge.exe"
    ],
    "endpoint": [
      "cockpit-tls",
      "cockpit-ws",
      "cockpit-bridge"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "9090",
        "detail": "Browser HTTPS to the Cockpit socket on the managed Linux host."
      }
    ],
    "trees": [
      {
        "label": "TLS front end · systemd layout",
        "nodes": [
          {
            "d": 0,
            "exe": "systemd",
            "cmd": "/usr/lib/systemd/systemd",
            "role": "System service manager."
          },
          {
            "d": 1,
            "exe": "cockpit-tls",
            "cmd": "/usr/libexec/cockpit-tls",
            "role": "TLS termination for socket-activated web workers."
          }
        ]
      },
      {
        "label": "Web service worker",
        "nodes": [
          {
            "d": 0,
            "exe": "cockpit-ws",
            "cmd": "/usr/libexec/cockpit-ws --for-tls-proxy",
            "role": "Web service for the TLS front end; socket activation means it need not be a cockpit-tls child."
          }
        ]
      },
      {
        "label": "Authenticated session component",
        "nodes": [
          {
            "d": 0,
            "exe": "cockpit-bridge",
            "cmd": "cockpit-bridge",
            "role": "Per-user system bridge. Packaging can expose an interpreter as the executable."
          }
        ]
      }
    ],
    "note": "A browser can administer the local Linux host without an SSH connection on this path. Cockpit can also manage a secondary machine over SSH in a different topology.",
    "pivot": "Inspect the Cockpit service journal and authentication records alongside the user bridge. A listening socket alone does not identify a signed-in user.",
    "sources": [
      {
        "title": "Cockpit · web service and user bridge",
        "url": "https://docs.cockpit-project.org/cockpit-guide/latest/man/cockpit.1.html"
      },
      {
        "title": "Cockpit · socket-activated TLS service and web workers",
        "url": "https://github.com/cockpit-project/cockpit/blob/main/src/tls/README.md"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-61.example",
        "ip": "192.0.2.81"
      },
      "endpoint": {
        "name": "node-cockpit-61.example",
        "ip": "198.51.100.81"
      },
      "relay": {
        "name": "gw-cockpit-61.example",
        "ip": "203.0.113.81"
      }
    },
    "clients": {
      "firefox": "firefox",
      "chrome": "chrome",
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "Apache Guacamole SSH gateway",
    "group": "Remote shell",
    "platform": "Linux / Unix",
    "availability": "Third-party gateway with an ordinary SSH service on the target.",
    "mode": "brokered",
    "client": [
      "firefox",
      "chrome",
      "msedge.exe"
    ],
    "endpoint": [
      "sshd",
      "sshd-session",
      "bash"
    ],
    "relay": "Guacamole web app and guacd",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "HTTPS to a TLS-terminated Guacamole web application, as deployed in this example."
      },
      {
        "from": "relay",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "The gateway's guacd connector opens SSH to the target."
      }
    ],
    "trees": [
      {
        "label": "Final SSH destination",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "/usr/sbin/sshd -D",
            "role": "Listening SSH service. Its start time can predate the connection."
          },
          {
            "d": 1,
            "exe": "sshd-session",
            "cmd": "sshd-session: learner [priv]",
            "role": "Per-connection monitor in an OpenSSH 9.8+ layout. The displayed process title can change."
          }
        ]
      },
      {
        "label": "Authenticated terminal on the destination",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd-session",
            "cmd": "sshd-session: learner@pts/1",
            "role": "Post-authentication worker."
          },
          {
            "d": 1,
            "exe": "bash",
            "cmd": "-bash",
            "role": "Sample login shell."
          }
        ]
      }
    ],
    "note": "guacd belongs on the gateway. The destination sees the gateway's address as its SSH peer. Guacamole can also proxy RDP or VNC instead.",
    "pivot": "Join the Guacamole connection history to the destination's SSH records by target, time and account. The browser's IP address may only appear at the gateway.",
    "sources": [
      {
        "title": "Apache Guacamole · browser, web app and guacd architecture",
        "url": "https://guacamole.apache.org/doc/gug/guacamole-architecture.html"
      },
      {
        "title": "OpenSSH server manual",
        "url": "https://man.openbsd.org/sshd"
      },
      {
        "title": "OpenSSH 9.8 · listener and session split",
        "url": "https://www.openssh.org/txt/release-9.8"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-62.example",
        "ip": "192.0.2.82"
      },
      "endpoint": {
        "name": "node-apache-62.example",
        "ip": "198.51.100.82"
      },
      "relay": {
        "name": "gw-apache-62.example",
        "ip": "203.0.113.82"
      }
    },
    "clients": {
      "firefox": "firefox",
      "chrome": "chrome",
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "X2Go desktop over SSH",
    "group": "Remote desktop",
    "platform": "Linux",
    "availability": "Optional X2Go server and SSH service.",
    "mode": "direct",
    "client": [
      "x2goclient",
      "x2goclient.exe"
    ],
    "endpoint": [
      "sshd",
      "x2gostartagent",
      "x2goagent",
      "nxagent"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "X2Go client authenticates to the SSH service."
      }
    ],
    "trees": [
      {
        "label": "SSH service",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "/usr/sbin/sshd -D",
            "role": "Listening SSH service. Its start time can predate the connection."
          }
        ]
      },
      {
        "label": "New X2Go desktop",
        "nodes": [
          {
            "d": 0,
            "exe": "x2goagent",
            "cmd": "x2goagent [display options]",
            "role": "Wrapper for the nxagent display server. x2gostartagent launches the session, and telemetry can expose script interpreters as well as nxagent."
          }
        ]
      }
    ],
    "note": "The SSH login is the transport for the desktop. Starting a new X2Go session and resuming one leave different agent-start evidence.",
    "pivot": "Compare the SSH user and connection time with the X2Go session records, display number and agent lifetime before labeling the session newly created.",
    "sources": [
      {
        "title": "X2Go · server session scripts and display agent",
        "url": "https://wiki.x2go.org/doku.php/wiki:advanced:x2goserver-in-detail"
      },
      {
        "title": "X2Go · client and SSH connection settings",
        "url": "https://wiki.x2go.org/doku.php/doc:usage:x2goclient"
      },
      {
        "title": "X2Go agent manual via Debian",
        "url": "https://manpages.debian.org/trixie/x2goserver-x2goagent/x2goagent.1.en.html"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-63.example",
        "ip": "192.0.2.83"
      },
      "endpoint": {
        "name": "node-x2go-63.example",
        "ip": "198.51.100.83"
      },
      "relay": {
        "name": "gw-x2go-63.example",
        "ip": "203.0.113.83"
      }
    },
    "clients": {
      "x2goclient": "x2goclient",
      "x2goclient.exe": "x2goclient.exe"
    }
  },
  {
    "name": "Samba SMB file server",
    "group": "File access",
    "platform": "Linux / Unix",
    "availability": "Optional Samba server and/or client packages.",
    "mode": "direct",
    "client": [
      "smbclient",
      "explorer.exe"
    ],
    "endpoint": [
      "smbd"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "445",
        "detail": "Direct SMB over TCP to a Samba file server. Legacy NetBIOS sessions can instead use TCP 139."
      }
    ],
    "trees": [
      {
        "label": "Standalone file server · one client",
        "nodes": [
          {
            "d": 0,
            "exe": "smbd",
            "cmd": "/usr/sbin/smbd --foreground",
            "role": "Main file-server process."
          },
          {
            "d": 1,
            "exe": "smbd",
            "cmd": "/usr/sbin/smbd --foreground",
            "role": "Per-client process. A fork can retain the same executable and arguments as its parent."
          }
        ]
      }
    ],
    "note": "A remote share read or write can be served completely by smbd. The managed file server does not need to launch the application that opened the file on the user device.",
    "pivot": "Match the authenticated share session to file activity or configured Samba audit logs. The smbd process name by itself does not identify the file or operation.",
    "sources": [
      {
        "title": "Samba · smbd process model and transports",
        "url": "https://www.samba.org/samba/docs/current/man-html/smbd.8.html"
      },
      {
        "title": "Samba · smbclient capabilities",
        "url": "https://www.samba.org/samba/docs/current/man-html/smbclient.1.html"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-64.example",
        "ip": "192.0.2.84"
      },
      "endpoint": {
        "name": "node-samba-64.example",
        "ip": "198.51.100.84"
      },
      "relay": {
        "name": "gw-samba-64.example",
        "ip": "203.0.113.84"
      }
    },
    "clients": {
      "smbclient": "smbclient //{target}/training",
      "explorer.exe": "explorer.exe \"\\\\{target}\\training\""
    }
  },
  {
    "name": "Dropbear SSH",
    "group": "Remote shell",
    "platform": "Linux / Unix",
    "availability": "Optional lightweight SSH package commonly found in appliances and embedded systems.",
    "mode": "direct",
    "client": [
      "ssh",
      "dbclient",
      "putty.exe"
    ],
    "endpoint": [
      "dropbear",
      "sh"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "Direct to the Dropbear SSH listener; default port 22."
      }
    ],
    "trees": [
      {
        "label": "Interactive user session · shell example",
        "nodes": [
          {
            "d": 0,
            "exe": "dropbear",
            "cmd": "/usr/sbin/dropbear",
            "role": "Connected server process. Startup supervisor and process layout vary across firmware."
          },
          {
            "d": 1,
            "exe": "sh",
            "cmd": "-sh",
            "role": "Illustrative login shell. On BusyBox systems the executable can resolve to busybox."
          }
        ]
      }
    ],
    "note": "An SSH server need not be named sshd. Dropbear can also run early in the boot sequence on systems configured for remote maintenance.",
    "pivot": "Compare Dropbear's authentication events with the device identity, firmware inventory and boot stage. An unexpected SSH login during recovery warrants separate review.",
    "sources": [
      {
        "title": "Dropbear server manual · default port and session options",
        "url": "https://manpages.debian.org/trixie/dropbear-bin/dropbear.8.en.html"
      },
      {
        "title": "Dropbear source · server session and child tracking",
        "url": "https://github.com/mkj/dropbear/blob/main/src/svr-session.c"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-65.example",
        "ip": "192.0.2.85"
      },
      "endpoint": {
        "name": "node-dropbear-65.example",
        "ip": "198.51.100.85"
      },
      "relay": {
        "name": "gw-dropbear-65.example",
        "ip": "203.0.113.85"
      }
    },
    "clients": {
      "ssh": "ssh {target}",
      "dbclient": "dbclient {target}",
      "putty.exe": "putty.exe {target}"
    }
  },
  {
    "name": "Amazon DCV virtual desktop",
    "group": "Remote desktop",
    "platform": "Linux",
    "availability": "Optional Amazon DCV Server on a Linux X11 host; cloud or on-premises.",
    "mode": "direct",
    "client": [
      "firefox",
      "chrome",
      "msedge.exe"
    ],
    "endpoint": [
      "dcvserver.service",
      "Xdcv"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "8443",
        "detail": "Direct browser session to the DCV server's default HTTPS port in this example."
      }
    ],
    "trees": [
      {
        "label": "X11 virtual-session display",
        "nodes": [
          {
            "d": 0,
            "exe": "Xdcv",
            "cmd": "Xdcv :2",
            "role": "Dedicated X server for one virtual desktop. Display number is illustrative. Its immediate launch helper is omitted."
          }
        ]
      }
    ],
    "note": "dcvserver.service is the systemd unit. Xdcv is the per-session X server for X11 virtual sessions. Console sessions and Wayland sessions differ. Native clients may also use UDP/QUIC.",
    "pivot": "Check the DCV session ID, owner and connection records. Xdcv startup typically marks virtual-session creation, which can precede a viewer connection.",
    "sources": [
      {
        "title": "AWS · Amazon DCV virtual and console sessions",
        "url": "https://docs.aws.amazon.com/dcv/latest/adminguide/managing-sessions-intro.html"
      },
      {
        "title": "AWS · Amazon DCV ports and transport",
        "url": "https://docs.aws.amazon.com/dcv/latest/adminguide/manage-port-addr.html"
      },
      {
        "title": "AWS · DCV Linux service and session startup",
        "url": "https://docs.aws.amazon.com/dcv/latest/adminguide/managing-sessions-start.html"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-66.example",
        "ip": "192.0.2.86"
      },
      "endpoint": {
        "name": "node-amazon-66.example",
        "ip": "198.51.100.86"
      },
      "relay": {
        "name": "gw-amazon-66.example",
        "ip": "203.0.113.86"
      }
    },
    "clients": {
      "firefox": "firefox",
      "chrome": "chrome",
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "NoMachine NX desktop",
    "group": "Remote desktop",
    "platform": "Linux",
    "availability": "Third-party NoMachine server and client.",
    "mode": "direct",
    "client": [
      "nxplayer",
      "nxplayer.exe"
    ],
    "endpoint": [
      "nxd"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "4000",
        "detail": "Native NX connection to the server. Additional UDP media traffic depends on configuration."
      }
    ],
    "trees": [
      {
        "label": "NX protocol listener",
        "nodes": [
          {
            "d": 0,
            "exe": "nxd",
            "cmd": "nxd",
            "role": "NoMachine network service accepting NX connections. Server and desktop session components can predate the viewer."
          }
        ]
      }
    ],
    "note": "The TCP 4000 listener is the native NX service. A deployment using the optional web player can expose a different listener and client process.",
    "pivot": "Identify the local owner of the NX socket and match it to the authorized NoMachine session. Separate display traffic from management and update traffic.",
    "sources": [
      {
        "title": "NoMachine · NX listener and other transfer channels",
        "url": "https://kb.nomachine.com/DT07X00329"
      },
      {
        "title": "NoMachine · nxplayer client executable",
        "url": "https://kb.nomachine.com/AR02P00963"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-67.example",
        "ip": "192.0.2.87"
      },
      "endpoint": {
        "name": "node-nomachine-67.example",
        "ip": "198.51.100.87"
      },
      "relay": {
        "name": "gw-nomachine-67.example",
        "ip": "203.0.113.87"
      }
    },
    "clients": {
      "nxplayer": "/usr/NX/bin/nxplayer",
      "nxplayer.exe": "nxplayer.exe"
    }
  },
  {
    "name": "Legacy Telnet terminal",
    "group": "Remote shell",
    "platform": "Linux / Unix",
    "availability": "Optional legacy service; still encountered on appliances. Plain Telnet exposes session contents.",
    "mode": "direct",
    "client": [
      "telnet",
      "telnet.exe",
      "puttytel.exe"
    ],
    "endpoint": [
      "inetd",
      "telnetd",
      "login"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "23",
        "detail": "Legacy Telnet session to the standard TCP listener."
      }
    ],
    "trees": [
      {
        "label": "GNU Inetutils example under inetd",
        "nodes": [
          {
            "d": 0,
            "exe": "inetd",
            "cmd": "/usr/sbin/inetd",
            "role": "Super-server that accepts the incoming connection in this deployment."
          },
          {
            "d": 1,
            "exe": "telnetd",
            "cmd": "/usr/sbin/telnetd",
            "role": "Per-connection Telnet service."
          },
          {
            "d": 2,
            "exe": "login",
            "cmd": "/bin/login [session arguments]",
            "role": "Local login program. A successful authentication hands off to the account's shell."
          }
        ]
      }
    ],
    "note": "A telnet client can also be used as a generic TCP connection test. Its execution on a workstation alone does not establish a successful terminal login.",
    "pivot": "Check the target's telnetd or appliance authentication log for success, source, account and session duration. Compare the plaintext service with the asset's permitted management policy.",
    "sources": [
      {
        "title": "GNU Inetutils telnetd manual via Debian",
        "url": "https://manpages.debian.org/trixie/inetutils-telnetd/telnetd.8.en.html"
      },
      {
        "title": "IANA · Telnet service port",
        "url": "https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml?search=telnet"
      },
      {
        "title": "PuTTY project · clients and roles",
        "url": "https://www.chiark.greenend.org.uk/~sgtatham/putty/latest.html"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-68.example",
        "ip": "192.0.2.88"
      },
      "endpoint": {
        "name": "node-legacy-68.example",
        "ip": "198.51.100.88"
      },
      "relay": {
        "name": "gw-legacy-68.example",
        "ip": "203.0.113.88"
      }
    },
    "clients": {
      "telnet": "telnet {target} 23",
      "telnet.exe": "telnet.exe {target} 23",
      "puttytel.exe": "puttytel.exe {target}"
    }
  },
  {
    "name": "vsftpd passive FTP or FTPS",
    "group": "File access",
    "platform": "Linux",
    "availability": "Optional file-transfer daemon. TLS availability and policy depend on configuration.",
    "mode": "direct",
    "client": [
      "ftp",
      "filezilla.exe",
      "WinSCP.exe"
    ],
    "endpoint": [
      "vsftpd"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "21",
        "detail": "Control connection. Explicit FTPS can negotiate TLS on this same port."
      },
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "51024",
        "detail": "Illustrative negotiated passive data port. Administrators can configure a port range."
      }
    ],
    "trees": [
      {
        "label": "Example standalone service",
        "nodes": [
          {
            "d": 0,
            "exe": "systemd",
            "cmd": "/usr/lib/systemd/systemd",
            "role": "System service manager."
          },
          {
            "d": 1,
            "exe": "vsftpd",
            "cmd": "/usr/sbin/vsftpd /etc/vsftpd.conf",
            "role": "Listens for FTP control sessions. Additional child vsftpd processes may handle connections."
          }
        ]
      }
    ],
    "note": "Passive FTP has a separate client-initiated data channel. TLS use cannot be inferred from port 21 alone. Active FTP has a different data connection direction.",
    "pivot": "Associate the negotiated data port with the control session, then check transfer logs for account, path, direction and status. Separate a directory listing from a file transfer.",
    "sources": [
      {
        "title": "vsftpd manual · standalone and supervised service",
        "url": "https://manpages.debian.org/trixie/vsftpd/vsftpd.8.en.html"
      },
      {
        "title": "vsftpd configuration manual · control and data channels",
        "url": "https://manpages.debian.org/trixie/vsftpd/vsftpd.conf.5.en.html"
      },
      {
        "title": "WinSCP · supported protocols",
        "url": "https://winscp.net/eng/docs/protocols"
      }
    ],
    "section": "SSH, Unix and file services",
    "hosts": {
      "client": {
        "name": "ops-69.example",
        "ip": "192.0.2.89"
      },
      "endpoint": {
        "name": "node-vsftpd-69.example",
        "ip": "198.51.100.89"
      },
      "relay": {
        "name": "gw-vsftpd-69.example",
        "ip": "203.0.113.89"
      }
    },
    "clients": {
      "ftp": "ftp {target}",
      "filezilla.exe": "filezilla.exe",
      "WinSCP.exe": "WinSCP.exe"
    }
  },
  {
    "name": "PAExec",
    "group": "Remote service execution",
    "platform": "Windows",
    "availability": "Third-party portable administration utility",
    "mode": "direct",
    "client": [
      "PAExec.exe"
    ],
    "endpoint": [
      "PAExec-4216-OPS07.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "445",
        "detail": "SMB to the target for service staging and named pipes in this example."
      }
    ],
    "trees": [
      {
        "label": "Temporary service and an example inventory action",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "PAExec-4216-OPS07.exe",
            "cmd": "\"C:\\Windows\\PAExec-4216-OPS07.exe\"",
            "role": "Temporary PAExec service image. Its name can include a PID and the source computer name."
          },
          {
            "d": 2,
            "exe": "hostname.exe",
            "cmd": "C:\\Windows\\System32\\hostname.exe",
            "role": "Example inventory action launched by the service."
          }
        ]
      }
    ],
    "note": "The suffix is deliberately fictional. A software inventory product can use PAExec under the hood. The target usually does not show a process literally named PAExec.exe for this variant.",
    "pivot": "Compare the source host in the service name with SMB logs, the service image path and the approved inventory job. A matching name alone cannot identify the caller.",
    "sources": [
      {
        "title": "Power Admin • service naming",
        "url": "https://www.poweradmin.com/paexec/"
      },
      {
        "title": "Power Admin • inventory workflow",
        "url": "https://www.poweradmin.com/help/pa-server-monitor-10-3/config_inventory.aspx"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops07.example",
        "ip": "192.0.2.90"
      },
      "endpoint": {
        "name": "srv-paexec-70.example",
        "ip": "198.51.100.90"
      },
      "relay": {
        "name": "gw-paexec-70.example",
        "ip": "203.0.113.90"
      }
    },
    "clients": {
      "PAExec.exe": "PAExec.exe \\\\{target} …"
    }
  },
  {
    "name": "PDQ Deploy",
    "group": "Software deployment",
    "platform": "Windows",
    "availability": "Enterprise deployment software on the console host",
    "mode": "direct",
    "client": [
      "PDQDeployConsole.exe",
      "PDQDeployService.exe"
    ],
    "endpoint": [
      "PDQDeployRunner-1.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "445",
        "detail": "Example push deployment over SMB. The console server's background service stages files."
      }
    ],
    "trees": [
      {
        "label": "Deployment target",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "PDQDeployRunner-1.exe",
            "cmd": "\"C:\\Windows\\AdminArsenal\\PDQDeployRunner\\service-1\\PDQDeployRunner-1.exe\"",
            "role": "Numbered runner service created for the deployment."
          },
          {
            "d": 2,
            "exe": "hostname.exe",
            "cmd": "C:\\Windows\\System32\\hostname.exe",
            "role": "Illustrative read-only package step. Installers and other approved programs can appear here."
          }
        ]
      }
    ],
    "note": "The console UI and background service can be on a different machine from the analyst. Service creation and cleanup can resemble PsExec. The runner suffix can change.",
    "pivot": "Match the deployment server, package, target, run-as identity and completion time in PDQ history before classifying the transient service.",
    "sources": [
      {
        "title": "PDQ • deployment lifecycle",
        "url": "https://help.pdq.com/hc/en-us/articles/220509287-How-It-Works-PDQ-Deploy"
      },
      {
        "title": "PDQ • Windows services",
        "url": "https://docs.pdq.com/current-version/Deploy/windows-services.htm"
      },
      {
        "title": "PDQ • firewall requirements",
        "url": "https://docs.pdq.com/current-version/Deploy/windows-firewall.htm"
      },
      {
        "title": "Elastic • runner image path",
        "url": "https://www.elastic.co/docs/reference/security/prebuilt-rules/rules/windows/privilege_escalation_windows_service_via_unusual_client"
      },
      {
        "title": "PDQ • central server background service",
        "url": "https://help.pdq.com/hc/en-us/articles/115000083832-Configuring-Central-Server-PDQ-Deploy"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-71.example",
        "ip": "192.0.2.91"
      },
      "endpoint": {
        "name": "srv-pdq-71.example",
        "ip": "198.51.100.91"
      },
      "relay": {
        "name": "gw-pdq-71.example",
        "ip": "203.0.113.91"
      }
    },
    "clients": {
      "PDQDeployConsole.exe": "PDQDeployConsole.exe",
      "PDQDeployService.exe": "PDQDeployService.exe"
    }
  },
  {
    "name": "AWS Systems Manager Session Manager",
    "group": "Cloud management",
    "platform": "Linux",
    "availability": "SSM Agent installed or included in the machine image",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "amazon-ssm-agent",
      "ssm-agent-worker",
      "ssm-session-worker",
      "sh"
    ],
    "relay": "AWS Systems Manager",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Operator uses the AWS console in a browser."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "SSM Agent establishes an outbound TLS channel to AWS messaging endpoints."
      }
    ],
    "trees": [
      {
        "label": "Managed node • interactive shell example",
        "nodes": [
          {
            "d": 0,
            "exe": "amazon-ssm-agent",
            "cmd": "/usr/bin/amazon-ssm-agent",
            "role": "Persistent SSM Agent in this package layout."
          },
          {
            "d": 1,
            "exe": "ssm-agent-worker",
            "cmd": "/usr/bin/ssm-agent-worker",
            "role": "Agent worker that handles managed node requests."
          },
          {
            "d": 2,
            "exe": "ssm-session-worker",
            "cmd": "/usr/bin/ssm-session-worker training-0a41",
            "role": "Session-specific worker. The argument is a fictional session identifier."
          },
          {
            "d": 3,
            "exe": "sh",
            "cmd": "sh",
            "role": "Example interactive user shell. SSH and port-forwarding session types have different evidence."
          }
        ]
      }
    ],
    "note": "No inbound SSH is required for this shell. An ordinary agent heartbeat proves only that the node is managed.",
    "pivot": "Match the CloudTrail StartSession principal, target instance and session ID to the session worker. Shell transcripts require separate logging and availability depends on session type.",
    "sources": [
      {
        "title": "AWS • agent connectivity",
        "url": "https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-troubleshooting.html"
      },
      {
        "title": "AWS agent repository • observed process tree and CloudTrail correlation",
        "url": "https://github.com/aws/amazon-ssm-agent/issues/516"
      },
      {
        "title": "AWS • session logging",
        "url": "https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-logging.html"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-72.example",
        "ip": "192.0.2.92"
      },
      "endpoint": {
        "name": "node-aws-72.example",
        "ip": "198.51.100.92"
      },
      "relay": {
        "name": "gw-aws-72.example",
        "ip": "203.0.113.92"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "Microsoft Azure Bastion",
    "group": "Cloud gateway",
    "platform": "Windows",
    "availability": "Managed gateway plus RDP enabled in the Windows guest",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "svchost.exe",
      "TermService"
    ],
    "relay": "Azure Bastion",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Browser connects to Bastion over HTTPS."
      },
      {
        "from": "relay",
        "to": "endpoint",
        "proto": "TCP",
        "port": "3389",
        "detail": "Bastion opens RDP to the guest's private address."
      }
    ],
    "trees": [
      {
        "label": "RDP listener on the Windows VM",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "svchost.exe",
            "cmd": "C:\\Windows\\System32\\svchost.exe -k NetworkService -p -s TermService",
            "role": "Service host for Remote Desktop Services on a build using a split service host. An existing process can accept the session."
          }
        ]
      }
    ],
    "note": "There is no Bastion desktop executable to find on this guest. The guest sees the gateway as its network peer. This example selects Windows RDP. A Linux SSH target has a different service and port.",
    "pivot": "Join the Bastion session audit record to the VM's RDP logon and session time. Use the gateway record for the original client identity.",
    "sources": [
      {
        "title": "Microsoft • Bastion traffic directions",
        "url": "https://learn.microsoft.com/en-us/azure/bastion/bastion-nsg"
      },
      {
        "title": "Microsoft • RDP listener PID",
        "url": "https://learn.microsoft.com/en-us/troubleshoot/windows-server/remote/remote-desktop-cannot-connect-remote-computer"
      },
      {
        "title": "Microsoft • Bastion audit logs",
        "url": "https://learn.microsoft.com/en-us/azure/bastion/diagnostic-logs"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-73.example",
        "ip": "192.0.2.93"
      },
      "endpoint": {
        "name": "srv-microsoft-73.example",
        "ip": "198.51.100.93"
      },
      "relay": {
        "name": "gw-microsoft-73.example",
        "ip": "203.0.113.93"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "Azure Virtual Desktop",
    "group": "Hosted desktop",
    "platform": "Windows",
    "availability": "AVD agent and side-by-side stack on provisioned session hosts",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "RDAgentBootLoader.exe",
      "RDAgentBootLoader"
    ],
    "relay": "AVD service and gateway",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Web client connects to the managed service."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "The loader maintains a broker control channel. The RDP stack opens a separate outbound session connection to the gateway, also on TCP 443 in this example."
      }
    ],
    "trees": [
      {
        "label": "Session-host agent",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "RDAgentBootLoader.exe",
            "cmd": "RDAgentBootLoader.exe",
            "role": "Boot loader for the Remote Desktop Agent. A standing service can predate the user connection."
          }
        ]
      }
    ],
    "note": "This is the TCP reverse-connect path. RDP Shortpath can use UDP, and the gateway and broker may resolve to different addresses. The diagram groups the cloud service.",
    "pivot": "Correlate the AVD connection record and correlation ID with host, user and local RDP session. An outbound 443 connection or a running boot loader alone establishes neither identity nor an active desktop.",
    "sources": [
      {
        "title": "Microsoft • reverse-connect architecture",
        "url": "https://learn.microsoft.com/en-us/azure/virtual-desktop/network-connectivity"
      },
      {
        "title": "Microsoft • session host endpoints",
        "url": "https://learn.microsoft.com/en-us/azure/virtual-desktop/required-fqdn-endpoint"
      },
      {
        "title": "Microsoft • boot loader process",
        "url": "https://learn.microsoft.com/en-us/azure/virtual-desktop/app-attach-partner-solutions"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-74.example",
        "ip": "192.0.2.94"
      },
      "endpoint": {
        "name": "srv-azure-74.example",
        "ip": "198.51.100.94"
      },
      "relay": {
        "name": "gw-azure-74.example",
        "ip": "203.0.113.94"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "Google Cloud IAP for SSH",
    "group": "Cloud gateway",
    "platform": "Linux",
    "availability": "Google Cloud IAP plus an SSH server in the VM",
    "mode": "brokered",
    "client": [
      "gcloud",
      "ssh"
    ],
    "endpoint": [
      "sshd",
      "sshd-session"
    ],
    "relay": "Identity-Aware Proxy",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "IAP carries the client connection in HTTPS."
      },
      {
        "from": "relay",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22",
        "detail": "IAP reaches the VM's SSH listener."
      }
    ],
    "trees": [
      {
        "label": "Guest SSH service • OpenSSH 9.8+ layout",
        "nodes": [
          {
            "d": 0,
            "exe": "sshd",
            "cmd": "/usr/sbin/sshd -D",
            "role": "Example long-lived SSH listener."
          },
          {
            "d": 1,
            "exe": "sshd-session",
            "cmd": "sshd-session",
            "role": "Per-connection executable introduced in OpenSSH 9.8. Platform builds vary."
          }
        ]
      }
    ],
    "note": "The guest typically sees an IAP source address. The gateway IP in this exercise is fictional. An actual deployment uses Google's published IAP range.",
    "pivot": "Correlate the IAP authorization record, VM identifier, SSH account and guest authentication time. Check Data Access log collection before drawing conclusions from missing IAP records.",
    "sources": [
      {
        "title": "Google • transport and guest firewall",
        "url": "https://docs.cloud.google.com/iap/docs/using-tcp-forwarding"
      },
      {
        "title": "Google • IAP audit logging",
        "url": "https://docs.cloud.google.com/iap/docs/audit-log-howto"
      },
      {
        "title": "OpenSSH • process changes by release",
        "url": "https://www.openbsd.org/openssh/releasenotes.html"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-75.example",
        "ip": "192.0.2.95"
      },
      "endpoint": {
        "name": "node-google-75.example",
        "ip": "198.51.100.95"
      },
      "relay": {
        "name": "gw-google-75.example",
        "ip": "203.0.113.95"
      }
    },
    "clients": {
      "gcloud": "gcloud",
      "ssh": "ssh"
    }
  },
  {
    "name": "Citrix Workspace and Windows VDA",
    "group": "Virtual desktop",
    "platform": "Windows",
    "availability": "Citrix Workspace client and a provisioned Windows VDA",
    "mode": "direct",
    "client": [
      "wfica32.exe"
    ],
    "endpoint": [
      "BrokerAgent.exe",
      "picaSvc2.exe"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP",
        "port": "2598",
        "detail": "Internal direct HDX data path with Session Reliability and TCP. Authentication, brokering and discovery occur separately."
      }
    ],
    "trees": [
      {
        "label": "Single-session VDA • service siblings",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "BrokerAgent.exe",
            "cmd": "\"C:\\Program Files\\Citrix\\Virtual Desktop Agent\\BrokerAgent.exe\"",
            "role": "Citrix Desktop Service handles registration with the delivery infrastructure."
          },
          {
            "d": 1,
            "exe": "picaSvc2.exe",
            "cmd": "\"C:\\Program Files\\Citrix\\ICAService\\picaSvc2.exe\"",
            "role": "ICA service component on a supported single-session VDA. Sibling of the broker agent."
          }
        ]
      }
    ],
    "note": "The client runs the HDX engine. A VDA registration is separate from a user session. TCP 1494 is another common ICA configuration. External access can use a gateway.",
    "pivot": "Look up the user, VDA, published app or desktop and session time in Citrix Monitor or Director. Compare the VDA's ICA connection and the client's HDX engine.",
    "sources": [
      {
        "title": "Citrix • default ICA ports",
        "url": "https://docs.citrix.com/us/en/citrix-virtual-apps-desktops/2507-ltsr/policies/policies-default-settings.html"
      },
      {
        "title": "Citrix • VDA executable inventory",
        "url": "https://support.citrix.com/external/article/CTX696648/endpoint-security-antivirus-and-antimalw.html"
      },
      {
        "title": "Citrix • client HDX engine",
        "url": "https://support.citrix.com/external/article/CTX220212/citrix-hdx-engine-stopped-working-when-l.html"
      },
      {
        "title": "Citrix • Desktop Service registration",
        "url": "https://support.citrix.com/external/article/CTX340030/vda-failing-to-register-with-the-error-t.html"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-76.example",
        "ip": "192.0.2.96"
      },
      "endpoint": {
        "name": "srv-citrix-76.example",
        "ip": "198.51.100.96"
      },
      "relay": {
        "name": "gw-citrix-76.example",
        "ip": "203.0.113.96"
      }
    },
    "clients": {
      "wfica32.exe": "wfica32.exe"
    }
  },
  {
    "name": "Omnissa Horizon Blast Extreme",
    "group": "Virtual desktop",
    "platform": "Windows",
    "availability": "Horizon Agent on a managed desktop",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "VMBlastS.exe",
      "VMBlastW.exe"
    ],
    "relay": "Unified Access Gateway",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Browser authentication and initial HTTPS connection."
      },
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "8443",
        "detail": "External Blast display connection in this configuration."
      },
      {
        "from": "relay",
        "to": "endpoint",
        "proto": "TCP",
        "port": "22443",
        "detail": "Gateway opens the Blast connection to the Horizon Agent."
      }
    ],
    "trees": [
      {
        "label": "Horizon desktop • Blast service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "VMBlastS.exe",
            "cmd": "VMBlastS.exe",
            "role": "Blast service handles incoming TCP connections."
          }
        ]
      },
      {
        "label": "Session worker • verify immediate parent by build",
        "nodes": [
          {
            "d": 0,
            "exe": "VMBlastW.exe",
            "cmd": "VMBlastW.exe",
            "role": "Worker handles the session's screen capture and collaboration with the display encoder."
          }
        ]
      }
    ],
    "note": "The documented service and worker roles are stable identifiers for this example. Parentage and installation paths should be checked on the installed agent build. UDP and port sharing can change the transport.",
    "pivot": "Use the Blast-Worker-SessionId log and broker session record to join the internal gateway leg to the user's external connection.",
    "sources": [
      {
        "title": "Omnissa • Blast service, worker and logs",
        "url": "https://techzone.omnissa.com/resource/omnissa-horizon-blast-extreme-display-protocol"
      },
      {
        "title": "Omnissa • internal and gateway ports",
        "url": "https://techzone.omnissa.com/resource/network-ports-horizon-8"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-77.example",
        "ip": "192.0.2.97"
      },
      "endpoint": {
        "name": "srv-omnissa-77.example",
        "ip": "198.51.100.97"
      },
      "relay": {
        "name": "gw-omnissa-77.example",
        "ip": "203.0.113.97"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "NinjaOne Remote",
    "group": "Managed remote support",
    "platform": "Windows",
    "availability": "Optional NinjaOne Remote components on a managed device",
    "mode": "brokered",
    "client": [
      "ncplayer.exe"
    ],
    "endpoint": [
      "NinjaRMMAgent.exe",
      "ncstreamer.exe"
    ],
    "relay": "NinjaOne Remote service",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Technician's player connects to the remote service."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Remote streamer connects to the service."
      }
    ],
    "trees": [
      {
        "label": "Management agent",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "NinjaRMMAgent.exe",
            "cmd": "NinjaRMMAgent.exe",
            "role": "Persistent NinjaOne RMM agent. Its presence is expected on enrolled machines."
          }
        ]
      },
      {
        "label": "Remote screen component • parent varies",
        "nodes": [
          {
            "d": 0,
            "exe": "ncstreamer.exe",
            "cmd": "\"C:\\Program Files\\NinjaRemote\\ncstreamer.exe\"",
            "role": "Streamer on the managed device. The player is on the operator's machine."
          }
        ]
      }
    ],
    "note": "This is the native NinjaOne Remote path. Quick Connect and third-party remote providers have different files. TCP 7075 is a documented backup for the remote protocol.",
    "pivot": "Correlate the NinjaOne device activity and assigned technician with player and streamer evidence. Record which remote provider was used.",
    "sources": [
      {
        "title": "NinjaOne • player, streamer and connectivity",
        "url": "https://www.ninjaone.com/docs/remote-and-quick-connect/getting-started-with-remote-access/"
      },
      {
        "title": "NinjaOne • RMM agent process",
        "url": "https://www.ninjaone.com/docs/getting-started/agent-installation/configure-agent-proxy-server/"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-78.example",
        "ip": "192.0.2.98"
      },
      "endpoint": {
        "name": "srv-ninjaone-78.example",
        "ip": "198.51.100.98"
      },
      "relay": {
        "name": "gw-ninjaone-78.example",
        "ip": "203.0.113.98"
      }
    },
    "clients": {
      "ncplayer.exe": "ncplayer.exe"
    }
  },
  {
    "name": "Datto RMM Web Remote",
    "group": "Managed remote support",
    "platform": "Windows",
    "availability": "Datto RMM agent and Web Remote module",
    "mode": "brokered",
    "client": [
      "chrome.exe"
    ],
    "endpoint": [
      "CagService.exe",
      "AEMAgent.exe",
      "RMM.WebRemote.exe"
    ],
    "relay": "Datto RMM service",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Technician uses the Datto web console."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Agent-side traffic to the Datto service in the relayed example."
      }
    ],
    "trees": [
      {
        "label": "Datto Windows service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "CagService.exe",
            "cmd": "CagService.exe",
            "role": "Persistent management service."
          }
        ]
      },
      {
        "label": "Product processes • immediate parents omitted",
        "nodes": [
          {
            "d": 0,
            "exe": "AEMAgent.exe",
            "cmd": "AEMAgent.exe",
            "role": "Management agent engine."
          },
          {
            "d": 0,
            "exe": "RMM.WebRemote.exe",
            "cmd": "RMM.WebRemote.exe",
            "role": "Web Remote module for remote interaction."
          }
        ]
      }
    ],
    "note": "This view represents relayed operation. WebRTC negotiation and proxy module processes can vary. A local VNC component in other Datto modes does not imply an internet-facing VNC listener.",
    "pivot": "Compare the Web Remote activity in the device record with module launch or usage and tunnel egress. Check the technician and the organization that owns the device.",
    "sources": [
      {
        "title": "Datto • infrastructure, TLS and agent processes",
        "url": "https://rmm.datto.com/help/en/Content/1INTRODUCTION/Infrastructure/INFRASTRUCTUREANDSECURITY.htm"
      },
      {
        "title": "Datto • Web Remote",
        "url": "https://rmm.datto.com/help/en/Content/3NEWUI/WebRemote/WebRemote.htm"
      },
      {
        "title": "Datto • tunnel destinations",
        "url": "https://rmm.datto.com/help/en/Content/1INTRODUCTION/Requirements/AllowListRequirements.htm"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-79.example",
        "ip": "192.0.2.99"
      },
      "endpoint": {
        "name": "srv-datto-79.example",
        "ip": "198.51.100.99"
      },
      "relay": {
        "name": "gw-datto-79.example",
        "ip": "203.0.113.99"
      }
    },
    "clients": {
      "chrome.exe": "chrome.exe"
    }
  },
  {
    "name": "Action1 Remote Desktop",
    "group": "Managed remote support",
    "platform": "Windows",
    "availability": "Action1 cloud-managed endpoint agent",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "action1_agent.exe",
      "action1_remote.exe"
    ],
    "relay": "Action1 Remote Desktop relay",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Technician connects from the browser-based console."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Endpoint connects out to a regional remote desktop relay."
      }
    ],
    "trees": [
      {
        "label": "Installed Action1 service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager. This parent often started at boot."
          },
          {
            "d": 1,
            "exe": "action1_agent.exe",
            "cmd": "\"C:\\Windows\\Action1\\action1_agent.exe\"",
            "role": "Endpoint management agent."
          }
        ]
      },
      {
        "label": "Remote desktop helper • immediate parent omitted",
        "nodes": [
          {
            "d": 0,
            "exe": "action1_remote.exe",
            "cmd": "\"C:\\Windows\\Action1\\action1_remote.exe\"",
            "role": "Remote desktop component in the vendor's Windows file inventory."
          }
        ]
      }
    ],
    "note": "The agent also performs ordinary endpoint management. TCP 443 is the primary remote desktop relay port in the illustrated configuration. Confirm alternatives against the region's requirements.",
    "pivot": "Look for a matching remote desktop operation and operator in Action1's audit trail. Confirm the installed organization and binary signature on the endpoint.",
    "sources": [
      {
        "title": "Action1 • remote desktop",
        "url": "https://www.action1.com/documentation/remote-desktop/"
      },
      {
        "title": "Action1 • Windows executables",
        "url": "https://www.action1.com/documentation/system-requirements/"
      },
      {
        "title": "Action1 • relay ports",
        "url": "https://www.action1.com/documentation/firewall-configuration/region-europe/"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-80.example",
        "ip": "192.0.2.100"
      },
      "endpoint": {
        "name": "srv-action1-80.example",
        "ip": "198.51.100.100"
      },
      "relay": {
        "name": "gw-action1-80.example",
        "ip": "203.0.113.100"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "Visual Studio Code Remote Tunnels",
    "group": "Developer remote access",
    "platform": "Linux",
    "availability": "Optional VS Code CLI or desktop feature",
    "mode": "brokered",
    "client": [
      "msedge.exe"
    ],
    "endpoint": [
      "code"
    ],
    "relay": "Microsoft dev tunnels",
    "flows": [
      {
        "from": "client",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "Browser-based VS Code client connects to the relay."
      },
      {
        "from": "endpoint",
        "to": "relay",
        "proto": "TCP",
        "port": "443",
        "detail": "The VS Code host establishes an outbound tunnel to the service."
      }
    ],
    "trees": [
      {
        "label": "Developer workstation • user-launched host example",
        "nodes": [
          {
            "d": 0,
            "exe": "bash",
            "cmd": "/bin/bash",
            "role": "Example terminal session on the workstation. Other installations can run as a service."
          },
          {
            "d": 1,
            "exe": "code",
            "cmd": "code …",
            "role": "VS Code CLI acting as a tunnel host. An ellipsis marks omitted arguments."
          }
        ]
      }
    ],
    "note": "A VS Code host is capable of accepting remote editor sessions without inbound SSH. A local editor launch or a generic node process is weak evidence on its own.",
    "pivot": "Identify the tunnel owner, developer workstation, approved repository and connection interval. Correlate the CLI's lifetime with dev-tunnel egress and sign-in records.",
    "sources": [
      {
        "title": "Microsoft • VS Code Remote Tunnels",
        "url": "https://code.visualstudio.com/docs/remote/tunnels"
      },
      {
        "title": "Microsoft • dev tunnel security",
        "url": "https://learn.microsoft.com/en-us/azure/developer/dev-tunnels/security"
      },
      {
        "title": "MITRE • IDE tunneling",
        "url": "https://attack.mitre.org/techniques/T1219/001/"
      }
    ],
    "section": "Cloud and enterprise access",
    "hosts": {
      "client": {
        "name": "ops-81.example",
        "ip": "192.0.2.101"
      },
      "endpoint": {
        "name": "node-visual-81.example",
        "ip": "198.51.100.101"
      },
      "relay": {
        "name": "gw-visual-81.example",
        "ip": "203.0.113.101"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe"
    }
  },
  {
    "name": "Tailscale SSH",
    "group": "Remote shell",
    "platform": "Linux",
    "availability": "Optional Tailscale installation with its SSH feature and access rules enabled",
    "mode": "direct",
    "client": [
      "ssh",
      "tailscaled"
    ],
    "endpoint": [
      "tailscaled",
      "bash"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "UDP / WireGuard",
        "port": "41641",
        "detail": "Example established direct path between Tailscale peers. NAT or peer configuration can change the port. The SSH stream uses TCP 22 inside the overlay."
      }
    ],
    "trees": [
      {
        "label": "SSH session helper in the Tailscale daemon",
        "nodes": [
          {
            "d": 0,
            "exe": "tailscaled",
            "cmd": "/usr/sbin/tailscaled …",
            "role": "Tailscale daemon. On its tailnet IP address it can serve SSH itself."
          },
          {
            "d": 1,
            "exe": "tailscaled",
            "cmd": "/usr/sbin/tailscaled be-child ssh …",
            "role": "Session helper from the same executable. This is a truncated process event."
          }
        ]
      },
      {
        "label": "User session, immediate parent can vary",
        "nodes": [
          {
            "d": 0,
            "exe": "bash",
            "cmd": "-bash",
            "role": "Illustrative login shell. Depending on the host, a helper can exec a shell in place or go through a login program."
          }
        ]
      }
    ],
    "note": "Tailscale SSH authenticates and serves this session. Ordinary OpenSSH carried across a Tailscale tunnel instead reaches the host's sshd when Tailscale SSH interception is disabled. DERP or peer relays can replace this direct UDP path.",
    "pivot": "Match the tailnet identity to the local Unix user, then inspect tailscaled session logs and shell execution. A peer handshake by itself does not establish a shell.",
    "sources": [
      {
        "title": "Tailscale · SSH port interception and identity",
        "url": "https://tailscale.com/docs/features/tailscale-ssh"
      },
      {
        "title": "Tailscale · Direct and relayed connections",
        "url": "https://tailscale.com/docs/reference/connection-types"
      },
      {
        "title": "Tailscale source · SSH session helper and shell launch",
        "url": "https://github.com/tailscale/tailscale/blob/main/ssh/tailssh/incubator.go"
      }
    ],
    "section": "Network access and consoles",
    "hosts": {
      "client": {
        "name": "ops-82.example",
        "ip": "192.0.2.102"
      },
      "endpoint": {
        "name": "node-tailscale-82.example",
        "ip": "198.51.100.102"
      },
      "relay": {
        "name": "gw-tailscale-82.example",
        "ip": "203.0.113.102"
      }
    },
    "clients": {
      "ssh": "ssh … {target} …",
      "tailscaled": "/usr/sbin/tailscaled …"
    }
  },
  {
    "name": "WireGuard for Windows",
    "group": "VPN connectivity",
    "platform": "Windows",
    "availability": "Optional WireGuard for Windows installation and a configured tunnel",
    "mode": "direct",
    "client": [
      "wireguard.exe"
    ],
    "endpoint": [
      "wireguard.exe",
      "WireGuardTunnel$LabVPN"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "UDP / WireGuard",
        "port": "51820",
        "detail": "Peer initiates a handshake to the Windows peer's configured UDP listening port. 51820 is used for this example and can be changed."
      }
    ],
    "trees": [
      {
        "label": "Existing Windows tunnel service",
        "nodes": [
          {
            "d": 0,
            "exe": "services.exe",
            "cmd": "C:\\Windows\\System32\\services.exe",
            "role": "Windows Service Control Manager."
          },
          {
            "d": 1,
            "exe": "wireguard.exe",
            "cmd": "\"C:\\Program Files\\WireGuard\\wireguard.exe\" /tunnelservice …",
            "role": "An instance for the configured tunnel, here WireGuardTunnel$LabVPN. WireGuardNT handles tunnel packets in the Windows kernel."
          }
        ]
      }
    ],
    "note": "This grants network connectivity. Handshakes and keepalives can occur without interactive use. There is no required child shell or desktop process. WireGuardManager, if present, manages the application and is a separate service.",
    "pivot": "Match peer public key, configured tunnel, observed outer endpoint and latest handshake. To attribute a subsequent login, find a distinct connection to an inner service such as SSH or RDP.",
    "sources": [
      {
        "title": "WireGuard for Windows · Tunnel and manager services",
        "url": "https://git.zx2c4.com/wireguard-windows/about/docs/enterprise.md"
      },
      {
        "title": "WireGuard · UDP transport",
        "url": "https://www.wireguard.com/protocol/"
      },
      {
        "title": "WireGuard · Configured peer and listening-port example",
        "url": "https://www.wireguard.com/"
      },
      {
        "title": "WireGuard for Windows source · Service arguments",
        "url": "https://git.zx2c4.com/wireguard-windows/tree/manager/install.go"
      }
    ],
    "section": "Network access and consoles",
    "hosts": {
      "client": {
        "name": "ops-83.example",
        "ip": "192.0.2.103"
      },
      "endpoint": {
        "name": "srv-wireguard-83.example",
        "ip": "198.51.100.103"
      },
      "relay": {
        "name": "gw-wireguard-83.example",
        "ip": "203.0.113.103"
      }
    },
    "clients": {
      "wireguard.exe": "\"C:\\Program Files\\WireGuard\\wireguard.exe\""
    }
  },
  {
    "name": "OpenVPN Community",
    "group": "VPN connectivity",
    "platform": "Linux",
    "availability": "Optional OpenVPN Community daemon on a Linux VPN gateway and a Windows client",
    "mode": "direct",
    "client": [
      "openvpn-gui.exe",
      "openvpn.exe"
    ],
    "endpoint": [
      "openvpn",
      "systemd"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "UDP / OpenVPN",
        "port": "1194",
        "detail": "Example client-to-VPN-server flow. UDP 1194 is the common default. TCP and alternative port configurations exist."
      }
    ],
    "trees": [
      {
        "label": "Linux VPN gateway service",
        "nodes": [
          {
            "d": 0,
            "exe": "systemd",
            "cmd": "/sbin/init",
            "role": "PID 1 on this example Linux distribution starts the configured system service."
          },
          {
            "d": 1,
            "exe": "openvpn",
            "cmd": "/usr/sbin/openvpn --status /run/openvpn-server/status-lab.log …",
            "role": "Long-lived VPN daemon for this server instance. The example log command line is truncated."
          }
        ]
      }
    ],
    "note": "The Windows tray GUI manages tunnel state. The Linux destination is a VPN gateway. An authenticated VPN client can be assigned a tunnel address without opening a remote shell or starting a new Linux process.",
    "pivot": "Compare the VPN connection log and configured status report for the certificate common name, real address, assigned virtual address and connect time. Use the virtual address to look for subsequent activity at internal destinations.",
    "sources": [
      {
        "title": "OpenVPN · Network and status options",
        "url": "https://build.openvpn.net/man/openvpn-2.6/openvpn.8.html"
      },
      {
        "title": "OpenVPN source · Linux server systemd unit",
        "url": "https://github.com/OpenVPN/openvpn/blob/master/distro/systemd/openvpn-server%40.service.in"
      },
      {
        "title": "OpenVPN · Windows GUI and underlying process",
        "url": "https://github.com/OpenVPN/openvpn-gui"
      }
    ],
    "section": "Network access and consoles",
    "hosts": {
      "client": {
        "name": "ops-84.example",
        "ip": "192.0.2.104"
      },
      "endpoint": {
        "name": "node-openvpn-84.example",
        "ip": "198.51.100.104"
      },
      "relay": {
        "name": "gw-openvpn-84.example",
        "ip": "203.0.113.104"
      }
    },
    "clients": {
      "openvpn-gui.exe": "\"C:\\Program Files\\OpenVPN\\bin\\openvpn-gui.exe\"",
      "openvpn.exe": "\"C:\\Program Files\\OpenVPN\\bin\\openvpn.exe\" …"
    }
  },
  {
    "name": "Dell iDRAC9 virtual console",
    "group": "Hardware console",
    "platform": "iDRAC9 firmware",
    "availability": "Dell PowerEdge management controller with virtual-console support and appropriate licensing",
    "mode": "direct",
    "client": [
      "msedge.exe",
      "chrome.exe"
    ],
    "endpoint": [
      "iDRAC9 controller firmware"
    ],
    "relay": "",
    "flows": [
      {
        "from": "client",
        "to": "endpoint",
        "proto": "TCP / HTTPS",
        "port": "443",
        "detail": "Browser connects to the controller's management address. Dell documents port 443 for the eHTML5 console from iDRAC9 release 6.00.02.00."
      }
    ],
    "trees": [
      {
        "label": "Controller boundary, no host process tree",
        "nodes": [
          {
            "d": 0,
            "exe": "iDRAC9 controller firmware",
            "cmd": "Not applicable. The managed OS has no command line for this connection.",
            "role": "Keyboard, video and mouse terminate at the management controller. The console can show firmware screens before an operating system starts."
          }
        ]
      }
    ],
    "note": "The illustrated host name and IP belong to the iDRAC interface, separate from the server operating system. Older firmware and other console types may use TCP 5900. The host does not need an RDP, SSH or VNC listener for this connection.",
    "pivot": "Use the controller's Lifecycle Log for console authentication and source details where available. A successful web login is distinct from launching a console. Correlate any later guest sign-in separately.",
    "sources": [
      {
        "title": "Dell · iDRAC virtual console ports and preboot troubleshooting",
        "url": "https://www.dell.com/support/kbdoc/en-us/000185549/idrac-virtual-console-troubleshooting"
      },
      {
        "title": "Dell · iDRAC9 user guide and console authentication logging",
        "url": "https://dl.dell.com/topicspdf/idrachalo_en-us.pdf#page=192"
      }
    ],
    "section": "Network access and consoles",
    "hosts": {
      "client": {
        "name": "ops-85.example",
        "ip": "192.0.2.105"
      },
      "endpoint": {
        "name": "node-dell-85.example",
        "ip": "198.51.100.105"
      },
      "relay": {
        "name": "gw-dell-85.example",
        "ip": "203.0.113.105"
      }
    },
    "clients": {
      "msedge.exe": "msedge.exe \"https://{target}/\"",
      "chrome.exe": "chrome.exe \"https://{target}/\""
    }
  }
];
