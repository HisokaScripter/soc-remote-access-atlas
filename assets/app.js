(function () {
  "use strict";
  const root = document.getElementById("soc-remote-atlas");
  const data = ATLAS_PROFILES;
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
  const index=data.map(p=>normalize([p.name,p.section,p.group,p.platform,p.availability,p.relay,p.note,p.pivot,p.client.join(" "),p.endpoint.join(" "),...p.flows.map(f=>f.proto+" "+f.port+" "+f.detail),...p.trees.flatMap(t=>t.nodes.map(n=>n.exe+" "+n.cmd)),...Object.values(p.clients)].join(" ")));
  function filter(speak=true) {
    const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    const matches=data.map((p,i)=>i).filter(i=>(!collection.value||data[i].section===collection.value)&&terms.every(t=>index[i].includes(t)));
    selector.replaceChildren();
    library.replaceChildren();
    let groups=new Map;
    for(const i of matches){let p=data[i],g=groups.get(p.section);if(!g){g=el("optgroup");g.label=p.section;groups.set(p.section,g);selector.append(g);library.append(el("div","lib-group",p.section))}let o=el("option",null,p.name);o.value=i;g.append(o);
      const b=el("button","entry");b.type="button";b.dataset.profile=slugs[i];b.append(el("span","entry-num",String(i+1).padStart(2,"0")),el("span",null,p.name));b.addEventListener("click",()=>choose(i));library.append(b);
    }
    selector.disabled=!matches.length;record.hidden=!matches.length;by("empty").hidden=!!matches.length;
    by("total").textContent=matches.length+" / "+data.length;
    if(!matches.length){if(speak)announce("No matching profile.");return}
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
    const hasrelay=p.flows.some(f=>f.from==="relay"||f.to==="relay");
    r.className="ra-route"+(hasrelay?" with-relay":" direct");
    r.append(device(p,"client"));
    if(hasrelay)r.append(connector(p,"client","relay"),device(p,"relay"),connector(p,"relay","endpoint"));
    else r.append(connector(p,"client","endpoint"));
    r.append(device(p,"endpoint"));
    by("pathcaption").textContent="Arrowheads show connection initiation. Endpoints and IPs are fictional."+(hasrelay&&p.flows.some(f=>f.from==="client"&&f.to==="endpoint"||f.from==="endpoint"&&f.to==="client")?" An additional direct leg is listed below.":"");

  }
  function treeBranch(p,t,wrap,buttons) {
    const branch=el("div","ra-branch");branch.append(el("div","ra-branch-label",t.label));
    const top=el("ul","ra-tree"); branch.append(top);
    let prev=[],levels=[top];
    t.nodes.forEach(n=>{
      if(n.d>0&&!levels[n.d]){levels[n.d]=el("ul");prev[n.d-1].append(levels[n.d]);}
      const li=el("li");const b=processButton(n.exe,n.cmd,n.role,"Endpoint process",p.hosts.endpoint.name);
      li.append(b);levels[n.d].append(li);prev[n.d]=li;prev.length=n.d+1;levels.length=n.d+1;buttons.push({b,n});
    });
    wrap.append(branch);
  }
  function drawSources(p){
    const s=by("sources");s.replaceChildren(el("h3",null,"Operator-side command lines"));
    const list=el("ul","ra-client-list");
    for(let name of p.client){let li=el("li");li.append(el("strong",null,name),el("code",null,cliText(p,name)));list.append(li)}
    s.append(list,el("h3",null,"Endpoint images and service names"),el("p",null,p.endpoint.join(" · ")),el("h3",null,"Profile references"));
    const refs=el("ul","ra-references");
    p.sources.forEach(v=>{const li=el("li"),a=el("a",null,v.title);a.href=v.url;a.target="_blank";a.rel="noopener noreferrer";li.append(a);refs.append(li)});
    s.append(refs);
  }
  function drawFlows(p){
    const wrap=by("flows");wrap.replaceChildren();
    p.flows.forEach((f,j)=>{
      let a=p.hosts[f.from],b=p.hosts[f.to],row=el("div","ra-flow"),detail=el("div","ra-flow-detail");
      detail.append(el("div","ra-flow-label",roleNames[f.from]+" → "+roleNames[f.to]+"  ·  "+f.proto),
       el("code","ra-tuple",a.ip+":"+(51311+current*37+j*5)+" → "+b.ip+":"+f.port),el("p","text-small",f.detail));
      row.append(el("span","ra-step",String(j+1).padStart(2,"0")),detail);wrap.append(row);
    });
  }
  function render(){
    let p=data[current];lastNode=null;hideTip();by("section").textContent=p.section+"  /  "+p.group;
    if(view==="atlas")document.title=p.name+" · Remote access atlas";
    by("copy-fallback").hidden=true;by("share").lastChild.textContent="Copy link";
    for(const b of library.querySelectorAll("[data-profile]")){if(b.dataset.profile===slugs[current])b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")}
    by("name").textContent=p.name;by("availability").textContent=p.platform+"  ·  "+p.availability;
    const hasrelay=p.flows.some(f=>f.from==="relay"||f.to==="relay");
    by("topology").textContent=hasrelay?(p.flows.some(f=>f.to==="endpoint"&&f.from==="relay")?"Gateway to endpoint":"Relayed example"):p.mode==="peer"?"Peer connection":"Direct connection";
    by("targethost").textContent=p.hosts.endpoint.name;drawRoute(p);drawFlows(p);
    let wrap=by("trees"),buttons=[];wrap.replaceChildren();p.trees.forEach(t=>treeBranch(p,t,wrap,buttons));
    let pref=buttons.find(({n})=>p.endpoint.some(e=>e.toLowerCase()===n.exe.toLowerCase())&&!["svchost.exe","services.exe","systemd","system","launchd","sshd"].includes(n.exe.toLowerCase()));
    if(!pref)pref=buttons.find(({n})=>n.d===1)||buttons[0];
    if(pref)inspect(pref.n.exe,pref.n.cmd,pref.n.role,"Endpoint process",p.hosts.endpoint.name,pref.b);
    by("note").textContent=p.note;by("pivot").textContent=p.pivot;drawSources(p);
  }
  function asHash(){return "#profile="+slugs[current]}
  function urlUpdate(replace=false){if(view==="atlas"&&!record.hidden&&location.hash!==asHash())history[replace?"replaceState":"pushState"](null,"",asHash())}
  function choose(i){if(i<0||i>=data.length)return;current=i;selector.value=String(i);render();urlUpdate();announce(data[i].name)}
  function display(next){
    view=next;
    for(const key of ["atlas","practice","guide"]){by(key+"-view").hidden=key!==view;const a=root.querySelector('[data-tab="'+key+'"]');if(key===view)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")}
    document.title=view==="atlas"?data[current].name+" · Remote access atlas":(view==="guide"?"Reading guide":"Practice")+" · Remote access atlas";
  }
  function route(){
    const h=location.hash.slice(1);
    if(h==="practice"||h==="guide"){display(h);return}
    if(h.startsWith("profile=")){
      const i=slugs.indexOf(h.slice(8));
      if(i>=0){current=i;search.value="";collection.value=""}
    }
    display("atlas");filter(false);
    if(h.startsWith("profile=")&&slugs.includes(h.slice(8))) requestAnimationFrame(()=>{
      const chosen=library.querySelector('[aria-current="true"]');
      if(chosen&&library.clientHeight>0){const dy=chosen.getBoundingClientRect().top-library.getBoundingClientRect().top;if(dy<0||dy>library.clientHeight-chosen.offsetHeight)library.scrollTop+=dy-library.clientHeight/3}
    });
  }
  search.addEventListener("input",()=>{filter();urlUpdate(true)});
  collection.addEventListener("change",()=>{filter();urlUpdate(true)});
  selector.addEventListener("change",()=>choose(Number(selector.value)));
  by("reset").addEventListener("click",()=>{search.value="";collection.value="";filter();urlUpdate(true);search.focus()});
  document.querySelector(".skip").addEventListener("click",event=>{event.preventDefault();const target=view==="atlas"?(record.hidden?search:by("name")):by(view+"-view").querySelector("h2");if(!target.hasAttribute("tabindex"))target.setAttribute("tabindex","-1");target.focus();target.scrollIntoView({block:"start"})});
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
  for(const [i,node] of [...root.querySelectorAll(".case-grid details")].entries()){node.className="case-card";node.querySelector("summary").prepend(el("span","case-no","Case "+String(i+1).padStart(2,"0")))}
  filter(false);
  route();
})();
