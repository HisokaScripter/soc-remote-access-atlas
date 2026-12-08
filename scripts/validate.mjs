#!/usr/bin/env node
// Run from any directory with Node 18+. Default checks are offline and read-only.
// Pass --check-urls to also request every distinct external reference.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isIP } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = p => readFileSync(path.join(root, p), 'utf8').replace(/^\uFEFF/, '');
const check = (ok, message) => assert.ok(ok, message);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const string = v => typeof v === 'string' && Boolean(v.trim());
const fields = (obj, keys, where) => {
  check(obj && typeof obj === 'object' && !Array.isArray(obj), where + ': expected object');
  for (const key of keys.split(' ')) check(string(obj[key]), where + ': missing text for ' + key);
};
const list = (arr, where) => { check(Array.isArray(arr) && arr.length > 0, where + ': expected nonempty list'); return arr; };
const unique = (arr, where) => check(new Set(arr).size === arr.length, where + ': duplicate value');
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sha = s => createHash('sha256').update(s).digest('hex');
const sourceUrls = new Set(), allLinks = new Set();
const summary = { nodes: 0, flows: 0, probes: 0, scriptImages: 0 };
const flags = process.argv.slice(2);
check(flags.every(f => f === '--check-urls'), 'Usage: node scripts/validate.mjs [--check-urls]');

// Accept a JSON array literal only. Do not execute catalog files to read their data.
function loadFile(file, variable) {
  const source = read(file);
  const match = source.match(new RegExp('^\\s*(?://[^\\n]*\\n\\s*)*const\\s+' + variable + '\\s*=\\s*(\\[[\\s\\S]*\\])\\s*;?\\s*$'));
  check(match, file + ': expected a single declaration for ' + variable);
  return list(JSON.parse(match[1]), file);
}
const remote = loadFile('assets/profiles.js', 'ATLAS_PROFILES');
const management = loadFile('assets/management.js', 'ATLAS_MANAGEMENT');
const all = remote.concat(management), byName = new Map(all.map(p => [p.name, p]));
check(byName.size === all.length, 'Profile names must be unique');

function publicLink(raw, where) {
  check(string(raw) && !/[\s\\]/.test(raw), where + ': malformed reference URL: ' + raw);
  let u; try { u = new URL(raw); } catch { throw Error(where + ': malformed URL ' + raw); }
  check(/^https?:$/.test(u.protocol) && u.hostname.includes('.') && !u.username && !u.password, where + ': invalid reference ' + raw);
  allLinks.add(raw);
}
for (const p of all) {
  fields(p, 'name group section platform availability pivot', p.name || 'profile');
  check(slug(p.name), 'Empty permalink for ' + p.name);
  const urls = list(p.sources, p.name + '/sources').map(s => {
    fields(s, 'title url', p.name + '/source'); publicLink(s.url, p.name); sourceUrls.add(s.url); return s.url;
  });
  unique(urls, p.name + '/sources');
}
const ids = all.map(p => slug(p.name)); unique(ids, 'Profile permalinks');
const remoteIDs = new Set(remote.map(p => slug(p.name))), managedNames = new Set(management.map(p => p.name));
// Existing public permalinks. Additions may appear anywhere in either dataset.
const releaseIDs = `psexec-psexesvc winrm-command-line-client windows-remote-shell-winrs powershell-remoting-over-winrm cim-inventory-over-ws-man wmi-inventory-over-dcom remote-desktop-connection-rdp remote-desktop-via-rd-gateway microsoft-quick-assist microsoft-intune-remote-help configuration-manager-remote-control service-control-manager-sc task-scheduler-remote-management remote-registry event-viewer-windows-event-utility smb-file-share-access windows-remote-assistance-msra windows-admin-center-gateway hyper-v-virtual-machine-connection teamviewer-host anydesk connectwise-screenconnect splashtop-streamer splashtop-sos beyondtrust-remote-support-attended-client logmein-central-pro logmein-resolve-goto-resolve chrome-remote-desktop-unattended-host rustdesk-self-hosted-relay realvnc-connect-direct tightvnc ultravnc radmin-server-3 remote-utilities-host dameware-mini-remote-control meshcentral n-able-take-control zoho-assist-unattended-access remotepc isl-online-alwayson simplehelp-remote-access kaseya-vsa-live-connect manageengine-endpoint-central-remote-control atera-splashtop-integration dwservice-installed-agent openssh-interactive-shell putty-and-plink-over-ssh windows-openssh-server powershell-remoting-over-ssh sftp-clients-and-winscp openssh-scp-file-copy rsync-over-ssh rsync-daemon mosh-mobile-terminal xrdp-with-an-xorg-desktop gnome-remote-desktop tigervnc-virtual-desktop tigervnc-shared-physical-display macos-screen-sharing apple-remote-desktop-management cockpit-web-console apache-guacamole-ssh-gateway x2go-desktop-over-ssh samba-smb-file-server dropbear-ssh amazon-dcv-virtual-desktop nomachine-nx-desktop legacy-telnet-terminal vsftpd-passive-ftp-or-ftps paexec pdq-deploy aws-systems-manager-session-manager microsoft-azure-bastion azure-virtual-desktop google-cloud-iap-for-ssh citrix-workspace-and-windows-vda omnissa-horizon-blast-extreme ninjaone-remote datto-rmm-web-remote action1-remote-desktop visual-studio-code-remote-tunnels tailscale-ssh wireguard-for-windows openvpn-community dell-idrac9-virtual-console`.split(/\s+/);
for (const id of releaseIDs) check(remoteIDs.has(id), 'Missing original remote permalink #' + id);
const aliases = { 'mmc-exe': 'Microsoft Management Console (mmc.exe)', 'reg-exe': 'Registry CLI (reg.exe)' };
for (const [id, name] of Object.entries(aliases)) {
  const p = byName.get(name);
  check(p?.exe === id.replace('-exe', '.exe') && (p.mode ?? 'local') === 'local', 'Missing local primary profile: ' + name);
  check(!ids.includes(id), 'Permalink shadows route alias: ' + id);
}

