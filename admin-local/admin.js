(() => {
'use strict';
const $ = id => document.getElementById(id);
const fileInput=$('fileInput');
let data=null;
const editors={fact:-1,skill:-1,project:-1,experience:-1,education:-1,certification:-1,link:-1,quote:-1};
const status=text=>$('saveStatus').textContent=text;
const ensureShape=next=>{
  next.profile ||= {}; next.about ||= {}; next.contacts ||= {};
  next.projects ||= []; next.skills ||= []; next.experience ||= []; next.education ||= [];
  next.certifications ||= []; next.about.facts ||= []; next.links ||= []; next.quotes ||= [];
  return next;
};
const saveData=async()=>{
  const snapshot=JSON.stringify(data);
  localStorage.setItem('darshPortfolioDraft',snapshot);
  status('Saving all portfolio sections…');
  try{
    const response=await fetch('../api/portfolio',{method:'POST',headers:{'Content-Type':'application/json'},body:snapshot});
    if(!response.ok)throw new Error(`Server returned ${response.status}`);
    const result=await response.json();
    status(`Saved · ${result.projects} projects · all sections synced`);
    return true;
  }catch(error){
    console.error(error);status('Save failed · restart Start-Preview.bat');return false;
  }
};
const download=()=>{
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='portfolio.json';a.click();URL.revokeObjectURL(url);
  status('Complete portfolio backup exported');
};
const fillProfile=()=>{
  ['name','role','location','description'].forEach(k=>$(k).value=data.profile[k]||'');
};
const collectProfile=()=>{
  ['name','role','location','description'].forEach(k=>data.profile[k]=$(k).value.trim());
};
const fillAbout=()=>{
  $('headline').value=data.about.headline||'';$('lead').value=data.about.lead||'';$('aboutDescription').value=data.about.description||'';
  renderFacts();
};
const collectAbout=()=>{
  data.about.headline=$('headline').value.trim();data.about.lead=$('lead').value.trim();data.about.description=$('aboutDescription').value.trim();
};
const fillSectionCopy=()=>{
  const s=data.sectionCopy||{};
  ['skills','projects','experience','education'].forEach(key=>{
    const cap=key[0].toUpperCase()+key.slice(1);
    $(`${key}Heading`).value=s[`${key}Heading`]||'';
    $(`${key}Intro`).value=s[`${key}Intro`]||'';
  });
  $('contactHeading').value=s.contactHeading||'';
};
const saveSectionCopy=async key=>{
  data.sectionCopy ||= {};
  data.sectionCopy[`${key}Heading`]=$( `${key}Heading`).value.trim();
  data.sectionCopy[`${key}Intro`]=$( `${key}Intro`).value.trim();
  await saveData();
};
const fillContacts=()=>{
  const c=data.contacts;
  $('cEmail').value=c.email||data.profile.email||'';
  $('cPhone1').value=c.phone_primary||data.profile.phone||'';
  $('cPhone2').value=c.phone_secondary||'';
  $('cLocation').value=c.location||data.profile.location||'';
  $('cLinkedin').value=c.linkedin||data.profile.linkedin||'';
  $('cGithub').value=c.github||data.profile.github||'';
  $('cMessage').value=c.message||'';
  $('contactHeading').value=data.sectionCopy?.contactHeading||'';
  $('resumeCurrent').textContent=`Current CV: ${c.resume||data.profile.resume||'files/Darsh_Patel_Resume.pdf'}`;
};
const collectContacts=()=>{
  const c=data.contacts;
  c.email=$('cEmail').value.trim();c.phone_primary=$('cPhone1').value.trim();c.phone_secondary=$('cPhone2').value.trim();
  c.location=$('cLocation').value.trim();c.linkedin=$('cLinkedin').value.trim();c.github=$('cGithub').value.trim();c.message=$('cMessage').value.trim();
  data.sectionCopy ||= {};data.sectionCopy.contactHeading=$('contactHeading').value.trim();
  data.profile.email=c.email;data.profile.phone=c.phone_primary;data.profile.location=c.location;data.profile.linkedin=c.linkedin;data.profile.github=c.github;
  data.profile.resume=c.resume||data.profile.resume;
};
const row=(title,meta,edit,remove)=>{
  const el=document.createElement('div');el.className='item-row';
  const main=document.createElement('div');main.className='item-row-main';
  const strong=document.createElement('strong');strong.textContent=title||'Untitled';
  const small=document.createElement('small');small.textContent=meta||'';
  main.append(strong,small);
  const actions=document.createElement('div');actions.className='item-actions';
  const e=document.createElement('button');e.textContent='Edit';e.addEventListener('click',edit);
  const d=document.createElement('button');d.className='danger';d.textContent='Delete';d.addEventListener('click',remove);
  actions.append(e,d);el.append(main,actions);return el;
};
const renderList=(id,items,mapper)=>{
  const host=$(id);host.replaceChildren();
  if(!items.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='Nothing added yet. Use the Add button to create an item.';host.append(empty);return;}
  items.forEach((item,index)=>host.append(mapper(item,index)));
};
const closeEditor=id=>$(id).hidden=true;
function renderFacts(){
  renderList('factsList',data.about.facts,(f,i)=>row(f.value,f.label,()=>openFact(i),()=>{
    if(confirm('Delete this About fact?')){data.about.facts.splice(i,1);renderFacts();saveData();}
  }));
}
function openFact(i){editors.fact=i;const f=i<0?{value:'',label:''}:data.about.facts[i];$('factEditorTitle').textContent=i<0?'Add fact':'Edit fact';$('factValue').value=f.value||'';$('factLabel').value=f.label||'';$('factEditor').hidden=false;}
function saveFact(){const f={value:$('factValue').value.trim(),label:$('factLabel').value.trim()};if(!f.value||!f.label)return alert('Enter both value and label.');if(editors.fact<0)data.about.facts.push(f);else data.about.facts[editors.fact]=f;closeEditor('factEditor');renderFacts();saveData();}
function renderSkills(){renderList('skillsList',data.skills,(s,i)=>row(s.title,(s.items||[]).join(' · '),()=>openSkill(i),()=>{if(confirm(`Delete skill group "${s.title}"?`)){data.skills.splice(i,1);renderSkills();saveData();}}));}
function openSkill(i){editors.skill=i;const s=i<0?{title:'',items:[]}:data.skills[i];$('skillEditorTitle').textContent=i<0?'Add skill group':'Edit skill group';$('skillTitle').value=s.title||'';$('skillItems').value=(s.items||[]).join('\n');$('skillEditor').hidden=false;}
function saveSkill(){const s={title:$('skillTitle').value.trim(),items:$('skillItems').value.split(/[\n,]+/).map(x=>x.trim()).filter(Boolean)};if(!s.title)return alert('Enter a skill group title.');if(editors.skill<0)data.skills.push(s);else data.skills[editors.skill]=s;closeEditor('skillEditor');renderSkills();saveData();}
function renderProjects(){renderList('projectList',data.projects,(p,i)=>row(p.title,`${p.category||'embedded'} · ${p.technologies||''}`,()=>openProject(i),()=>{if(confirm(`Delete project "${p.title}"?`)){data.projects.splice(i,1);renderProjects();saveData();}}));}
function openProject(i){editors.project=i;const p=i<0?{category:'embedded'}:data.projects[i];$('projectEditorTitle').textContent=i<0?'Add project':'Edit project';$('pTitle').value=p.title||'';$('pCategory').value=p.category||'embedded';$('pDescription').value=p.description||'';$('pTech').value=p.technologies||'';$('pUrl').value=p.url||'';$('projectEditor').hidden=false;$('pTitle').focus();}
function saveProject(){const i=editors.project,p={category:$('pCategory').value,eyebrow:`${String(i<0?data.projects.length+1:i+1).padStart(2,'0')} / ${$('pCategory').selectedOptions[0].text.toUpperCase()}`,title:$('pTitle').value.trim(),description:$('pDescription').value.trim(),technologies:$('pTech').value.trim(),url:$('pUrl').value.trim()};if(!p.title)return alert('Enter a project title.');if(i<0)data.projects.push(p);else data.projects[i]=p;closeEditor('projectEditor');renderProjects();saveData();}
function renderExperience(){renderList('experienceList',data.experience,(x,i)=>row(x.role,`${x.period||''} · ${x.organization||''}`,()=>openExperience(i),()=>{if(confirm(`Delete "${x.role}"?`)){data.experience.splice(i,1);renderExperience();saveData();}}));}
function openExperience(i){editors.experience=i;const x=i<0?{}:data.experience[i];$('experienceEditorTitle').textContent=i<0?'Add experience':'Edit experience';$('ePeriod').value=x.period||'';$('eRole').value=x.role||'';$('eOrg').value=x.organization||'';$('eDescription').value=x.description||'';$('eNote').value=x.note||'';$('experienceEditor').hidden=false;}
function saveExperience(){const i=editors.experience,x={period:$('ePeriod').value.trim(),role:$('eRole').value.trim(),organization:$('eOrg').value.trim(),description:$('eDescription').value.trim(),note:$('eNote').value.trim()};if(!x.role)return alert('Enter a role or program title.');if(i<0)data.experience.push(x);else data.experience[i]=x;closeEditor('experienceEditor');renderExperience();saveData();}
function renderEducation(){renderList('educationList',data.education,(x,i)=>row(x.qualification,`${x.period||''} · ${x.institution||''} ${x.result||''}`,()=>openEducation(i),()=>{if(confirm(`Delete "${x.qualification}"?`)){data.education.splice(i,1);renderEducation();saveData();}}));}
function openEducation(i){editors.education=i;const x=i<0?{}:data.education[i];$('educationEditorTitle').textContent=i<0?'Add education':'Edit education';$('edPeriod').value=x.period||'';$('edQualification').value=x.qualification||'';$('edInstitution').value=x.institution||'';$('edResult').value=x.result||'';$('educationEditor').hidden=false;}
function saveEducation(){const i=editors.education,x={period:$('edPeriod').value.trim(),qualification:$('edQualification').value.trim(),institution:$('edInstitution').value.trim(),result:$('edResult').value.trim()};if(!x.qualification)return alert('Enter a qualification.');if(i<0)data.education.push(x);else data.education[i]=x;closeEditor('educationEditor');renderEducation();saveData();}
function renderCertifications(){renderList('certificationList',data.certifications,(x,i)=>row(x,'Certification / course',()=>openCertification(i),()=>{if(confirm('Delete this certification?')){data.certifications.splice(i,1);renderCertifications();saveData();}}));}
function openCertification(i){editors.certification=i;$('certificationEditorTitle').textContent=i<0?'Add certification':'Edit certification';$('certText').value=i<0?'':data.certifications[i];$('certificationEditor').hidden=false;}
function saveCertification(){const x=$('certText').value.trim(),i=editors.certification;if(!x)return alert('Enter certification details.');if(i<0)data.certifications.push(x);else data.certifications[i]=x;closeEditor('certificationEditor');renderCertifications();saveData();}
function renderLinks(){
  renderList('linksList',data.links,(item,i)=>row(item.label,`${item.category||'Other'} · ${item.url||''} · ${item.enabled===false?'Hidden':'Visible'}`,()=>openLink(i),()=>{
    if(confirm(`Delete link "${item.label}"?`)){data.links.splice(i,1);renderLinks();saveData();}
  }));
}
function openLink(i){
  editors.link=i;const item=i<0?{category:'YouTube',enabled:true}:data.links[i];
  $('linkEditorTitle').textContent=i<0?'Add link':'Edit link';
  $('linkLabel').value=item.label||'';$('linkCategory').value=item.category||'Other';
  $('linkUrl').value=item.url||'';$('linkIcon').value=item.icon||'↗';
  $('linkEnabled').value=item.enabled===false?'false':'true';$('linkEditor').hidden=false;
}
function saveLink(){
  const i=editors.link,url=$('linkUrl').value.trim(),label=$('linkLabel').value.trim();
  if(!label||!url)return alert('Enter both a display name and full URL.');
  let parsed;try{parsed=new URL(url);}catch{return alert('Enter a valid full URL, for example https://youtube.com/@channel');}
  if(!['https:','http:'].includes(parsed.protocol))return alert('Only http:// and https:// links are supported.');
  const item={label,category:$('linkCategory').value,url:parsed.href,icon:$('linkIcon').value.trim()||'↗',enabled:$('linkEnabled').value==='true'};
  if(i<0)data.links.push(item);else data.links[i]=item;
  closeEditor('linkEditor');renderLinks();saveData();
}
function renderQuotes(){
  renderList('quotesList',data.quotes,(item,i)=>row(`“${item.text}”`,item.category||'ENGINEERING NOTE',()=>openQuote(i),()=>{
    if(confirm('Delete this engineering quote?')){data.quotes.splice(i,1);renderQuotes();saveData();}
  }));
}
function openQuote(i){
  editors.quote=i;const item=i<0?{}:data.quotes[i];
  $('quoteEditorTitle').textContent=i<0?'Add quote':'Edit quote';
  $('quoteTextInput').value=item.text||'';$('quoteCategoryInput').value=item.category||'ENGINEERING NOTE';$('quoteEditor').hidden=false;
}
function saveQuote(){
  const i=editors.quote,text=$('quoteTextInput').value.trim(),category=$('quoteCategoryInput').value.trim();
  if(!text)return alert('Enter the quote text.');
  const item={text,category:category||'ENGINEERING NOTE'};
  if(i<0)data.quotes.push(item);else data.quotes[i]=item;
  closeEditor('quoteEditor');renderQuotes();saveData();
}
async function uploadResume(){
  const file=$('resumeFile').files?.[0];if(!file)return alert('Choose a PDF file first.');
  if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf'))return alert('Only PDF files are accepted.');
  if(file.size>10*1024*1024)return alert('PDF must be 10 MB or smaller.');
  status('Uploading CV PDF…');
  const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});
  try{
    const response=await fetch('../api/resume',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({filename:file.name,data:base64})});
    if(!response.ok)throw new Error(`Server returned ${response.status}`);
    const result=await response.json();data.contacts.resume=result.path;data.profile.resume=result.path;
    await saveData();fillContacts();$('resumeFile').value='';status('CV uploaded and Download CV updated');
  }catch(e){console.error(e);status('CV upload failed');alert(`Could not upload CV: ${e.message}`);}
}
function renderAll(){fillProfile();fillAbout();fillContacts();fillSectionCopy();renderSkills();renderProjects();renderExperience();renderEducation();renderCertifications();renderLinks();renderQuotes();}
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));
  document.querySelectorAll('.section-panel').forEach(x=>x.classList.toggle('active',x.id===`panel-${btn.dataset.tab}`));
}));
$('saveProfile').addEventListener('click',()=>{collectProfile();saveData();});
$('saveAbout').addEventListener('click',()=>{collectAbout();saveData();});
$('saveSkillsCopy').addEventListener('click',()=>saveSectionCopy('skills'));
$('saveProjectsCopy').addEventListener('click',()=>saveSectionCopy('projects'));
$('saveExperienceCopy').addEventListener('click',()=>saveSectionCopy('experience'));
$('saveEducationCopy').addEventListener('click',()=>saveSectionCopy('education'));
$('addFact').addEventListener('click',()=>openFact(-1));$('saveFact').addEventListener('click',saveFact);$('cancelFact').addEventListener('click',()=>closeEditor('factEditor'));
$('addSkill').addEventListener('click',()=>openSkill(-1));$('saveSkill').addEventListener('click',saveSkill);$('cancelSkill').addEventListener('click',()=>closeEditor('skillEditor'));
$('addProject').addEventListener('click',()=>openProject(-1));$('saveProject').addEventListener('click',saveProject);$('cancelProject').addEventListener('click',()=>closeEditor('projectEditor'));
$('addExperience').addEventListener('click',()=>openExperience(-1));$('saveExperience').addEventListener('click',saveExperience);$('cancelExperience').addEventListener('click',()=>closeEditor('experienceEditor'));
$('addEducation').addEventListener('click',()=>openEducation(-1));$('saveEducation').addEventListener('click',saveEducation);$('cancelEducation').addEventListener('click',()=>closeEditor('educationEditor'));
$('addCertification').addEventListener('click',()=>openCertification(-1));$('saveCertification').addEventListener('click',saveCertification);$('cancelCertification').addEventListener('click',()=>closeEditor('certificationEditor'));
$('saveContact').addEventListener('click',()=>{collectContacts();saveData();});
$('uploadResume').addEventListener('click',uploadResume);
$('addLink').addEventListener('click',()=>openLink(-1));$('saveLink').addEventListener('click',saveLink);$('cancelLink').addEventListener('click',()=>closeEditor('linkEditor'));
$('addQuote').addEventListener('click',()=>openQuote(-1));$('saveQuote').addEventListener('click',saveQuote);$('cancelQuote').addEventListener('click',()=>closeEditor('quoteEditor'));
$('exportBtn').addEventListener('click',download);$('exportBackup').addEventListener('click',download);
$('importBtn').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async()=>{const f=fileInput.files?.[0];if(!f)return;try{data=ensureShape(JSON.parse(await f.text()));renderAll();await saveData();}catch(e){alert(`Import failed: ${e.message}`);}fileInput.value='';});
$('restoreDefault').addEventListener('click',async()=>{if(!confirm('Reload the currently saved data/portfolio.json and discard unsaved browser drafts?'))return;try{const r=await fetch('../data/portfolio.json',{cache:'no-store'});if(!r.ok)throw new Error('Could not load saved website data');data=ensureShape(await r.json());localStorage.removeItem('darshPortfolioDraft');renderAll();status('Loaded saved website data');}catch(e){alert(e.message);}});
(async()=>{try{const r=await fetch('../data/portfolio.json?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('Portfolio JSON not found');data=ensureShape(await r.json());renderAll();status('Connected · all sections ready');}catch(e){status('Start using Start-Preview.bat');console.error(e);}})();
})();
