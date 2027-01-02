(() => {
'use strict';
const $=id=>document.getElementById(id);let source=null;
const profiles={firmware:{label:'Embedded Firmware Engineer',fallback:'Embedded firmware engineer focused on Embedded C, microcontroller peripherals, DSP platforms, device-level debugging and reliable firmware development.'},systems:{label:'Embedded Systems Engineer',fallback:'Embedded systems engineer focused on hardware-software integration, electronics, firmware architecture, testing and connected embedded devices.'},industrial:{label:'Industrial IoT Engineer',fallback:'Industrial IoT engineer focused on embedded connectivity, Ethernet, Modbus, CAN, RS485 and industrial device integration.'}};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const safeUrl=v=>/^https?:\/\//i.test(String(v||''))?String(v):'';
function section(title,key){const s=el('section','cv-section');s.dataset.section=key;s.append(el('h2','',title));return s;}
function entry(title,sub,period,desc,extra=''){const n=el('article','cv-entry '+extra),head=el('div','cv-entry-head');head.append(el('strong','',title||''));if(period)head.append(el('span','cv-period',period));n.append(head);if(sub)n.append(el('div','cv-sub',sub));if(desc)n.append(el('p','cv-desc',desc));return n;}
function makePage(doc,cls){const page=el('section','cv-page '+cls);doc.append(page);return page;}
function makeHeader(page,name,role){const h=el('header','cv-header');h.append(el('div','cv-name',name),el('div','cv-role',role));page.append(h);}
function makeLayout(page){
 const layout=el('div','cv-layout'),side=el('aside','cv-sidebar'),main=el('div','cv-main');
 layout.append(side,main);page.append(layout);return {side,main};
}
function addSection(host,title,key,items,renderItem){
 if(!items||!items.length)return null;
 const s=section(title,key);items.forEach((item,index)=>s.append(renderItem(item,index)));host.append(s);return s;
}
function projectEntry(x){return entry(x.title,x.technologies,'',x.description,'cv-project');}
function certEntry(x){return entry(typeof x==='string'?x:(x.title||''),typeof x==='string'?'':(x.organization||''),typeof x==='string'?'':(x.date||''),'','cv-cert-entry');}
function weightedSplit(items,weightFn){
 if(items.length<2)return [items,[]];
 const total=items.reduce((n,x)=>n+weightFn(x),0),target=total/2;
 let sum=0,best=1,bestDelta=Infinity;
 for(let i=1;i<items.length;i++){sum+=weightFn(items[i-1]);const delta=Math.abs(target-sum);if(delta<bestDelta){bestDelta=delta;best=i;}}
 return [items.slice(0,best),items.slice(best)];
}
function render(data,profile,length){
 const p=data.profile||{},cv=data.cv||{},chosen=cv.profiles?.[profile]||{},doc=$('cvDocument');
 doc.className='cv-document length-'+length;doc.replaceChildren();
 const name=p.name||'Darsh Patel',role=profiles[profile].label;
 const page1=makePage(doc,'cv-page-one');makeHeader(page1,name,role);
 const first=makeLayout(page1);
 const contacts=section('Contact','contact');
 const addContact=(label,value,href)=>{
  if(!value)return;const line=el('div','cv-contact-line');line.append(el('b','',label));
  if(href){const a=el('a','',value);a.href=href;if(href.startsWith('http')){a.target='_blank';a.rel='noopener noreferrer';}line.append(a);}
  else line.append(el('span','',value));contacts.append(line);
 };
 addContact('Location',p.location,'');addContact('Email',p.email,p.email?'mailto:'+p.email:'');
 addContact('Phone',p.phone,p.phone?'tel:'+p.phone:'');addContact('LinkedIn',p.linkedin?'LinkedIn profile':'',safeUrl(p.linkedin));
 addContact('GitHub',p.github?'GitHub profile':'',safeUrl(p.github));first.side.append(contacts);
 const edu=data.education||[];
 addSection(first.side,'Education','education',edu,x=>entry(x.qualification,x.institution,x.period,x.result));
 const skills=(data.skills||[]).filter(x=>(cv.skillTitles||[]).includes(x.title));
 addSection(first.side,'Technical Expertise','skills',skills,x=>{
  const item=el('div','cv-skill');item.append(el('b','',x.title),el('span','',Array.isArray(x.items)?x.items.join(' · '):String(x.items||'')));return item;
 });
 const summary=section('Professional Profile','profile');
 summary.append(el('p','cv-summary',chosen.summary||cv.summary||p.summary||profiles[profile].fallback));first.main.append(summary);
 const ex=data.experience||[];
 addSection(first.main,'Professional Experience','experience',ex,x=>entry(x.role,x.organization,x.period,(x.description||'')+(x.note?' '+x.note:'')));
 const projectSeen=new Set();
 const projects=(data.projects||[]).filter(x=>{
  if(!(cv.projectTitles||[]).includes(x.title)||projectSeen.has(x.title))return false;
  projectSeen.add(x.title);return true;
 });
 const research=cv.includeResearch!==false?(data.research||[]).filter(x=>x.enabled!==false&&(cv.researchTitles||[]).includes(x.title)):[];
 const certs=cv.includeCertifications!==false?(data.certifications||[]).slice(0,12):[];
 const [page1Projects,page2Projects]=length==='one'?[projects.slice(0,6),[]]:weightedSplit(projects,x=>(String(x.title||'').length+String(x.technologies||'').length+String(x.description||'').length*0.9+100));
 if(page1Projects.length)addSection(first.main,'Selected Engineering Projects','projects',page1Projects,projectEntry);
 const page2=makePage(doc,'cv-page-two');makeHeader(page2,name,role);
 const second=makeLayout(page2);
 addSection(second.side,'Certifications & Training','certifications',certs,certEntry);
 const links=section('Professional Links','links');links.classList.add('cv-links-inline');
 [['Portfolio',p.portfolio||'https://darshpatel001.github.io/cv/'],['GitHub',p.github],['LinkedIn',p.linkedin]].forEach(([label,url])=>{
  if(url){const row=el('div','cv-contact-line');row.append(el('b','',label));const a=el('a','',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';row.append(a);links.append(row);}
 });
 second.side.append(links);
 if(page2Projects.length)addSection(second.main,'Selected Engineering Projects','projects',page2Projects,projectEntry);
 if(research.length)addSection(second.main,'Technical Research & Engineering Studies','research',research,x=>entry(x.title,x.domain,x.status==='implemented'?'Implemented & Tested':'Research / Study',(x.summary||'')+(x.nextSteps?' '+x.nextSteps:''),'cv-research'));
 const footer=el('footer','cv-footer');footer.append(el('span','',`${name.toUpperCase()} · ENGINEERING CV`),el('span','',role.toUpperCase()));page2.append(footer);
 if(length==='one'){
  page2.classList.add('is-hidden');
  if(page1Projects.length===0&&page2Projects.length){
   addSection(first.main,'Selected Projects','projects',page2Projects.slice(0,2),projectEntry);
  }
 }
 document.title=`${name} — ${role} CV`;
}
function update(){const profile=$('profileSelect').value,length=$('lengthSelect').value;if(source)render(source,profile,length);const url=new URL(location.href);url.searchParams.set('profile',profile);url.searchParams.set('length',length);history.replaceState({},'',url);}
const params=new URLSearchParams(location.search);
$('profileSelect').addEventListener('change',update);$('lengthSelect').addEventListener('change',update);$('printCv').addEventListener('click',()=>window.print());
fetch('../data/portfolio.json?v='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Could not load shared portfolio data. Start the local preview server or check the published data path.');return r.json();}).then(data=>{
 source=data;
 const settings=data.cv||{};
 const requestedProfile=params.get('profile');
 const requestedLength=params.get('length');
 $('profileSelect').value=profiles[requestedProfile]?requestedProfile:(profiles[settings.defaultProfile]?settings.defaultProfile:'firmware');
 $('lengthSelect').value=['one','two'].includes(requestedLength)?requestedLength:(settings.defaultLength==='one'?'one':'two');
 update();
}).catch(error=>{$('cvDocument').replaceChildren(el('div','loading',error.message));});
})();