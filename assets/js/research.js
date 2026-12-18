(() => {
'use strict';
const host=document.getElementById('researchGrid');
const statusLabels={research:'Research / Study',architecture:'Architecture Designed',prototype:'Prototype / Partial Validation',implemented:'Implemented & Tested',paused:'Paused / Future Work'};
const esc=(value)=>String(value??'');
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function addDetail(parent,label,value){
  if(!value)return;
  const section=node('section','research-detail');
  section.append(node('h3','',label),node('p','',value));
  parent.append(section);
}
function render(items){
 host.replaceChildren();
 const visible=(items||[]).filter(x=>x&&x.enabled!==false);
 if(!visible.length){host.append(node('div','research-empty','No technical studies have been published yet.'));return;}
 visible.sort((a,b)=>(b.featured===true)-(a.featured===true));
 visible.forEach(item=>{
   const card=node('article','research-card'+(item.featured?' featured':''));
   const top=node('div','research-card-top');
   top.append(node('span','research-domain',item.domain||'Technical Study'));
   top.append(node('span','research-status',statusLabels[item.status]||'Research / Study'));
   card.append(top,node('h2','',item.title||'Technical study'),node('p','research-summary',item.summary||''));
   const meta=node('div','research-meta');
   if(item.type)meta.append(node('span','',item.type));
   if(item.updated)meta.append(node('span','','Updated '+item.updated));
   if(meta.children.length)card.append(meta);
   const details=node('details');
   details.append(node('summary','','VIEW STUDY DETAILS'));
   const body=node('div','');
   addDetail(body,'Scope of study',item.scope);
   addDetail(body,'Key findings & engineering notes',item.findings);
   addDetail(body,'Implementation boundary & next steps',item.nextSteps);
   const refs=Array.isArray(item.references)?item.references:(String(item.references||'').split(/\r?\n/));
   const valid=refs.map(x=>String(x).trim()).filter(x=>/^https?:\/\//i.test(x));
   if(valid.length){
     const links=node('div','research-refs');
     valid.forEach((url,i)=>{const a=node('a','','Reference '+(i+1)+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);});
     body.append(links);
   }
   details.append(body);card.append(details);host.append(card);
 });
}
fetch('data/portfolio.json?v='+Date.now(),{cache:'no-store'})
 .then(r=>{if(!r.ok)throw new Error('Could not load portfolio content.');return r.json();})
 .then(data=>render(Array.isArray(data.research)?data.research:[{"title": "EtherNet/IP Adapter Architecture Study", "domain": "Industrial Communication", "type": "Protocol & Architecture Study", "status": "research", "summary": "Technical study of the EtherNet/IP Adapter role, CIP communication model and the architecture required to evaluate an embedded implementation.", "scope": "Reviewed the distinction between Explicit Messaging and Implicit I/O communication; explored CIP object concepts, connection management, adapter responsibilities and the role of an industrial PLC such as Rockwell CompactLogix.", "findings": "The study identified the main software and integration areas that would need to be addressed: Ethernet interface and socket handling, encapsulation and CIP services, identity and communication objects, I/O assembly data, connection configuration, timing behaviour and interoperability testing.", "nextSteps": "Implementation has not yet been completed. Potential next steps include selecting or evaluating a suitable stack, preparing a target-specific porting plan, implementing a minimal adapter profile, and validating it against a PLC or conformance test setup.", "references": [], "updated": "Dec 2026", "featured": true, "enabled": true}]))
 .catch(error=>{host.replaceChildren(node('div','research-empty',error.message));});
})();