const roles = ['client', 'endpoint', 'relay'];
function fictionalHost(h, where) {
  fields(h, 'name ip', where);
  check(/^[a-z0-9][a-z0-9.-]*\.example$/i.test(h.name), where + ': expected an example hostname');
  check(isIP(h.ip) === 4 && /^(?:192\.0\.2|198\.51\.100|203\.0\.113)\./.test(h.ip), where + ': expected an RFC 5737 address');
}
for (const [i, p] of remote.entries()) {
  fields(p, 'note mode', p.name);
  check(['direct', 'brokered', 'peer'].includes(p.mode), p.name + ': unknown remote mode');
  for (const role of roles) fictionalHost(p.hosts?.[role], p.name + '/' + role);
  unique(roles.map(k => p.hosts[k].ip), p.name + '/host addresses');
  unique(roles.map(k => p.hosts[k].name), p.name + '/hostnames');
  for (const key of ['client', 'endpoint']) {
    check(list(p[key], p.name + '/' + key).every(string), p.name + ': invalid executable names');
    unique(p[key], p.name + '/' + key);
  }
  check(p.clients && typeof p.clients === 'object' && Object.keys(p.clients).length === p.client.length, p.name + ': operator commands do not match executable list');
  for (const exe of p.client) {
    check(has(p.clients, exe) && string(p.clients[exe]), p.name + ': missing command for ' + exe);
    for (const m of p.clients[exe].matchAll(/\{([^}]+)\}/g)) check(['client', 'target', 'relay'].includes(m[1]), p.name + ': unrecognized command placeholder ' + m[0]);
  }
  const pairs = new Set(), images = new Set();
  for (const [j, f] of list(p.flows, p.name + '/flows').entries()) {
    fields(f, 'from to proto detail', p.name + '/flow');
    check(roles.includes(f.from) && roles.includes(f.to) && f.from !== f.to, p.name + ': invalid network roles');
    check(/^\d+$/.test(String(f.port)) && Number(f.port) >= 1 && Number(f.port) <= 65535, p.name + ': invalid destination port ' + f.port);
    check(51311 + i * 37 + j * 5 <= 65535, p.name + ': rendered synthetic source port exceeds 65535');
    pairs.add([f.from, f.to].sort().join('-')); summary.flows++;
  }
  const relayed = [...pairs].some(pair => pair.includes('relay'));
  check((p.mode === 'brokered') === relayed && Boolean(p.relay) === relayed, p.name + ': relay description, mode and flows disagree');
  check(relayed ? pairs.has('client-relay') && pairs.has('endpoint-relay') : pairs.has('client-endpoint'), p.name + ': incomplete illustrated route');
  for (const t of list(p.trees, p.name + '/trees')) {
    fields(t, 'label', p.name + '/tree');
    let last = -1;
    for (const n of list(t.nodes, p.name + '/tree nodes')) {
      fields(n, 'exe cmd role', p.name + '/node');
      check(Number.isInteger(n.d) && n.d >= 0 && n.d <= last + 1, p.name + ': missing parent for ' + n.exe);
      last = n.d; images.add(n.exe.toLowerCase()); summary.nodes++;
    }
  }
  check(p.endpoint.some(exe => images.has(exe.toLowerCase())), p.name + ': no endpoint executable appears in its trees');
}
for (const p of management) {
  fields(p, 'exe cmd role', p.name);
  if (has(p, 'treeImage')) {
    fields(p, 'treeImage', p.name);
    const words = p.cmd.match(/^\s*(?:"([^"]+)"|'([^']+)'|(\S+))\s+(.*)$/);
    const first = words && (words[1] || words[2] || words[3]);
    const basename = value => value.split(/[\\/]/).at(-1).toLowerCase();
    check(!/[\\/\s]/.test(p.treeImage) && first && basename(first) === p.treeImage.toLowerCase(), p.name + ': interpreter image must be the basename of the command-line process');
    check(words[4].toLowerCase().includes(p.exe.toLowerCase()), p.name + ': command line omits the script entry point');
    summary.scriptImages++;
  }
  const mode = p.mode ?? 'local';
  check(['local', 'client', 'probe'].includes(mode), p.name + ': unknown management mode');
  check(p.parent == null || string(p.parent), p.name + ': invalid parent');
  if (has(p, 'aliases')) {
    check(Array.isArray(p.aliases) && p.aliases.every(string), p.name + ': invalid search aliases');
    unique(p.aliases, p.name + '/aliases');
  }
  for (const key of ['note', 'network']) if (has(p, key)) check(string(p[key]), p.name + ': empty ' + key);
  if (mode === 'probe') {
    check(['icmp', 'dns'].includes(p.probe) && string(p.network), p.name + ': unsupported probe or missing explanation');
    check(p.cmd.includes(p.probe === 'dns' ? '192.0.2.53' : '192.0.2.40'), p.name + ': command does not match the illustrated diagnostic destination');
    summary.probes++;
  } else check(p.probe == null, p.name + ': diagnostic destination on non-probe profile');
  for (const key of ['flows', 'hosts', 'trees']) check(!has(p, key), p.name + ': ignored remote schema field ' + key);
  summary.nodes += p.parent === null ? 1 : 2;
}

