/* Device, process and network evidence for a selected operation. */
"use strict";
function createComparisonView({by,el,deviceIcon,treeBranch,inspect,processButton}) {
  const title=(id,value)=>{document.getElementById(id).textContent=value};
  function hostCard(host,icon,label,subtitle,node){
    const box=el("div","ra-device"),head=el("div","ra-object");
    head.append(deviceIcon(icon),el("span","ra-overline",label));
    box.append(head,el("strong","ra-host",host.name),el("code","ra-ip",host.ip),el("span","ra-sub",subtitle));
    if(node)box.append(processButton(node.exe,node.cmd,node.role,label,host.name));
    return box;
  }
  function route(s,remote,m){
    const r=by("route");r.replaceChildren();
    const vpn=s.kind==="vpn",reverse=s.direction==="reverse";
    const operator=(remote&&m.operator.find(n=>n.exe===s.mapProcess&&n.service))||m.operator.find(n=>n.exe===s.mapProcess)||m.operator.find(n=>n.cmd===m.command)||m.operator.at(-1);
    if(remote){
      r.className="ra-route "+(s.relay?"with-relay":"direct")+" compare-route";
      function path(back,from,to){
        const wire=el("div","ra-connector"),arrow=el("span","ra-shaft "+(back?"back":"forward"));
        arrow.setAttribute("aria-hidden","true");wire.append(arrow,el("span","ra-port",s.wireLabel));
        wire.setAttribute("aria-label","Connection initiated from "+from.name+" to "+to.name);return wire;
      }
      r.append(hostCard(s.client,"client",vpn?"VPN client":"Operator device",vpn?"Client-side component":"Client tool",operator));
      if(s.relay)r.append(path(false,s.client,s.relay),hostCard(s.relay,"relay","Relay","Session broker"),path(true,s.target,s.relay));
      else r.append(path(reverse,reverse?s.target:s.client,reverse?s.client:s.target));
      r.append(hostCard(s.target,"endpoint",vpn?"Gateway / peer":"Remote device",s.appliance?"Service role shown":m.endpoint.at(-1)?.service||"Remote component",m.endpoint.at(-1)));
    }else{
      r.className="ra-route compare-local";
      r.append(hostCard(s.client,"client",vpn?"Local VPN client":"Local device",vpn?"Client activity":"Runs the tool",operator),el("p","compare-map-note",vpn?"A running client alone cannot establish that the tunnel is up.":"The selected resource or service is on this computer."));
    }
    by("pathcaption").textContent=remote?(s.relay?"Both endpoints connect out to the relay.":reverse?"The remote agent initiates the connection back to the controller.":"The arrow indicates the illustrated connection direction.")+" Hostnames, addresses and example sessions are fictional.":vpn?"Local view shows client activity without assuming a tunnel. Background checks and sign-in traffic may still appear.":"One device is the primary target. Local sockets, loopback and independent background connections may still be visible.";
  }
  function trees(s,m,remote){
    const wrap=by("trees"),buttons=[];wrap.replaceChildren();wrap.classList.add("comparison-trees");
    const branches=(nodes,host,kind,where)=>{
      if(!nodes.length)return;
      const block=el("div","comparison-branch"),head=el("div","comparison-branch-head");
      head.append(el("strong",null,kind),el("code",null,host.name));block.append(head);
      treeBranch({}, {label:where,nodes},block,buttons,kind+" process",host.name);
      wrap.append(block);
    };
    branches(m.operator,s.client,s.kind==="vpn"?"VPN client":"Operator",s.kind==="vpn"?"Client processes and services":"Example client launch");
    const clientEnd=buttons.length;
    if(m.endpoint.length)branches(m.endpoint,remote?s.target:s.client,remote?(s.kind==="vpn"?"Gateway / peer":"Destination"):"Local component",remote&&s.appliance?"Service role · executable unconfirmed":"Process or service context");
    const selected=buttons.find(({n})=>n.cmd===m.command)||buttons[Math.max(0,clientEnd-1)];
    if(selected)inspect(selected.n.exe,selected.n.cmd,selected.n.role,selected.where,selected.host,selected.b);
    by("targethost").textContent=remote?(s.relay?"2 devices + relay":"2 devices"):"1 device";
    by("tree-hint").textContent=remote?"Each branch belongs to the host named above it. A service can already be running when the request arrives. Hover, tap or focus a process for its command line.":"All branches are on the same host. Hover, tap or focus a process for its command line and role.";
  }
  function traffic(m){
    const list=by("flows");list.replaceChildren();
    m.traffic.forEach((f,i)=>{
      const r=el("div","ra-flow"),b=el("div","ra-flow-detail");
      b.append(el("div","ra-flow-label",f.label));
      if(f.tuple)b.append(el("code","ra-tuple",f.tuple));
      b.append(el("p","text-small",f.detail));r.append(el("span","ra-step",String(i+1).padStart(2,"0")),b);list.append(r);
    });
  }
  function references(p,s){
    const box=by("sources"),refs=el("ul","ra-references"),distinct=new Set();
    box.replaceChildren(el("h3",null,"Scenario and profile references"));
    for(const source of [...s.sources,...p.sources]){
      if(distinct.has(source.url))continue;distinct.add(source.url);
      const li=el("li"),a=el("a",null,source.title);a.href=source.url;a.rel="noopener noreferrer";a.target="_blank";li.append(a);refs.append(li);
    }
    box.append(refs);
    if(p.aliases?.length)box.append(el("h3",null,"Related names, commands or documents"),el("p",null,p.aliases.join(" · ")));
    if(p.mgmt?.vpn)return;
    const catalog=el("details","original-example");catalog.append(el("summary",null,"Original catalog example"),el("p",null,"The original example has its own devices and may illustrate a different action."),el("p",null,p.note));
    for(const key of p.client){
      const c=(p.clients[key]||key).replaceAll("{target}",p.hosts.endpoint.name).replaceAll("{relay}",p.hosts.relay.name).replaceAll("{client}",p.hosts.client.name);
      catalog.append(el("code",null,c));
    }
    for(const branch of p.trees){catalog.append(el("h3",null,branch.label));for(const n of branch.nodes)catalog.append(el("code",null,"  ".repeat(n.d)+n.cmd));}
    if(p.network)catalog.append(el("p",null,p.network));
    for(const f of p.flows)catalog.append(el("p",null,f.proto+" · "+f.port+" — "+f.detail));
    catalog.append(el("p",null,p.pivot));box.append(catalog);
  }
  function render(p,s,mode){
    const remote=mode==="remote",m=s[mode],name=remote?"Remote":"Local",vpn=s.kind==="vpn";
    by("comparison-kind").textContent=vpn?"VPN · CLIENT STATE / ESTABLISHED TUNNEL":"LOCAL / REMOTE COMPARISON";
    const both=by("both");if(both.dataset.scenario!==s.id){both.open=false;both.dataset.scenario=s.id}
    by("comparison-title").textContent=s.title;
    for(const key of ["local","remote"])by("mode-"+key).setAttribute("aria-pressed",String(key===mode));
    by("comparison-label").textContent=(vpn?(remote?"Connected example":"Client only"):name+" example")+" · command on "+s.client.name;
    by("comparison-command").textContent=m.command;
    by("comparison-after").textContent=m.after||"";by("comparison-after").hidden=!m.after;
    const pair=by("comparison-pair");pair.replaceChildren();
    for(const key of ["local","remote"]){
      const other=s[key],box=el("div","pair-cell");
      box.append(el("strong","example-label",key==="local"?"Local":"Remote"),el("code",null,other.command));
      if(other.after)box.append(el("p",null,other.after));
      const showNodes=(caption,nodes)=>{if(!nodes.length)return;box.append(el("strong","example-label",caption),el("code","mini-tree",nodes.map(n=>"  ".repeat(n.d)+(n.d?"└ ":"")+n.exe+(n.service?" · "+n.service:"")).join("\n")))};
      showNodes(s.client.name,other.operator);showNodes(key==="remote"?s.target.name:"Same device",other.endpoint);
      box.append(el("strong","example-label","Network"));
      for(const row of other.traffic){box.append(el("span","mini-label",row.label));if(row.tuple)box.append(el("code","mini-tuple",row.tuple));box.append(el("p",null,row.detail))}
      pair.append(box);
    }
    title("map-title",remote?"Connection path":"Execution on one device");
    document.querySelector(".map-eyebrow").textContent=remote?"FIG. 01  /  NETWORK":"FIG. 01  /  CONTEXT";
    by("topology").textContent=vpn?(remote?"Tunnel / peer session":"Client only"):remote?(s.relay?"Via relay":"Direct connection"):"Local operation";
    title("tree-title",remote?"Processes on each device":"Local process tree");
    title("net-title",remote?"Network observations":"Local network expectations");
    by("net-badge").textContent=remote?"Example traffic":"Local context";
    route(s,remote,m);trees(s,m,remote);traffic(m);
    by("note").textContent=m.note;by("pivot").textContent=m.pivot;references(p,s);
  }
  return {render};
}
