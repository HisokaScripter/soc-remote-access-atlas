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
    if(remote){
      r.className="ra-route direct compare-route";
      const wire=el("div","ra-connector"),arrow=el("span","ra-shaft forward");
      arrow.setAttribute("aria-hidden","true");wire.append(arrow,el("span","ra-port",s.wireLabel));
      wire.setAttribute("aria-label","Connection initiated from "+s.client.name+" to "+s.target.name);
      r.append(hostCard(s.client,"client","Operator device","Runs the client tool",m.operator.at(-1)),wire,hostCard(s.target,"endpoint","Managed device",m.endpoint.at(-1)?.service||"Handles the request",m.endpoint.at(-1)));
    }else{
      r.className="ra-route compare-local";
      r.append(hostCard(s.client,"client","Operator and managed device","Runs the local query",m.operator.at(-1)),el("p","compare-map-note","The tool and the resource it reads are on this computer."));
    }
    by("pathcaption").textContent=remote?"The arrow shows who initiates the request. Both devices can send data over the connection. Hostnames and addresses are fictional.":"One device. The IP identifies the host used in this example. The query itself needs no traffic to another computer.";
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
    branches(m.operator,s.client,"Operator","Example client launch");
    const clientEnd=buttons.length;
    if(m.endpoint.length)branches(m.endpoint,remote?s.target:s.client,remote?"Destination":"Local service","Service-side context");
    const selected=buttons[Math.max(0,clientEnd-1)];
    if(selected)inspect(selected.n.exe,selected.n.cmd,selected.n.role,selected.where,selected.host,selected.b);
    by("targethost").textContent=remote?"2 devices":"1 device";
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
    const remote=mode==="remote",m=s[mode],name=remote?"Remote":"Local";
    const both=by("both");if(both.dataset.scenario!==s.id){both.open=false;both.dataset.scenario=s.id}
    by("comparison-title").textContent=s.title;
    for(const key of ["local","remote"])by("mode-"+key).setAttribute("aria-pressed",String(key===mode));
    by("comparison-label").textContent=name+" example · command on "+s.client.name;
    by("comparison-command").textContent=m.command;
    by("comparison-after").textContent=m.after||"";by("comparison-after").hidden=!m.after;
    const pair=by("comparison-pair");pair.replaceChildren();
    for(const key of ["local","remote"]){
      const other=s[key],box=el("div","pair-cell");
      box.append(el("strong","example-label",key==="local"?"Local":"Remote"),el("code",null,other.command));
      if(other.after)box.append(el("p",null,other.after));pair.append(box);
    }
    title("map-title",remote?"Connection path":"Execution on one device");
    document.querySelector(".map-eyebrow").textContent=remote?"FIG. 01  /  NETWORK":"FIG. 01  /  CONTEXT";
    by("topology").textContent=remote?"Direct connection":"Local operation";
    title("tree-title",remote?"Processes on each device":"Local process tree");
    title("net-title",remote?"Network observations":"Local network expectations");
    by("net-badge").textContent=remote?"Example traffic":"Local query";
    route(s,remote,m);trees(s,m,remote);traffic(m);
    by("note").textContent=m.note;by("pivot").textContent=m.pivot;references(p,s);
  }
  return {render};
}