const index = read('index.html'), coverage = read('coverage.html'), app = read('assets/app.js');
new Script(app, { filename: 'assets/app.js' }); // Parse only.
const view = read('assets/comparison-view.js');
for(const [file,code] of [['assets/comparison-view.js',view],['assets/theme.js',read('assets/theme.js')]])new Script(code,{filename:file});
const scenarios=loadFile('assets/scenarios.js','ATLAS_SCENARIOS'), mapped=new Set(), scenarioIDs=new Set();
for(const s of scenarios){
  fields(s,'id title wireLabel',s.id);check(!scenarioIDs.has(s.id),'Duplicate comparison: '+s.id);scenarioIDs.add(s.id);
  list(s.profiles,s.id+' profiles').forEach(n=>{check(byName.has(n)&&!mapped.has(n),'Unmatched or ambiguous comparison profile '+n);mapped.add(n)});
  fictionalHost(s.client,s.id+' client');fictionalHost(s.target,s.id+' target');
  if(s.relay)fictionalHost(s.relay,s.id+' relay');
  check(s.client.name!==s.target.name&&s.client.ip!==s.target.ip,s.id+' must have distinct hosts');
  list(s.sources,s.id+' sources').forEach(r=>{fields(r,'url title',s.id+' source');publicLink(r.url,s.id)});
  for(const mode of ['local','remote']){
    const m=s[mode];fields(m,'command note pivot',s.id+' '+mode);
    for(const role of ['operator','endpoint']){
      check(Array.isArray(m[role])&&(role==='endpoint'&&mode==='local'||m[role].length>0),s.id+' missing '+role);
      let prev=-1;for(const n of m[role]){fields(n,'exe cmd role',s.id+' node');check(Number.isInteger(n.d)&&n.d>=0&&n.d<=prev+1,s.id+' tree indentation');prev=n.d}
    }
    check(m.operator.some(n=>n.cmd===m.command),s.id+' command missing from operator process data');
    for(const f of list(m.traffic,s.id+' traffic')){
      fields(f,'label detail',s.id+' traffic');check(typeof f.tuple==='string'&&(mode==='local'?f.tuple==='':s.relay?f.tuple.includes(s.relay.ip)&&(f.tuple.includes(s.client.ip)||f.tuple.includes(s.target.ip)):f.tuple.includes(s.client.ip)&&f.tuple.includes(s.target.ip)),s.id+' traffic/host mismatch');
    }
  }
}
const dispositions=loadFile('assets/review.js','ATLAS_REVIEW');
const accounted=new Set(mapped);
for(const item of dispositions){fields(item,'name reason','comparison review');check(byName.has(item.name)&&!accounted.has(item.name),'Review coverage mismatch: '+item.name);accounted.add(item.name)}
check(accounted.size===all.length,'Missing local/remote decisions: '+(all.length-accounted.size));
const reviewRows=read('evidence/comparison-review.tsv').trimEnd().split(/\r?\n/).slice(1);
const byProfile=new Map(scenarios.flatMap(s=>s.profiles.map(n=>[n,s])));
const reasons=new Map(dispositions.map(item=>[item.name,item.reason]));
check(reviewRows.length===all.length,'Stale comparison review index');
for(const [i,row] of reviewRows.entries()){
  const p=all[i],s=byProfile.get(p.name);
  const expected=[p.name,p.section,s?(s.kind==='vpn'?'VPN state':'Local and remote'):'Single view',s?s.id:reasons.get(p.name)];
  assert.deepEqual(row.split('\t'),expected,'Review index mismatch for '+p.name);
}
for(const s of scenarios.filter(s=>s.kind==='vpn')){
  check(s.remote.operator.some(n=>n.exe===s.mapProcess),s.id+' missing VPN component');
  check(!s.local.endpoint.length,s.id+' client-only view unexpectedly shows a gateway');
}
const gp=scenarios.find(s=>s.id==='vpn-globalprotect');
check(gp&&gp.remote.operator.some(n=>n.exe==='PanGPS.exe')&&gp.remote.operator.some(n=>n.exe==='PanGPA.exe')&&gp.remote.traffic.some(t=>t.tuple.endsWith(':4501')),'Missing GlobalProtect client evidence');
const attrs = (html, key) => Array.from(html.matchAll(new RegExp('\\s' + key + '="([^"]+)"', 'gi')), m => m[1]);
// Check both directions of the user-activity guide, including the exported index.
const activity=read('assets/activity.js');
new Script(activity,{filename:'assets/activity.js'});
const actions=loadFile('assets/activity-data.js','ATLAS_ACTIONS');
const directory=loadFile('assets/service-data.js','ATLAS_SERVICES');
const serviceByName=new Map(directory.map(s=>[s.name.toLowerCase(),s]));
const actionIDs=new Set(actions.map(a=>a.id)),images=new Set();
const guideLinks=new Set();
let steps=0;
check(actionIDs.size===actions.length,'Duplicate user action');
check(serviceByName.size===directory.length,'Duplicate service');
unique(actions.map(a=>a.title.toLowerCase()),'Action titles');
for(const entry of actions.concat(directory)){
  const name=entry.id||entry.name;
  const links=list(entry.refs,name+' sources').map(pair=>{
    check(Array.isArray(pair)&&pair.length===2&&string(pair[0]),'Invalid source for '+name);
    publicLink(pair[1],name);guideLinks.add(pair[1]);return pair[1];
  });
  unique(links,name+' sources');
}
for(const s of directory){
  fields(s,'name display image role group kind origin',s.name);
  check(['system','user','application','server','linux','mac'].includes(s.kind),'Unrecognized service family '+s.name);
  images.add(s.image.toLowerCase());
}
const exportRows=read('evidence/user-actions.tsv').trimEnd().split(/\r?\n/).slice(1);
check(exportRows.length===actions.length,'User action index length');
for(const [i,a] of actions.entries()){
  fields(a,'id group platform title summary network evidence caution',a.id);
  check(/^[a-z0-9-]+$/.test(a.id),'Unsafe action route '+a.id);
  if(a.profile)check(byName.has(a.profile),'Missing source profile for '+a.id);
  check(list(a.steps,a.id+' steps').length>=2,a.id+' missing activity steps');
  for(const st of a.steps){
    check(Array.isArray(st)&&[6,7].includes(st.length)&&st.every(v=>typeof v==='string')&&string(st[0])&&string(st[5]),a.id+' invalid process data');
    check(['resident','optional','reuse','start'].includes(st[2]),a.id+' invalid state');
    if(st[1])check(serviceByName.get(st[1].toLowerCase())?.image.toLowerCase()===st[0].toLowerCase(),a.id+' service mismatch '+st[1]);
    if(st.length===7)check(string(st[6]),a.id+' empty host label');
    check(!/\{(client|relay|target)\}/.test(st[4]),a.id+' unresolved placeholder');
    images.add(st[0].toLowerCase());steps++;
  }
  const roles=[...new Set(a.steps.map(st=>st[0]+(st[1]?' ['+st[1]+']':'')))].join(', ');
  assert.deepEqual(exportRows[i].split('\t'),[a.id,a.platform,a.group,a.title,roles,'https://hisokascripter.github.io/soc-remote-access-atlas/#action='+a.id],a.id+' stale evidence export');
}
const workday=JSON.parse(activity.match(/const workday=(\[[\s\S]*?\n  \]);/)[1]);
unique(workday.map(d=>d[0]),'Workday opportunities');
for(const [id,question,answer] of workday)check(actionIDs.has(id)&&string(question)&&string(answer),'Broken walkthrough step '+id);
for(const id of ['win-domain-sign-in','connect-globalprotect','outlook-open-word','insert-usb-storage','linux-ssh-login','mac-console-login'])check(actionIDs.has(id),'Missing core case '+id);
const activitySummary=actions.length+' user actions in '+new Set(actions.map(a=>a.group)).size+' categories, '+images.size+' process names and '+directory.length+' service or background process entries';
check(coverage.includes(activitySummary)&&read('README.md').includes(activitySummary),'Update activity totals in coverage and README');
check(coverage.includes(guideLinks.size.toLocaleString('en-US')+' distinct reference URLs'),'Update activity source count');
const linkedProfiles=new Set(actions.map(a=>a.profile).filter(Boolean));
for(const p of remote)check(linkedProfiles.has(p.name),'No linked activity for '+p.name);
for(const s of scenarios.filter(s=>s.kind==='vpn'))check(s.profiles.some(n=>linkedProfiles.has(n)),'No linked tunnel example for '+s.id);
for(const family of ['system','user','server','application','linux','mac'])check(directory.some(s=>s.kind===family),'Missing service group '+family);
console.log('OK · '+actions.length+' actions, '+steps+' steps, '+images.size+' images, '+directory.length+' services and background processes, '+workday.length+' walkthrough steps and '+guideLinks.size+' reference URLs.');
const allIDs = new Set(ids.concat(Object.keys(aliases))), tabs = attrs(index, 'data-tab'), hooks = attrs(index, 'data-id');
unique(tabs, 'Navigation tabs'); unique(hooks, 'HTML data-id attributes'); unique(attrs(index, 'id'), 'HTML id attributes');
for (const tab of ['atlas','activity','practice','guide']) check(tabs.includes(tab) && hooks.includes(tab + '-view'), 'Missing tab or panel: ' + tab);
for (const [id, name] of Object.entries(aliases)) check(app.includes(JSON.stringify(id) + ':' + JSON.stringify(name)), 'Missing canonical route #' + id);
for (const [, key] of (app+view).matchAll(/\bby\("([\w-]+)"\)/g)) check(hooks.includes(key), 'Missing HTML component: ' + key);
for (const [, key] of app.matchAll(/getElementById\("([\w-]+)"\)/g)) check(attrs(index, 'id').includes(key), 'Missing HTML id: ' + key);
const scripts = [...index.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1].replace(/^\.\//, ''));
const scriptOrder = ['assets/profiles.js','assets/management.js','assets/scenarios.js','assets/review.js','assets/comparison-view.js','assets/activity-data.js','assets/service-data.js','assets/activity.js','assets/app.js'].map(n => scripts.indexOf(n));
check(scriptOrder.every((x,i)=>x>=0&&(i===0||x>scriptOrder[i-1])), 'Atlas data and comparison view must load before the app');
for (const [doc, html] of [['index.html', index], ['coverage.html', coverage]]) {
  const htmlIDs = attrs(html, 'id');
  for (const raw of [...attrs(html, 'src'), ...attrs(html, 'href')]) {
    if (/^https?:\/\//i.test(raw)) {
      publicLink(raw, doc);
      const evidenceFile = raw.match(/^https:\/\/github\.com\/HisokaScripter\/soc-remote-access-atlas\/blob\/main\/(evidence\/[\w.-]+)$/i);
      if (evidenceFile) check(existsSync(path.join(root, evidenceFile[1])), doc + ': missing linked evidence file ' + evidenceFile[1]);
      continue;
    }
    if (raw.startsWith('#')) {
      const h = raw.slice(1).replaceAll('&amp;','&'),q=new URLSearchParams(h);
      const valid=q.has('profile')?allIDs.has(q.get('profile'))&&(!q.has('mode')||['local','remote'].includes(q.get('mode'))):
        q.has('action')?actionIDs.has(q.get('action')):q.has('process')?images.has(q.get('process').toLowerCase()):
        q.has('service')?serviceByName.has(q.get('service').toLowerCase()):
        ['vpn','comparisons','services','processes'].includes(h)||tabs.includes(h)||htmlIDs.includes(h);
      check(valid, doc + ': broken fragment ' + raw);
      continue;
    }
    check(!/^[/\\]|^[\w+.-]+:/.test(raw), doc + ': expected a project-relative link: ' + raw);
    const target = path.resolve(root, path.dirname(doc), decodeURIComponent(raw.split(/[?#]/)[0]) || doc);
    const rel = path.relative(root, target);
    check(!rel.startsWith('..' + path.sep) && !path.isAbsolute(rel) && existsSync(target), doc + ': missing project link ' + raw);
    check(statSync(target).isFile() || existsSync(path.join(target, 'index.html')), doc + ': linked directory has no index: ' + raw);
  }
}

const lines = read('evidence/windows-command-map.tsv').trimEnd().split(/\r?\n/);
check(lines.shift() === 'learn_topic\tdisposition\tprofile_or_host', 'Wrong Windows map header');
const topics = new Map(), indexRows = new Set(['command-line-syntax-key', 'commands-by-server-role', 'print-command-reference', 'remote-desktop-services-terminal-services-command-reference', 'services-for-network-file-system-command-reference', 'windows-commands', 'windows-server-backup-command-reference']);
for (const line of lines) {
  const [topic, kind, name, ...extra] = line.split('\t');
  check(!extra.length && /^[a-z0-9][a-z0-9._-]*$/.test(topic) && !topics.has(topic), 'Duplicate or malformed Windows topic ' + topic);
  switch (kind) {
    case 'profile/host': check(managedNames.has(name) && byName.get(name).platform === 'Windows' && !indexRows.has(topic), 'Missing or invalid Windows profile for ' + topic + ': ' + name); break;
    case 'existing remote profile': check(byName.has(name) && remoteIDs.has(slug(name)) && !indexRows.has(topic), 'Missing remote profile for ' + topic + ': ' + name); break;
    case 'index or syntax reference': check(indexRows.has(topic) && name === 'No independent process', 'Unrecognized index-only Windows topic: ' + topic); break;
    default: throw Error('Unresolved Windows command mapping: ' + topic + ' / ' + kind);
  }
  topics.set(topic, name);
}
// Digest of sorted independent upstream .md basenames, one per line incl. final LF.
// To update, compare the TSV with the new pinned upstream Git tree before changing this digest.
const pinnedCommit = '4dc51609d4d3ff94d8152f20b73495d3d9789520';
const topicDigest = '4f1cf0049ca3a4b65009d921d5c0688217ebc51b7f8bdc30a6e19ce72be8b757';
check(coverage.includes('/tree/' + pinnedCommit + '/WindowsServerDocs/administration/windows-commands'), 'Coverage page points to a different upstream Windows snapshot');
check(sha([...topics.keys()].sort().join('\n') + '\n') === topicDigest, 'Missing, extra or renamed Windows topic relative to the pinned Microsoft snapshot');
for (const [topic, image] of Object.entries({ dir: 'cmd.exe', copy: 'cmd.exe', 'select-disk': 'diskpart.exe', 'reg-query': 'reg.exe', mmc: 'mmc.exe', 'sc-query': 'sc.exe', 'ftp.mdir': 'ftp.exe' })) {
  check(byName.get(topics.get(topic))?.exe === image, 'Wrong host for Windows topic ' + topic + ': expected ' + image);
}
const metrics = new Map([...coverage.matchAll(/<strong>([\d,]+)<\/strong>\s*<span>([^<]+)<\/span>/g)].map(m => [m[2], Number(m[1].replaceAll(',', ''))]));
for (const [label, expected] of [['Remote access and related scenarios', remote.length], ['Management and VPN client profiles', management.length], ['Distinct reference URLs in profiles', sourceUrls.size]]) {
  check(metrics.get(label) === expected, 'Stale coverage count for ' + label + ': expected ' + expected);
}
const decode = value => value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(?:39|x27);/gi, "'").replace(/&quot;/g, '"');
const sectionRows = [...coverage.matchAll(/<tr>\s*<td>([^<]+)<\/td>\s*<td>([\d,]+)<\/td>\s*<\/tr>/g)];
const counts = new Map(); for (const p of all) counts.set(p.section, (counts.get(p.section) ?? 0) + 1);
check(sectionRows.length === counts.size, 'Coverage collection table is stale');
unique(sectionRows.map(m => decode(m[1])), 'Coverage table sections');
for (const [, title, n] of sectionRows) check(counts.get(decode(title)) === Number(n.replaceAll(',', '')), 'Stale collection total for ' + title);
console.log(`OK · ${all.length} profiles (${remote.length} remote, ${management.length} management), ${counts.size} collections, ${summary.nodes} process nodes, ${summary.scriptImages} explicit script interpreters, ${summary.flows} network events, ${summary.probes} diagnostic probes.`);
console.log(`OK · ${releaseIDs.length} original permalinks, ${sourceUrls.size} distinct profile source URLs, page navigation and coverage totals, ${topics.size} pinned Windows topics.`);
console.log(`OK · ${scenarios.length} paired local/remote operations mapped to ${mapped.size} profiles, including commands, device-specific process trees, traffic and references.`);

if (flags.includes('--check-urls')) {
  const urls = [...new Set([...allLinks].map(raw => { const u = new URL(raw); u.hash = ''; return u.href; }))];
  let cursor = 0; const failures = [];
  async function request(url, method) {
    const response = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'SOC-Atlas-link-validator/1.0' } });
    await response.body?.cancel(); return response.status;
  }
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (cursor < urls.length) {
      const url = urls[cursor++];
      try {
        let status = await request(url, 'HEAD'); if (status >= 400) status = await request(url, 'GET');
        if (status >= 400) failures.push(`${status} ${url}`);
      } catch (error) { failures.push(error.message + ' ' + url); }
    }
  }));
  if (failures.length) { console.error(failures.join('\n')); throw Error(failures.length + ' external URLs could not be verified. Check rate limits and publisher blocking before removal.'); }
  console.log('OK · HTTP responses for ' + urls.length + ' distinct external reference URLs (fragments excluded).');
} else console.log('External URL syntax was checked offline. Use --check-urls to verify current HTTP responses.');
