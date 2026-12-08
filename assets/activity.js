/* Two-way index of end-user activities and the components that participate. */
"use strict";
function createActivityGuide({el,announce,normalize,showTip,hideTip,deviceIcon,data,slugs,paired}){
  const $=s=>document.getElementById("act-"+s);
  const A=ATLAS_ACTIONS,S=ATLAS_SERVICES;
  const unique=xs=>[...new Set(xs)];
  const key=s=>normalize(s).trim(), imageKey=s=>key(s).split(/[\\/]/).pop();
  const services=new Map(S.map(s=>[key(s.name),s])),images=new Map(),profiles=new Map();
  const actionBy=new Map(A.map(a=>[a.id,a]));
  function register(image,a,s){
    if(!image)return;
    const k=key(image);
    if(!images.has(k))images.set(k,{name:image,actions:new Set(),services:new Set()});
    const p=images.get(k);
    if(a)p.actions.add(a);
    if(s)p.services.add(s);
  }
  for(const a of A)for(const [image] of a.steps)register(image,a);
  for(const s of S)register(s.image,null,s);
  for(const [i,p] of data.entries()){
    for(const n of [p.mgmt?.exe,...p.client,...p.endpoint]){
      if(!n||!images.has(key(n)))continue;
      const k=key(n);if(!profiles.has(k))profiles.set(k,[]);
      if(!profiles.get(k).includes(i))profiles.get(k).push(i);
    }
  }
  const parts=[...images.values()].sort((a,b)=>a.name.localeCompare(b.name));
  const catalog={action:A,process:parts,service:S};
  const modes={activity:"action",processes:"process",services:"service"};
  const starts={action:"win-domain-sign-in",process:"explorer.exe",service:"Spooler"};
  const workday=[
    ["win-startup","Which components can predate every interactive user?","Session Manager and wininit initialize the system. The Service Control Manager and LSASS can be present before anyone signs in."],
    ["win-domain-sign-in","Where would you look for both sides of a Kerberos sign-in?","Correlate the workstation’s interactive logon with the domain controller’s ticket request by account, client and time. A new shell is additional context."],
    ["win-startup-app","Does a new desktop process prove that someone clicked its icon?","A startup entry or sign-in task can launch it automatically. Match the executable and arguments to the registered startup source."],
    ["connect-globalprotect","Which observation distinguishes an open VPN app from a working tunnel?","Match connected status to the gateway session, assigned address and time. A local agent connection or portal lookup can occur while disconnected."],
    ["outlook-open-word","Does Outlook have to be the direct parent of Word?","File associations, brokers and an existing Word instance can change the process tree. Match the message and attachment to the temporary file and Word’s open event."],
    ["word-protected-view","What would show that a user went beyond viewing a document?","Check the document’s trust state and downstream actions, such as an edit or a save. Opening a document does not establish that active content ran."],
    ["teams-join-call","How would you distinguish a call from Teams background traffic?","Correlate meeting participation and the media interval with endpoint or network activity. A running client and HTTPS traffic are insufficient."],
    ["onedrive-hydrate","Why might a file read cause a download?","An online-only file can be a placeholder. The sync client may fetch its contents for an app or a preview handler."],
    ["open-smb-share","Why might a file server show no new Explorer process?","The client browses the folder. The existing SMB server handles requests. Check the account, share, path, access result and time on that server."],
    ["insert-usb-storage","Which event would be needed to show a copy onto a USB drive?","Map the device to its volume during the mount interval, then find a destination write and match it to the source. Arrival alone shows no file transfer."],
    ["print-shared-document","Does a queued job prove paper came out?","Separate job submission from server processing and printer completion. Correlate the job owner, printer and time across systems."],
    ["win-lock","What can keep working when the workstation is locked?","A lock keeps the session alive. Existing sync clients, services and transfers can keep working while the user is away."],
    ["win-unlock","How does returning to a session differ from a new sign-in?","Look for an unlock in the same session and an existing shell. Compare lock and unlock events with a fresh interactive logon."],
    ["win-sign-out","How do you avoid attributing later activity to someone who signed out?","Bound the user session by its logoff records. Separate service accounts, other sessions and jobs that continued after that interval."]
  ];
  function lesson(a){
    const dest=$("lesson"),step=workday.findIndex(r=>r[0]===a.id);
    if(step<0||new URLSearchParams(location.hash.slice(1)).get("study")!=="workday")return;
    const item=workday[step],nav=el("nav","act-lesson-nav");
    dest.hidden=false;dest.replaceChildren();
    const move=(i,t)=>{const l=link("action",workday[i][0],t);l.href=l.hash+"&study=workday";return l};
    if(step)nav.append(move(step-1,"← Previous"));
    nav.append(link("action",a.id,"Leave walkthrough"));
    if(step+1<workday.length)nav.append(move(step+1,"Next →"));
    else nav.append(move(0,"Start again"));
    dest.append(el("div","eyebrow","Follow a workday  /  "+(step+1)+" of "+workday.length),
      el("h3",null,item[1]),box("details",null,el("summary",null,"Check your answer"),el("p",null,item[2])),nav);
  }
  const stateNames={start:"Starts here",resident:"Already running",reuse:"Starts or reuses",optional:"Conditional"};
  const types={system:"System service",user:"Per-user service",server:"Server role",application:"Installed software",linux:"systemd unit",mac:"macOS process"};
  const search=$("search"),group=$("group"),list=$("list"),sel=$("select"),body=$("body"),related=$("related");
  let mode="",pick=null,visible=[],treeMode=false;
  const id=p=>p.id||p.name,title=p=>p.title||p.name;
  const url=(type,n)=>"#"+type+"="+encodeURIComponent(n);
  function link(type,n,label,cls){
    const a=el("a",cls,label||n);a.href=url(type,n);return a;
  }
  const box=(tag,cls,...items)=>{const b=el(tag,cls);b.append(...items);return b};
  const section=(title,...nodes)=>box("section","act-box",el("h3",null,title),...nodes);
  const hint=t=>el("p","act-hint",t);
  function labels(p){
    if(p.group)return [p.group];
    const os=[...p.actions].map(a=>{
      if(/\.exe$/i.test(p.name))return "Windows";
      const nodes=a.steps.filter(s=>key(s[0])===key(p.name));
      if(nodes.some(s=>/linux/i.test(s[6]||"")))return "Linux";
      if(nodes.every(s=>s[6]==="Operator device")&&a.platform.endsWith(" target"))return "Client";
      if(nodes.some(s=>s[6]==="Gateway or peer")&&p.name==="openvpn")return "Linux";
      return /macOS/i.test(a.platform)?"macOS":/linux/i.test(a.platform)?"Linux":"Windows";
    });
    for(const s of p.services)os.push(s.kind==="linux"?"Linux":s.kind==="mac"?"macOS":"Windows");
    return unique(os);
  }
  const searchMap=new Map();
  for(const a of A)searchMap.set(a,key([a.title,a.group,a.platform,a.summary,...a.steps.flat(),a.network,a.evidence,a.caution,...a.aliases].join(" ")));
  for(const s of S)searchMap.set(s,key([s.name,s.display,s.group,s.role,s.image,types[s.kind]].join(" ")));
  for(const p of parts)searchMap.set(p,key([p.name,...labels(p),...[...p.services].flatMap(s=>[s.name,s.display]),...[...p.actions].map(a=>a.title)].join(" ")));
  function clean(q){
    const x=key(q),short=imageKey(q);
    if(images.has(short))return short;
    const template=x.replace(/_[0-9a-f]{3,}$/,"");
    if(services.get(template)?.kind==="user")return template;
    return x;
  }
  function matches(type,raw,cat=""){
    const q=clean(raw),words=q.split(/\s+/).filter(Boolean);
    const results=catalog[type].filter(p=>(!cat||labels(p).includes(cat))&&words.every(w=>searchMap.get(p).includes(w)));
    if(q){
      function rank(p){
        const name=key(title(p));
        if(q===name||q===key(p.display||""))return 0;
        if(name.startsWith(q))return 1;
        if(name.includes(q))return 2;
        if(p.steps?.some(s=>key(s[0])===q||key(s[1])===q))return 3;
        return 4;
      }
      results.sort((a,b)=>rank(a)-rank(b));
    }
    return results;
  }
  function suggest(raw){
    const hit=$("hit"),q=clean(raw);hit.hidden=true;hit.replaceChildren();
    if(q.length<2)return;
    for(const type of ["process","service","action"]){
      const opts=matches(type,q);
      if(!opts.length)continue;
      const a=opts[0],exact=key(title(a))===q;
      if(type!=="action"&&!exact&&opts.length>4)continue;
      const label=type==="action"?opts.length+" user action"+(opts.length===1?"":"s"):type==="service"?"Service · "+a.name:"Process · "+a.name;
      const l=link(type,id(a),label+" ↗");
      if(!exact)l.href=l.hash+"&find="+encodeURIComponent(raw.trim());
      hit.append(l);hit.hidden=false;
    }
  }
  function alternatives(raw){
    const q=clean(raw),panel=$("suggestions"),empty=panel.parentElement;
    const other=q.length>1?matches("action",q):[];
    const s=services.get(q),p=images.get(q);
    panel.replaceChildren();panel.hidden=!(other.length||p||s);
    empty.querySelector("h2").textContent=panel.hidden?"No matching profiles":"Found in User actions";
    empty.querySelector("p").textContent=panel.hidden?"Try an executable without its path, a service name, or a port number.":"No matching tool profiles with these filters. Explore the related processes, services and activities below.";
    if(p)panel.append(link("process",p.name,"Look up "+p.name+" →","act-match"));
    if(s)panel.append(link("service",s.name,s.display+" · "+s.name,"act-match"));
    for(const a of other.slice(0,5)){
      panel.append(box("div","act-suggestion",link("action",a.id,a.title),hint(a.summary)));
    }
    if(other.length>5){
      const l=link("action",other[0].id,"Browse all "+other.length+" matching actions →");l.href=l.hash+"&find="+encodeURIComponent(raw);panel.append(l);
    }
  }
  function fromProfile(p,s){
    const panel=$("inspect");panel.replaceChildren();panel.hidden=true;
    const ns=new Set([p.mgmt?.exe,...p.client,...p.endpoint,s?.mapProcess].filter(Boolean).map(key));
    const direct=A.filter(a=>a.profile===p.name);
    const hits=A.filter(a=>a.steps.some(r=>ns.has(key(r[0]))&&!["svchost.exe","services.exe","systemd","system","lsass.exe","launchd","explorer.exe"].includes(key(r[0]))));
    const examples=(direct.length?direct:hits).slice(0,4);
    if(!examples.length)return;
    panel.append(el("strong",null,"User actions"),...examples.map(a=>link("action",a.id,a.title)));panel.hidden=false;
  }
  const sourceMap={
    task:["Microsoft · List process and service mappings","https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tasklist"],
    query:["Microsoft · Service properties and process ID","https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-service"],
    host:["Microsoft · Shared and isolated service hosts","https://learn.microsoft.com/en-us/windows/application-management/svchost-service-refactoring"],
    creation:["Microsoft · Process creation event 4688","https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4688"],
    svc:["Microsoft · Service installation event 4697","https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4697"]
  };
  function sources(refs,note){
    const links=$("links"),ul=el("ul","ra-references");
    const seen=new Set();
    for(const [label,url] of refs){
      if(seen.has(url))continue;seen.add(url);
      const a=el("a",null,label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";ul.append(box("li",null,a));
    }
    links.replaceChildren(hint(note),ul);$("sources").open=false;
  }
  function more(heading,links){
    if(!links.length)return;
    related.hidden=false;
    const l=el("div","act-linkset");l.append(...links);
    related.append(el("h3",null,heading));
    if(links.length>12){
      const rest=el("details");rest.append(el("summary",null,"Browse all "+links.length+" entries"),l);related.append(rest);
    }else related.append(l);
  }
  function actionLinks(actions){more("Actions to compare",actions.map(a=>link("action",a.id,a.title)))}
  function profileLinks(names,primary){
    const idx=data.findIndex(p=>p.name===primary);
    const ids=idx>=0?[idx]:unique(names.flatMap(n=>profiles.get(key(n))||[]));
    const links=ids.map(i=>link("profile",slugs[i],data[i].name));
    more("Tool profiles in the atlas",links);
  }
  function commands(target,example){
    if(!example)return;
    const code=el("code","act-example",example);target.append(code);
  }
  function stepLink(n,cmd){
    const l=link("process",n,n,"act-image");
    const excerpt=cmd||n+" · image only, no launch arguments assumed";
    l.setAttribute("aria-label","Explore "+n+(cmd?". Example command or process title "+cmd:". Image only"));
    for(const e of ["mouseenter","focus"])l.addEventListener(e,()=>showTip(l,excerpt));
    for(const e of ["mouseleave","blur"])l.addEventListener(e,hideTip);
    return l;
  }
  function svcLink(s){
    const id=clean(s);return services.has(id)?link("service",services.get(id).name,s,"act-service"):el("span","act-service",s);
  }
  function renderAction(a){
    lesson(a);
    $("category").textContent=a.group+"  /  "+a.platform;
    $("summary").textContent=a.summary;
    const stack=el("div","act-columns"),panel=el("section","act-box act-path"),right=el("div","act-side");
    const header=box("div","act-section-head",el("h3",null,"What runs"));
    const tabs=el("div","act-switch");
    const timeline=el("ol","act-stages");timeline.id="act-steps";
    const tree=el("div","act-tree"),legend=hint("");
    function show(useTree){
      treeMode=useTree;tree.hidden=!treeMode;timeline.hidden=treeMode;
      [...tabs.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(Boolean(i)===treeMode)));
      legend.textContent=treeMode?"Indented branches show possible parent and child relationships on each device. Unconnected roots have no confirmed parent here.":"Steps can overlap. Only a listed parent suggests which process launched a child.";
    }
    ["Sequence","Parent tree"].forEach((t,i)=>{const b=el("button",null,t);b.type="button";b.onclick=()=>show(Boolean(i));tabs.append(b)});
    header.append(tabs);panel.append(header,legend,timeline,tree);
    const hosts=new Map();
    a.steps.forEach(([exe,svc,state,parent,cmd,role,host="User device"],i)=>{
      const li=el("li","act-step"),head=el("div","act-step-head");
      const num=el("span","act-number",String(i+1).padStart(2,"0"));
      head.append(stepLink(exe,cmd));if(svc)head.append(svcLink(svc));
      head.append(el("span","act-state state-"+state,stateNames[state]));
      li.append(num,head);
      const sub=el("div","act-where",host);
      if(parent)sub.append(" · Parent ",el("code",null,parent));
      li.append(sub,el("p",null,role));commands(li,cmd);
      timeline.append(li);
      if(!hosts.has(host))hosts.set(host,[]);hosts.get(host).push([exe,svc,parent,cmd,state]);
    });
    for(const [host,rows] of hosts){
      const h=box("h4","act-host",deviceIcon(host==="User device"?"client":"endpoint"),el("span",null,host));tree.append(h);
      const ul=el("ul","act-roots");tree.append(ul);
      const previous=new Map(),missing=new Map();
      function branch(root,label){
        let entry=root.querySelector(":scope > ul");
        if(!entry){entry=el("ul");root.append(entry)}
        const li=box("li",null,label);entry.append(li);return li;
      }
      for(const [exe,svc,parent,cmd,state] of rows){
        const cell=box("div","act-leaf",stepLink(exe,cmd));
        if(svc)cell.append(svcLink(svc));
        cell.append(el("small",null,stateNames[state]));
        let item;
        if(parent){
          const pk=key(parent);
          let root=previous.get(pk)||missing.get(pk);
          if(!root){root=box("li",null,el("code","act-known",parent));ul.append(root);missing.set(pk,root)}
          item=branch(root,cell);
        }else{item=box("li",null,cell);ul.append(item)}
        // Browser workers of the same image are siblings under the main instance.
        if(!previous.has(key(exe))||key(parent)!==key(exe))previous.set(key(exe),item);
      }
    }
    show(treeMode);
    const signals=[["network","Network activity",a.network],["evidence","How to verify it",a.evidence],["caution","What it can’t prove",a.caution]];
    for(const [k,t,x] of signals){
      const p=el("p",null,x);p.id="act-"+k;
      const area=section(t,p);area.classList.add("act-"+k);
      if(k==="network"){
        const sig=box("div","act-signal",deviceIcon("client"),el("span",null,"Connection evidence"));
        if(a.legs?.length){
          const relay=a.legs.some(r=>r[0]==="relay"||r[1]==="relay");
          const out=a.legs.some(r=>r[0]==="endpoint"&&r[1]==="relay");
          const vpn=a.group==="VPN clients & tunnels";
          const icon=(k,name)=>box("span","act-hop",deviceIcon(k),el("span",null,name));
          sig.replaceChildren(icon("client",vpn?"Client":"Operator"),el("span",null,"→"));
          if(relay)sig.append(icon("relay","Relay"),el("span",null,out?"←":"→"));
          sig.append(icon("endpoint",vpn?"Peer":"Target"));
        }else if(hosts.size>1){
          sig.replaceChildren(...[...hosts.keys()].map((h,i)=>box("span","act-hop",deviceIcon(i?"endpoint":"client"),el("span",null,h))));
        }
        area.prepend(sig);
        if(a.profile){const i=data.findIndex(p=>p.name===a.profile);if(i>=0)area.append(link("profile",slugs[i],"Open full device diagram ↗","act-map-link"))}
      }
      right.append(area);
    }
    stack.append(panel,right);body.append(stack);
    const peers=A.filter(x=>x!==a&&x.group===a.group);
    const common=x=>x.steps.filter(s=>a.steps.some(y=>s[0]===y[0]&&s[1]===y[1])).length;
    peers.sort((x,y)=>common(y)-common(x));
    actionLinks(peers.slice(0,4));
    const focusNames=a.steps.map(s=>s[0]).filter(n=>!["explorer.exe","svchost.exe","services.exe","lsass.exe","System","systemd","launchd"].includes(n));
    profileLinks(focusNames,a.profile);
    sources(a.refs,"This is an illustrative sequence. Processes can be reused or restarted, and commands may be abbreviated. Confirm the actual parent, user and start time on the observed device.");
  }
  function renderProcess(p){
    const actions=[...p.actions],ss=[...p.services],nm=key(p.name);
    const observed=actions.flatMap(a=>a.steps.filter(s=>key(s[0])===nm).map(step=>({a,step})));
    $("category").textContent="Process  /  "+labels(p).join(" · ");
    const special={"svchost.exe":"Windows runs many services inside this host. Identify the service name and PID at the event time to narrow down the cause.","explorer.exe":"The Windows desktop shell handles folders, the taskbar and file associations. It can launch programs, route an activation request or process a file without starting another image.","lsass.exe":"Windows handles local security and authentication here. Match the account, logon type and authentication package to the session that actually requested access.","services.exe":"The Windows Service Control Manager starts and tracks services. Its appearance as parent identifies the launcher. Check who requested the operation separately.","system":"This label represents kernel and driver activity in the Windows examples. Use the file, device or protocol records to identify the initiating client.","systemd":"Linux can run a system manager and separate managers for individual users. Check the UID and unit cgroup to distinguish them.","launchd":"macOS uses both system and per-user launch contexts. Check the job label and bootstrap domain before assigning a session."};
    special["sfc.exe"]="Check the full path, signer and product. Cisco Secure Endpoint and the Windows System File Checker can both appear as sfc.exe. The illustrated sensor observations apply to Cisco’s installed component.";
    $("summary").textContent=special[nm]||observed[0]?.step[5]||ss[0].role;
    const parents=unique(observed.map(r=>r.step[3]).filter(Boolean));
    const states=unique(observed.map(r=>stateNames[r.step[2]]));
    const facts=el("div","act-facts");
    for(const [cap,val] of [["Actions",actions.length],["Service mappings",ss.length],["Observed states",states.join(" · ")||"Check service state"]])facts.append(box("div",null,el("span",null,cap),el("strong",null,String(val))));
    body.append(facts);
    if(parents.length)body.append(section("Possible parents",box("div","act-linkset",...parents.map(n=>images.has(key(n))?link("process",images.get(key(n)).name,n):el("code",null,n))),hint("Examples from the actions below. Check the parent’s start time and session before drawing a conclusion.")));
    if(ss.length){
      const items=el("div","act-linkset");
      const draw=q=>{const rows=ss.filter(s=>!q||searchMap.get(s).includes(key(q)));items.replaceChildren(...rows.map(s=>link("service",s.name,s.name)));if(!rows.length)items.append(hint("No service names match."))};
      const block=section("Services in this host",hint("A registered service may be stopped. These associations come from example configurations."));draw("");
      if(ss.length>14){
        const input=el("input","act-narrow");input.type="search";input.placeholder="Filter "+ss.length+" service mappings";input.setAttribute("aria-label",input.placeholder);input.oninput=()=>draw(input.value);block.append(input);
        const d=box("details",null,el("summary",null,"Show service names"),items);input.addEventListener("input",()=>{d.open=true});block.append(d);
      }else block.append(items);
      body.append(block);
    }
    if(observed.length){
      const cards=el("div","act-reverse");
      for(const a of actions){
        const details=observed.filter(x=>x.a===a);
        const card=box("section","act-role",el("div","eyebrow",a.group),link("action",a.id,a.title));
        for(const {step} of details){
          card.append(el("small",null,[step[6]||"User device",step[1],stateNames[step[2]]].filter(Boolean).join(" · ")),el("p",null,step[5]));
          commands(card,step[4]);
        }
        cards.append(card);
      }
      const sectionTitle=section("Which actions involve this process?");
      if(actions.length>6){
        const input=el("input","act-narrow"),results=hint(actions.length+" actions");
        input.id="act-narrow-actions";input.type="search";input.placeholder="Filter by action, service or event ID";
        input.setAttribute("aria-label","Filter actions involving "+p.name);
        results.setAttribute("aria-live","polite");
        input.oninput=()=>{
          const words=clean(input.value).split(/\s+/).filter(Boolean);
          let count=0;
          for(const [i,card] of [...cards.children].entries()){
            card.hidden=!words.every(w=>searchMap.get(actions[i]).includes(w));
            if(!card.hidden)count++;
          }
          results.textContent=count+" of "+actions.length+" actions";
        };
        sectionTitle.append(input,results);
      }
      sectionTitle.append(cards);body.append(sectionTitle);
    }
    body.append(section("Check the instance",el("p",null,"Compare the full image path and publisher with the expected package. Join its start time, user, session, parent and arguments to the relevant file or connection. A process can be shared, and a PID can be reused.")));
    profileLinks([p.name]);
    sources([...actions.flatMap(a=>a.refs),...ss.flatMap(s=>s.refs),...(labels(p).includes("Windows")?[sourceMap.creation,sourceMap.task]:[])],"The index includes the images in the illustrated actions and service examples. Each linked action describes a possible context for the image.");
  }
  function renderService(s){
    const per=s.kind==="user",linux=s.kind==="linux",mac=s.kind==="mac";
    const seen=A.filter(a=>a.steps.some(st=>mac?a.platform.startsWith("macOS")&&st[0]===s.image:key(st[1])===key(s.name)));
    $("category").textContent=s.group+"  /  "+types[s.kind];
    $("summary").textContent=s.role;
    if(linux||mac){
      const how=section(linux?"Inspect the unit":"Inspect the process");
      how.append(el("p",null,s.display),box("p",null,"Example image · ",link("process",s.image,s.image,"act-image")));
      if(linux){
        const u=["ssh-agent.service","training-clock.service"].includes(s.name)?" --user":"";
        commands(how,"systemctl"+u+" show "+s.name+" -p ActiveState -p MainPID -p FragmentPath");
        commands(how,"journalctl"+u+" -u "+s.name+" -b");
        how.append(hint("These read-only examples assume systemd. Unit aliases, session UIDs and journal access vary. A completed one-shot service can have no current main PID."));
      }else{
        commands(how,"ps -axo user,pid,ppid,comm");
        how.append(hint("Use Activity Monitor or the process list to identify the account and instance. Filter Console by time and process. The image name can differ from the launchd job label."));
      }
      body.append(how,section("What to check",el("p",null,seen[0].evidence)),section("Attribution limits",el("p",null,seen[0].caution)));
      actionLinks(seen);profileLinks([s.image]);
      sources([...s.refs,...(linux?[["Debian · systemctl","https://manpages.debian.org/trixie/systemd/systemctl.1.en.html"],["Debian · journalctl","https://manpages.debian.org/trixie/systemd/journalctl.1.en.html"]]:[["Apple · Activity Monitor","https://support.apple.com/guide/activity-monitor/welcome/mac"],["Apple · Console","https://support.apple.com/guide/console/find-log-messages-and-activities-cnslbf30b61a/mac"]])],"Names and launch contexts reflect the illustrated configuration. Services can predate the user session.");
      return;
    }
    const ss=section("Service identity");
    const fields=el("dl","act-identity");
    const field=(label,val)=>fields.append(el("dt",null,label),box("dd",null,val));
    field("Display name",s.display);field("Short name",el("code",null,s.name));
    field("Example image",s.image?link("process",s.image,s.image,"act-image"):"Verify on the device");
    if(per)field("Instance example",el("code",null,s.name+"_4a2f1"));
    ss.append(fields,hint(per?"Windows creates per-user instances from a service template. The suffix varies by logon session. Use the full instance name when correlating a PID.":s.kind==="server"?"This role requires a corresponding server configuration. Confirm which machine accepted the request.":s.kind==="application"?"This service is installed with the relevant product. Its location and behavior depend on the installed version.":"Feature availability and startup behavior vary across Windows editions, configurations and builds."));
    body.append(ss);
    const read=section("Match it to a running process",el("p",null,"On the computer being investigated, use these read-only examples to compare the service name with its current PID and image."));
    commands(read,'Get-CimInstance Win32_Service -Filter "Name '+(per?"LIKE '"+s.name+"[_]%'":"= '"+s.name+"'")+'" | Select-Object Name, State, ProcessId, PathName');
    commands(read,'tasklist.exe /svc /fi "PID eq 4321"');
    read.append(hint("4321 is an example. Substitute the observed PID. A stopped service can report PID 0. A current snapshot cannot establish which service handled an earlier request."));
    body.append(read);
    if(seen.length)actionLinks(seen);
    body.append(section("Was a person involved?",el("p",null,"Compare the System log’s Service Control Manager events to the calling client, session, task or policy refresh. Security 4697, when audited, records installation. A later start or existing service instance has a different meaning.")));
    if(s.image)profileLinks([s.image]);
    sources([...s.refs,sourceMap.query,sourceMap.task,sourceMap.host,sourceMap.svc],s.origin==="sample"?"The image is a Windows system binary observed for this service on one reference installation. Confirm the mapping on your own build.":"The linked service references describe the function. A host is shown only when an example mapping is available. Verify the current image and service account locally.");
  }
  function render(){
    hideTip();const p=pick;
    $("lesson").hidden=true;$("lesson").replaceChildren();
    $("detail").hidden=!p;$("empty").hidden=!!p;$("copy").textContent="Copy link";$("fallback").hidden=true;
    if(!p){
      const suggestions=$("empty").querySelector("div");suggestions.replaceChildren();
      for(const type of Object.keys(catalog).filter(k=>k!==mode)){
        const result=matches(type,search.value)[0];if(result)suggestions.append(link(type,id(result),"Try "+type+" · "+title(result)));
      }
      document.title="No matches · SOC fieldguide";return;
    }
    const t=title(p);
    $("title").textContent=t;document.title=t+" · User actions · SOC fieldguide";
    body.replaceChildren();related.replaceChildren();related.hidden=true;
    ({action:renderAction,process:renderProcess,service:renderService})[mode](p);
    sel.value=id(p);
    for(const b of list.querySelectorAll("[aria-current]"))b.removeAttribute("aria-current");
    const chosen=list.querySelector('[data-idx="'+visible.indexOf(p)+'"]');
    if(chosen){
      chosen.setAttribute("aria-current","true");
      if(chosen.offsetTop-list.scrollTop<0||chosen.offsetTop+chosen.offsetHeight-list.scrollTop>list.clientHeight)list.scrollTop=Math.max(0,chosen.offsetTop-list.clientHeight/3);
    }
    announce(t);
  }
  function populate(wanted){
    visible=matches(mode,search.value,group.value);
    pick=visible.includes(wanted)?wanted:visible[0];
    const options=document.createDocumentFragment(),links=document.createDocumentFragment();
    let last="";
    for(const [i,p] of visible.entries()){
      options.append(new Option(title(p),id(p)));
      const g=mode==="action"?p.group:title(p)[0].toUpperCase();
      if(g!==last&&!search.value){links.append(el("div","lib-group",g));last=g}
      const l=link(mode,id(p),title(p),"entry");l.dataset.idx=i;
      if(mode==="service")l.append(el("small",null,p.display));
      links.append(l);
    }
    list.replaceChildren(links);sel.replaceChildren(options);sel.disabled=!visible.length;
    $("count").textContent=visible.length+" of "+catalog[mode].length;
    render();
  }
  function filter(){
    if(location.hash.includes("study=workday"))history.replaceState(null,"","#activity");
    populate();
    if(pick)history.replaceState(null,"",url(mode,id(pick)));
  }
  function change(type){
    mode=type;search.value="";group.replaceChildren(new Option(mode==="process"?"All platforms":"All categories",""));
    const groups=unique(catalog[mode].flatMap(labels));
    for(const g of groups)group.append(new Option(g,g));
    $("search-label").textContent={action:"Find an action",process:"Find a process",service:"Find a service or daemon"}[mode];
    search.placeholder={action:"Action, process, event ID…",process:"Image, path or action…",service:"Name, suffix or image…"}[mode];
    group.labels[0].textContent=mode==="process"?"Platform":"Category";
    for(const l of $("modes").children){if(modes[l.hash.slice(1)]===mode)l.setAttribute("aria-current","page");else l.removeAttribute("aria-current")}
  }
  function route(h){
    const params=new URLSearchParams(h),type=Object.hasOwn(modes,h)?modes[h]:h.split("=")[0];
    const name=params.get(type)||starts[type],target=type==="action"?actionBy.get(key(name)):type==="process"?images.get(imageKey(name)):services.get(clean(name));
    if(type!==mode||Object.hasOwn(modes,h)||params.has("find")||!visible.includes(target)){
      change(type);search.value=params.get("find")||"";populate(target);
    }else{pick=target;render()}
  }
  for(const l of $("modes").children)l.querySelector("strong").textContent=catalog[modes[l.hash.slice(1)]].length;
  search.addEventListener("input",filter);group.addEventListener("change",filter);
  $("reset").onclick=()=>{change(mode);filter();search.focus()};
  sel.onchange=()=>{const n=visible.find(p=>id(p)===sel.value);if(n){pick=n;history.pushState(null,"",url(mode,id(n)));render()}};
  $("copy").onclick=async()=>{
    if(!pick)return;
    const u=new URL(location.href);u.hash=url(mode,id(pick));
    if(!$("lesson").hidden)u.hash+="&study=workday";
    try{await navigator.clipboard.writeText(u.href);$("copy").textContent="Link copied";announce("Link copied")}
    catch{$("fallback").hidden=false;$("fallback").value=u.href;$("fallback").select();announce("Copy the selected link.")}
  };
  return {route,suggest,alternatives,fromProfile,focusTarget:()=>$("detail").hidden?search:!$("lesson").hidden?$("lesson"):$("title"),accepts:h=>Object.hasOwn(modes,h)||/^(action|process|service)=/.test(h)};
}
