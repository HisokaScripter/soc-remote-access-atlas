(function () {
  "use strict";
  const root = document.getElementById("soc-remote-atlas");
  const data = ATLAS_PROFILES.concat(ATLAS_MANAGEMENT.map((m,i)=>{
    const parent=m.parent===undefined?(m.platform==="Windows"?"cmd.exe":"bash"):m.parent;
    const toolTag=m.exe.toLowerCase().replace(/\.(exe|com|app)$/,"").replace(/[^a-z0-9]+/g,"-").slice(0,13).replace(/^-+|-+$/g,"")||"mgmt";
    const fixture=toolTag+"-"+String(i+1).padStart(4,"0")+".example";
    const host={name:fixture,ip:"198.51.100."+(1+(i%253))};
    const nodes=parent?[{d:0,exe:parent,cmd:parent,role:parent==="services.exe"?"Windows Service Control Manager in this example. The service can have started earlier.":"One possible local launcher. The actual parent depends on how the tool was opened."}]:[];
    nodes.push({d:nodes.length?1:0,exe:m.treeImage||m.exe,cmd:m.cmd,role:m.role});
    const probe=m.mode==="probe",conditional=m.mode==="client",imageOnly=(!m.mode||m.mode==="local")&&/…$/.test(m.cmd);
    return {name:m.name,section:m.section,group:m.group,platform:m.platform,availability:m.availability,mode:m.mode||"local",client:[m.exe],endpoint:[m.treeImage||m.exe],clients:{[m.exe]:m.cmd},relay:"",hosts:{client:host,endpoint:host,relay:{name:"unspecified",ip:""}},flows:[],trees:[{label:parent?"Example launch on the observed device":"Observed image · parent unspecified",nodes}],note:m.note||m.role,pivot:m.pivot,sources:m.sources,aliases:m.aliases||[],mgmt:m,network:m.network||(imageOnly?"Arguments are omitted in this process excerpt. Check socket, service or audit records before attributing a network connection.":conditional?"Network activity depends on the selected target and configuration. No peer is inferred from this image.":"No network connection is required by the illustrated operation."),probe,imageOnly};
  }));
  const by = k => root.querySelector('[data-id="'+k+'"]');
  const el = (tag, cls, value) => { const n=document.createElement(tag); if(cls)n.className=cls; if(value!=null)n.textContent=value; return n; };
  const roleNames={client:"Operator device",relay:"Gateway / relay",endpoint:"Managed endpoint"};
  const roleIcons={client:"laptop",relay:"cloud",endpoint:"monitor"};
  const search=by("query"), selector=by("list"), record=by("record");
  const offline=true;
  const collection=by("section-filter"), library=by("library");
  const slug=n=>normalize(n).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const slugs=data.map(p=>slug(p.name));
  const groups=[...new Set(data.map(p=>p.section))];
  const canonical={"mmc-exe":"Microsoft Management Console (mmc.exe)","reg-exe":"Registry CLI (reg.exe)"};
  const paired=new Map(ATLAS_SCENARIOS.flatMap(s=>s.profiles.map(name=>[name,s])));
  const reasons=new Map(ATLAS_REVIEW.map(r=>[r.name,r.reason]));
  const gpIndex=data.findIndex(p=>p.name==="GlobalProtect · PanGPS and PanGPA");
  const canonicalKeys=new Map(Object.entries(canonical).map(([k,v])=>[v,k]));
  const pairedOnly=by("paired-only");
  const cmpView=createComparisonView({by,el,deviceIcon,treeBranch,inspect,processButton});
  const activity=createActivityGuide({el,announce,normalize,showTip,hideTip,deviceIcon,data,slugs,paired});
  let modeOwner=-1, explicitMode=null;
  function modeFor(p){return modeOwner===current&&explicitMode?explicitMode:p.mgmt&&paired.get(p.name)?.kind!=="vpn"?"local":"remote"}
  function resetMode(){modeOwner=-1;explicitMode=null}
  const comparisons=[
    ["Microsoft Management Console (mmc.exe)","Services console (services.msc)","Computer Management (compmgmt.msc)","Device Manager (devmgmt.msc)"],
    ["Registry CLI (reg.exe)","Remote Registry"],
    ["Services console (services.msc)","Service Control Manager / sc","PsExec / PSEXESVC"],
    ["WinRM command-line client","Windows Remote Shell / WinRS","PowerShell remoting over WinRM","CIM inventory over WS-Man","WMI inventory over DCOM"],
    ["Event Viewer console (eventvwr.msc)","Event Viewer / Windows Event Utility"],
    ["Remote Desktop Connection / RDP","Remote Desktop via RD Gateway"],
    ["GlobalProtect · PanGPS and PanGPA","GlobalProtect for macOS","GlobalProtect for Linux"],
    ["FortiClient SSL VPN","FortiClient IPsec VPN"],
    ["OpenVPN Community","OpenVPN Connect for Windows"],
    ["SoftEther VPN Client Manager","SoftEther VPN Client for Linux"]
  ];
  const stat=(k,v)=>{const t=by(k);if(t)t.textContent=v};stat("profile-count",data.length.toLocaleString("en-US"));stat("collection-count",groups.length);stat("footer-count",data.length.toLocaleString("en-US"));
  let view="atlas";
  for(const g of groups){const o=el("option",null,g);o.value=g;collection.append(o)}
  let current=0, lastNode=null;
  const tip=offline?el("div","ra-floating-command"):null;
  function hideTip(){if(tip)tip.hidden=true}
  function showTip(b,cmd){
    if(!tip)return;
    tip.textContent=cmd;tip.hidden=false;
    const a=b.getBoundingClientRect(),t=tip.getBoundingClientRect();
    tip.style.left=Math.max(6,Math.min(a.left,document.documentElement.clientWidth-t.width-6))+"px";
    tip.style.top=(a.top>=t.height+8?a.top-t.height-6:Math.min(window.innerHeight-t.height-5,a.bottom+6))+"px";
  }
  if(tip){tip.hidden=true;tip.setAttribute("aria-hidden","true");root.append(tip);window.addEventListener("scroll",hideTip,{passive:true});window.addEventListener("resize",hideTip);document.addEventListener("keydown",e=>{if(e.key==="Escape")hideTip()})}
  function announce(msg){by("announce").textContent=msg}
  function normalize(s){return (s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"")}
  const index=data.map(p=>normalize([p.name,p.section,p.group,p.platform,p.availability,p.relay,p.note,p.pivot,p.network||"",(p.aliases||[]).join(" "),p.client.join(" "),p.endpoint.join(" "),...p.flows.map(f=>f.proto+" "+f.port+" "+f.detail),...p.trees.flatMap(t=>t.nodes.map(n=>n.exe+" "+n.cmd)),...Object.values(p.clients)].join(" ")));
  let limit=100;
  for(const [i,p] of data.entries()){
    const s=paired.get(p.name);if(!s)continue;
    const terms=[s.title,s.wireLabel,s.kind==="vpn"?"vpn tunnel":""];
    for(const m of [s.local,s.remote])terms.push(m.command,m.after,m.note,m.pivot,...m.traffic.map(f=>f.label+" "+f.detail),...m.operator.concat(m.endpoint).map(n=>n.exe+" "+(n.service||"")));
    index[i]+=" "+normalize(terms.join(" "));
  }
  function filter(speak=true) {
    const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    activity.suggest(search.value);
    const vpnFilter=terms.length===1&&terms[0]==="vpn"&&pairedOnly.checked;
    const matches=data.map((p,i)=>i).filter(i=>(!pairedOnly.checked||paired.has(data[i].name))&&(!vpnFilter||paired.get(data[i].name)?.kind==="vpn")&&(!collection.value||data[i].section===collection.value)&&terms.every(t=>index[i].includes(t)));
    if(terms.length){const needle=terms.join(" ");const priority=i=>{const p=data[i];if(i===gpIndex&&/^(vpn|global ?protect|pangps(?:\.exe|\/gpa|\/pangpa)?|pangpa(?:\.exe)?)$/.test(needle))return -1;if(Object.values(canonical).includes(p.name)&&p.mgmt.exe.toLowerCase()===needle)return 0;if(p.mgmt&&(p.mgmt.exe.toLowerCase()===needle||(p.aliases||[]).some(a=>normalize(a)===needle)))return 1;if(normalize(p.name).includes(needle))return 2;return 3};matches.sort((a,b)=>priority(a)-priority(b));}
    if(matches.length&&(!matches.includes(current)||speak&&terms.length)){if(current!==matches[0])resetMode();current=matches[0]}
    selector.replaceChildren();
    library.replaceChildren();
    const optgroups=new Map,librarygroups=new Map,opts=document.createDocumentFragment(),lib=document.createDocumentFragment();
    for(const [j,i] of matches.entries()){let p=data[i],g=optgroups.get(p.section);if(!g){g=el("optgroup");g.label=p.section;optgroups.set(p.section,g);opts.append(g)}let o=el("option",null,p.name);o.value=i;g.append(o);
      if(j>=limit&&i!==current)continue;
      let lg=librarygroups.get(p.section);if(!lg){lg=el("div");lg.append(el("div","lib-group",p.section));librarygroups.set(p.section,lg);lib.append(lg)}
      const b=el("button","entry");b.type="button";b.dataset.profile=slugs[i];b.append(el("span","entry-num",String(i+1).padStart(2,"0")),el("span",null,p.name));b.addEventListener("click",()=>choose(i));lg.append(b);
    }
    selector.append(opts);library.append(lib);
    if(matches.length>limit){const b=el("button","entry library-more","Show next "+Math.min(100,matches.length-limit)+" profiles");b.type="button";b.addEventListener("click",()=>{const t=library.scrollTop;limit+=100;filter(false);library.scrollTop=t});library.append(b)}
    selector.disabled=!matches.length;record.hidden=!matches.length;by("empty").hidden=!!matches.length;
    by("total").textContent=matches.length+" / "+data.length;
    if(!matches.length){activity.alternatives(search.value);if(speak)announce(by("empty").querySelector("h2").textContent);return}
    if(!matches.includes(current))current=matches[0];
    selector.value=current; render();
    if(speak)announce(matches.length+" matching profiles. Showing "+data[current].name);
  }
  function cliText(p,k) {
    return (p.clients[k]||k).replaceAll("{target}",p.hosts.endpoint.name).replaceAll("{relay}",p.hosts.relay.name).replaceAll("{client}",p.hosts.client.name);
  }
  function deviceIcon(k){
    const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 68 52");svg.setAttribute("aria-hidden","true");svg.classList.add("device-icon");
    const outlines={
      client:[["rect",{x:12,y:8,width:44,height:31,rx:3}],["path",{d:"M8 39h52l4 5H4z M18 14h32v19H18z"}],["path",{d:"m23 20 3 3-3 3m7 0h7",class:"device-signal"}]],
      relay:[["path",{d:"M17 36h32a10 10 0 0 0 1-20 14 14 0 0 0-27-1 11 11 0 0 0-6 21z"}],["path",{d:"M25 25h18m-5-4 5 4-5 4",class:"device-signal"}]],
      endpoint:[["rect",{x:13,y:7,width:42,height:17,rx:3}],["rect",{x:13,y:28,width:42,height:17,rx:3}],["path",{d:"M20 15h13m-13 21h13",class:"device-signal"}],["circle",{cx:47,cy:15,r:1.6,class:"device-dot"}],["circle",{cx:47,cy:36,r:1.6,class:"device-dot"}]]
    };
    for(const [tag,attrs] of outlines[k]){const elem=document.createElementNS(ns,tag);for(const [name,v] of Object.entries(attrs))elem.setAttribute(name,v);svg.append(elem)}
    return svg;
  }
  function inspect(exe,cmd,desc,where,h,button) {
    if(lastNode&&lastNode!==button)lastNode.removeAttribute("data-current");
    lastNode=button;if(button)button.setAttribute("data-current","true");
    let box=by("inspect");box.replaceChildren();
    let label=el("div","ra-overline",where+"  /  "+h), cap=el("div","ra-inspect-caption","Example command line or process title"), line=el("code","ra-command",cmd),role=el("p",null,desc);
    box.append(label,cap,line,role);
  }
  function processButton(exe,cmd,desc,where,h) {
    const b=el("button","btn btn-ghost ra-proc");b.type="button";b.append(el("code",null,exe));b.setAttribute("data-tooltip",cmd);
    b.setAttribute("aria-label",exe+". "+where+". Example: "+cmd+". "+desc);
    const show=()=>{inspect(exe,cmd,desc,where,h,b);showTip(b,cmd)};
    b.addEventListener("mouseenter",show);b.addEventListener("focus",show);b.addEventListener("click",show);b.addEventListener("mouseleave",hideTip);b.addEventListener("blur",hideTip);return b;
  }
  function device(p,k) {
    const host=p.hosts[k],d=el("div","ra-device"),obj=el("div","ra-object");
    const ic=deviceIcon(k);
    obj.append(ic,el("span","ra-overline",roleNames[k]));
    d.append(obj,el("strong","ra-host",host.name),el("code","ra-ip",host.ip));
    if(k==="relay")d.append(el("span","ra-sub",p.relay));
    if(k==="endpoint")d.append(el("span","ra-sub",p.platform));
    if(k==="client"){
      let name=p.client[0],c=cliText(p,name);
      d.append(processButton(name,c,"Operator-side example for "+p.name+". Client-side evidence alone does not establish that the endpoint accepted a session.","Operator process",host.name));
    }
    return d;
  }
  function connector(p,a,b){
    const ab=p.flows.filter(f=>(f.from===a&&f.to===b)||(f.from===b&&f.to===a));
    const forward=ab.some(f=>f.from===a),back=ab.some(f=>f.from===b);
    const c=el("div","ra-connector"),line=el("span","ra-shaft "+(forward&&back?"both":back?"back":"forward"));
    line.setAttribute("aria-hidden","true");c.append(line);
    let ports=[...new Set(ab.map(f=>f.proto.split(/[\s/]/)[0]+" "+f.port))];
    c.append(el("span","ra-port",ports.join(" · ")));
    c.setAttribute("aria-label",ab.map(f=>roleNames[f.from]+" to "+roleNames[f.to]+" "+f.proto+" "+f.port).join(". "));
    return c;
  }
  function drawRoute(p){
    const r=by("route");r.replaceChildren();
    if(p.mgmt){
      r.className="ra-route local-route";let h=p.hosts.endpoint;const d=el("div","ra-device"),o=el("div","ra-object");o.append(deviceIcon("client"),el("span","ra-overline","Observed device"));d.append(o,el("strong","ra-host",h.name),el("code","ra-ip",h.ip));
      const a=el("div","local-object");a.append(el("span","ra-overline","Tool / entry point"),el("strong",null,p.mgmt.exe),el("span",null,p.mgmt.aliases?.filter(x=>/\.(msc|cpl|vbs)$/i.test(x)).slice(0,2).join(" · ")||p.platform));r.append(d,a);
      if(p.probe){const dns=p.mgmt.probe==="dns",n=el("div","ra-device"),obj=el("div","ra-object");obj.append(deviceIcon("endpoint"),el("span","ra-overline","Diagnostic destination"));n.append(obj,el("strong","ra-host",dns?"dns-53.example":"probe-40.example"),el("code","ra-ip",dns?"192.0.2.53":"192.0.2.40"),el("span","ra-sub",dns?"DNS resolver":"ICMP test host"));const arrow=el("span","probe-arrow","→");arrow.setAttribute("aria-label","Probe sent to");r.append(arrow,n)}
      by("pathcaption").textContent=p.mode==="client"?"Client-side view. The remote peer and service depend on the management configuration.":p.probe?"The network probe is separate from remote administration. Addresses are fictional.":"Single-device example. The address identifies the host. It is not evidence of network traffic.";return;
    }
    const hasrelay=p.flows.some(f=>f.from==="relay"||f.to==="relay");
    r.className="ra-route"+(hasrelay?" with-relay":" direct");
    r.append(device(p,"client"));
    if(hasrelay)r.append(connector(p,"client","relay"),device(p,"relay"),connector(p,"relay","endpoint"));
    else r.append(connector(p,"client","endpoint"));
    r.append(device(p,"endpoint"));
    by("pathcaption").textContent="Arrowheads show connection initiation. Endpoints and IPs are fictional."+(hasrelay&&p.flows.some(f=>f.from==="client"&&f.to==="endpoint"||f.from==="endpoint"&&f.to==="client")?" An additional direct leg is listed below.":"");

  }
  function treeBranch(p,t,wrap,buttons,where="Endpoint process",host=p.hosts.endpoint.name) {
    const branch=el("div","ra-branch");branch.append(el("div","ra-branch-label",t.label));
    const top=el("ul","ra-tree"); branch.append(top);
    let prev=[],levels=[top];
    t.nodes.forEach(n=>{
      if(n.d>0&&!levels[n.d]){levels[n.d]=el("ul");prev[n.d-1].append(levels[n.d]);}
      const li=el("li");const b=processButton(n.exe,n.cmd,n.role,where,host);
      li.append(b);if(n.service)li.append(el("span","process-service",n.service));levels[n.d].append(li);prev[n.d]=li;prev.length=n.d+1;levels.length=n.d+1;buttons.push({b,n,where,host});
    });
    wrap.append(branch);
  }
  function drawSources(p){
    const s=by("sources");s.replaceChildren(el("h3",null,"Operator-side command lines"));
    if(p.mgmt)s.firstElementChild.textContent="Example on the observed device";
    const list=el("ul","ra-client-list");
    for(let name of p.client){let li=el("li");li.append(el("strong",null,name),el("code",null,cliText(p,name)));list.append(li)}
    s.append(list,el("h3",null,"Endpoint images and service names"),el("p",null,p.endpoint.join(" · ")),el("h3",null,"Profile references"));
    if(p.mgmt&&p.aliases.length){const h=el("h3",null,"Related names, commands or documents"),v=el("p",null,p.aliases.join(" · "));s.insertBefore(h,s.lastElementChild);s.insertBefore(v,s.lastElementChild)}
    const refs=el("ul","ra-references");
    p.sources.forEach(v=>{const li=el("li"),a=el("a",null,v.title);a.href=v.url;a.target="_blank";a.rel="noopener noreferrer";li.append(a);refs.append(li)});
    s.append(refs);
  }
  function drawFlows(p){
    const wrap=by("flows");wrap.replaceChildren();
    if(p.mgmt){wrap.append(el("p","context-text",p.network));if(p.probe){const target=p.mgmt.probe==="dns"?"192.0.2.53:53":"192.0.2.40";wrap.append(el("code","ra-tuple",p.hosts.endpoint.ip+(p.mgmt.probe==="dns"?":53001":"")+" → "+target+" · "+(p.mgmt.probe==="dns"?"UDP / DNS":"IPv4 / ICMP")))}return}
    p.flows.forEach((f,j)=>{
      let a=p.hosts[f.from],b=p.hosts[f.to],row=el("div","ra-flow"),detail=el("div","ra-flow-detail");
      detail.append(el("div","ra-flow-label",roleNames[f.from]+" → "+roleNames[f.to]+"  ·  "+f.proto),
       el("code","ra-tuple",a.ip+":"+(51311+current*37+j*5)+" → "+b.ip+":"+f.port),el("p","text-small",f.detail));
      row.append(el("span","ra-step",String(j+1).padStart(2,"0")),detail);wrap.append(row);
    });
  }
  function render(){
    let p=data[current];lastNode=null;hideTip();by("section").textContent=p.section+"  /  "+p.group;
    if(view==="atlas")document.title=p.name+" · Management and remote access atlas";
    by("copy-fallback").hidden=true;by("share").lastChild.textContent="Copy link";
    for(const b of library.querySelectorAll("[data-profile]")){if(b.dataset.profile===slugs[current])b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")}
    by("name").textContent=p.name;by("availability").textContent=p.platform+"  ·  "+p.availability;
    const scenario=paired.get(p.name);
    activity.fromProfile(p,scenario);
    by("why-single").hidden=!!scenario||!reasons.has(p.name);by("why-single").open=false;
    by("single-reason").textContent=reasons.get(p.name)||"";
    by("comparison").hidden=!scenario;
    if(scenario){
      const mode=modeFor(p);cmpView.render(p,scenario,mode);
      if(view==="atlas")document.title=p.name+" · "+(mode==="local"?"Local":"Remote")+" · Management and remote access atlas";
      drawRelated(p);return;
    }
    by("trees").classList.remove("comparison-trees");
    const hasrelay=p.flows.some(f=>f.from==="relay"||f.to==="relay");
    by("topology").textContent=hasrelay?(p.flows.some(f=>f.to==="endpoint"&&f.from==="relay")?"Gateway to endpoint":"Relayed example"):p.mode==="peer"?"Peer connection":"Direct connection";
    if(p.mgmt)by("topology").textContent=p.mode==="client"?"Configuration dependent":p.probe?"Network diagnostic":p.imageOnly?"Image observed":"Local operation";
    document.getElementById("map-title").textContent=p.mgmt?"Execution context":"Connection path";
    document.querySelector(".map-eyebrow").textContent=p.mgmt?"FIG. 01  /  CONTEXT":"FIG. 01  /  NETWORK";
    document.getElementById("tree-title").textContent=p.mgmt?"Local process tree":"Endpoint process tree";
    by("tree-hint").textContent=p.mgmt?"Hover, focus or tap an entry for its command line. Indentation shows one possible local launch. Scripts and wrappers can appear under an interpreter, and several tools can share one process image.":"Hover, focus or tap a process to inspect its command line. Indentation shows its local parent.";
    document.getElementById("net-title").textContent=p.mgmt?"Network interpretation":"Network observations";
    by("net-badge").textContent=p.mgmt?(p.probe?"Synthetic probe":"Evidence boundary"):"Synthetic events";
    by("targethost").textContent=p.hosts.endpoint.name;drawRoute(p);drawFlows(p);
    let wrap=by("trees"),buttons=[];wrap.replaceChildren();p.trees.forEach(t=>treeBranch(p,t,wrap,buttons));
    let pref=buttons.find(({n})=>p.endpoint.some(e=>e.toLowerCase()===n.exe.toLowerCase())&&!["svchost.exe","services.exe","systemd","system","launchd","sshd"].includes(n.exe.toLowerCase()));
    if(!pref)pref=buttons.find(({n})=>n.d===1)||buttons[0];
    if(pref)inspect(pref.n.exe,pref.n.cmd,pref.n.role,"Endpoint process",p.hosts.endpoint.name,pref.b);
    by("note").textContent=p.note;by("pivot").textContent=p.pivot;drawSources(p);
    drawRelated(p);
  }
  function drawRelated(p){
    const related=by("related"), peers=[...new Set(comparisons.filter(g=>g.includes(p.name)).flat())].filter(n=>n!==p.name);
    related.hidden=!peers.length;related.replaceChildren();if(peers.length){related.append(el("strong",null,"Compare with"));for(const n of peers){const link=el("a",null,n);link.href="#profile="+slug(n);related.append(link)}}
  }
  function asHash(){const p=data[current];return "#profile="+(canonicalKeys.get(p.name)||slugs[current])+(paired.has(p.name)?"&mode="+modeFor(p):"")}
  function urlUpdate(replace=false){if(view==="atlas"&&!record.hidden&&location.hash!==asHash())history[replace?"replaceState":"pushState"](null,"",asHash())}
  function choose(i){if(i<0||i>=data.length)return;if(current!==i)resetMode();current=i;selector.value=String(i);render();urlUpdate();announce(data[i].name)}
  function display(next){
    view=next;
    hideTip();root.querySelector(".page-intro").hidden=view==="activity";
    for(const key of ["atlas","activity","practice","guide"]){by(key+"-view").hidden=key!==view;const a=root.querySelector('[data-tab="'+key+'"]');if(key===view)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")}
    if(view==="activity"){activity.route(location.hash.slice(1));return}
    const p=data[current],m=paired.has(p.name)?modeFor(p):null;
    document.title=view==="atlas"?p.name+(m?(m==="remote"?" · Remote":" · Local"):"")+" · Management and remote access atlas":(view==="guide"?"Reading guide":"Practice")+" · Management and remote access atlas";
  }
  function route(){
    const h=location.hash.slice(1);
    if(activity.accepts(h)){display("activity");return}
    if(h==="practice"||h==="guide"){display(h);return}
    if(h==="vpn"){resetMode();search.value="vpn";collection.value="";pairedOnly.checked=true;current=gpIndex;display("atlas");filter(false);announce("Showing VPN clients and tunnels.");return}
    if(h==="comparisons"){resetMode();search.value="";collection.value="";pairedOnly.checked=true;current=data.findIndex(p=>p.name===canonical["mmc-exe"]);display("atlas");filter(false);announce("Showing profiles with local and remote examples.");return}
    const params=new URLSearchParams(h),key=params.get("profile");
    if(h.startsWith("profile=")){
      const i=Object.hasOwn(canonical,key)?data.findIndex(p=>p.name===canonical[key]):slugs.indexOf(key);
      if(i>=0){current=i;search.value="";collection.value="";pairedOnly.checked=false;resetMode();const m=params.get("mode");if(paired.has(data[i].name)&&(m==="local"||m==="remote")){modeOwner=i;explicitMode=m}}
    }
    display("atlas");filter(false);
    if(key&&(slugs.includes(key)||Object.hasOwn(canonical,key))) requestAnimationFrame(()=>{
      const chosen=library.querySelector('[aria-current="true"]');
      if(chosen&&library.clientHeight>0){const dy=chosen.getBoundingClientRect().top-library.getBoundingClientRect().top;if(dy<0||dy>library.clientHeight-chosen.offsetHeight)library.scrollTop+=dy-library.clientHeight/3}
    });
  }
  search.addEventListener("input",()=>{limit=100;filter();urlUpdate(true)});
  collection.addEventListener("change",()=>{limit=100;filter();urlUpdate(true)});
  pairedOnly.addEventListener("change",()=>{limit=100;filter();urlUpdate(true)});
  for(const m of ["local","remote"])by("mode-"+m).addEventListener("click",()=>{if(!paired.has(data[current].name)||m===modeFor(data[current]))return;modeOwner=current;explicitMode=m;render();urlUpdate();announce((m==="local"?"Local":"Remote")+" example. Command line, process trees and network observations updated.")});
  selector.addEventListener("change",()=>choose(Number(selector.value)));
  by("reset").addEventListener("click",()=>{search.value="";collection.value="";pairedOnly.checked=false;filter();urlUpdate(true);search.focus()});
  document.querySelector(".skip").addEventListener("click",event=>{event.preventDefault();const target=view==="activity"?activity.focusTarget():view==="atlas"?(record.hidden?search:by("name")):by(view+"-view").querySelector("h2");if(!target.hasAttribute("tabindex"))target.setAttribute("tabindex","-1");target.focus();target.scrollIntoView({block:"start"})});
  for(const a of root.querySelectorAll("[data-tab]"))a.addEventListener("click",event=>{
    event.preventDefault();const next=a.dataset.tab;
    const h=next==="atlas"?(record.hidden?"#atlas":asHash()):"#"+next;
    if(location.hash!==h)history.pushState(null,"",h);display(next);window.scrollTo({top:0});
  });
  by("share").addEventListener("click",async()=>{
    const u=new URL(location.href);u.hash=asHash();const txt=u.href;
    try{await navigator.clipboard.writeText(txt);if(location.hash!==asHash())urlUpdate(true);by("share").lastChild.textContent="Link copied";announce("Profile link copied.")}
    catch{by("copy-fallback").hidden=false;const field=document.getElementById("share-url");field.value=txt;field.focus();field.select();announce("Select and copy the profile link.")}
  });
  window.addEventListener("hashchange",route);
  root.addEventListener("click",e=>{
    const link=e.target.closest('a[href^="#"]');
    if(link&&activity.accepts(link.hash.slice(1))&&!link.dataset.tab&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      e.preventDefault();if(location.hash!==link.hash)history.pushState(null,"",link.hash);route();
      if(link.closest("#act-modes")||link.hash==="#activity")window.scrollTo({top:0});
      else if(link.closest("#act-list")){if(document.getElementById("act-detail").getBoundingClientRect().top<0)document.getElementById("act-detail").scrollIntoView({block:"start"})}
      else{const h=activity.focusTarget();h.focus({preventScroll:true});h.scrollIntoView({block:"start"})}
      return;
    }
    if(link&&["#comparisons","#vpn"].includes(link.hash)&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();if(location.hash!==link.hash)history.pushState(null,"",link.hash);route();pairedOnly.focus({preventScroll:true});pairedOnly.scrollIntoView({block:"nearest"});return}
    if(!link||!link.hash.startsWith("#profile=")||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();if(location.hash!==link.hash)history.pushState(null,"",link.hash);route();
    requestAnimationFrame(()=>{const h=by("name");h.focus({preventScroll:true});h.scrollIntoView({block:"start"})});
  });
  for(const [i,node] of [...root.querySelectorAll(".case-grid details")].entries()){node.className="case-card";node.querySelector("summary").prepend(el("span","case-no","Case "+String(i+1).padStart(2,"0")))}
  filter(false);
  route();
})();
