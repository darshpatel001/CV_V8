(() => {
'use strict';
const $ = id => document.getElementById(id);
const fileInput=$('fileInput');
let data=null;
let projectMediaDraft=[];
let saveInFlight=false;
const editors={fact:-1,skill:-1,project:-1,research:-1,experience:-1,education:-1,certification:-1,link:-1,quote:-1,blog:-1};
const status=text=>$('saveStatus').textContent=text;
const projectKey=value=>{
  const key=String(value||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return ['image-steganography-using-lsb','image-steganography-using-lsb-encoding-decoding'].includes(key)?'image-steganography-using-lsb-encoding-decoding':key;
};
const ensureShape=next=>{
  next.profile ||= {}; next.about ||= {}; next.contacts ||= {}; next.cv ||= {defaultLength:'two',includeResearch:true,includeCertifications:true,profiles:{},projectTitles:[],skillTitles:[],researchTitles:[]};
  next.projects ||= [];
  const uniqueProjects=[], projectPositions=new Map();
  next.projects.forEach(project=>{
    if(!project || !project.title)return;
    const key=projectKey(project.slug||project.title);
    if(projectPositions.has(key)){
      const existing=uniqueProjects[projectPositions.get(key)];
      existing.media=[...(existing.media||[]),...(project.media||[])].filter((m,i,a)=>m&&m.path&&a.findIndex(x=>x.path===m.path)===i);
      ['description','technologies','url','cover'].forEach(field=>{if(!existing[field]&&project[field])existing[field]=project[field];});
      return;
    }
    project.id=project.id||'project-'+key;project.slug=project.slug||key;
    projectPositions.set(key,uniqueProjects.length);uniqueProjects.push(project);
  });
  next.projects=uniqueProjects;
  next.blog ||= []; if(!Array.isArray(next.certificationMedia)) next.certificationMedia=[]; if(!Array.isArray(next.research)) next.research=[{"title": "EtherNet/IP Adapter Architecture Study", "domain": "Industrial Communication", "type": "Protocol & Architecture Study", "status": "research", "summary": "Technical study of the EtherNet/IP Adapter role, CIP communication model and the architecture required to evaluate an embedded implementation.", "scope": "Reviewed the distinction between Explicit Messaging and Implicit I/O communication; explored CIP object concepts, connection management, adapter responsibilities and the role of an industrial PLC such as Rockwell CompactLogix.", "findings": "The study identified the main software and integration areas that would need to be addressed: Ethernet interface and socket handling, encapsulation and CIP services, identity and communication objects, I/O assembly data, connection configuration, timing behaviour and interoperability testing.", "nextSteps": "Implementation has not yet been completed. Potential next steps include selecting or evaluating a suitable stack, preparing a target-specific porting plan, implementing a minimal adapter profile, and validating it against a PLC or conformance test setup.", "references": [], "updated": "Dec 2026", "featured": true, "enabled": true}]; next.skills ||= []; next.experience ||= []; next.education ||= [];
  next.certifications ||= []; next.about.facts ||= []; next.links ||= []; next.quotes ||= []; next.media ||= []; next.profile.photo ||= ''; next.appearance ||= {}; next.appearance.background ||= ''; next.appearance.slides ||= []; if(!next.appearance.slides.length) next.appearance.slides=[{"path": "assets/backgrounds/dsp-control-loop.svg", "kind": "background", "projectName": "", "enabled": true}, {"path": "assets/backgrounds/mcu-architecture.svg", "kind": "background", "projectName": "", "enabled": true}, {"path": "assets/backgrounds/power-electronics.svg", "kind": "background", "projectName": "", "enabled": true}, {"path": "assets/backgrounds/industrial-ethernet.svg", "kind": "background", "projectName": "", "enabled": true}, {"path": "assets/backgrounds/signal-analysis.svg", "kind": "background", "projectName": "", "enabled": true}]; next.appearance.overlayOpacity ??= 68; next.appearance.profilePhotoPosition ||= '50% 35%'; next.appearance.siteTheme ||= 'light';
  return next;
};
const saveData=async()=>{
  if(saveInFlight){status('Save already in progress…');return false;}
  saveInFlight=true;
  data.projects=ensureShape(data).projects;
  const validProjectTitles=new Set(data.projects.map(project=>project.title));
  data.cv ||= {};
  data.cv.projectTitles=[...new Set((data.cv.projectTitles||[]).filter(title=>validProjectTitles.has(title)))];
  const snapshot=JSON.stringify(data);
  localStorage.setItem('darshPortfolioDraft',snapshot);
  status('Saving all portfolio sections…');
  try{
    const response=await window.PORTFOLIO_API('/api/portfolio',{method:'POST',headers:{'Content-Type':'application/json'},body:snapshot});
    if(!response.ok)throw new Error(`Server returned ${response.status}`);
    const result=await response.json();
    status(`Saved to GitHub · ${result.projects} projects · Pages deployment queued`);
    return true;
  }catch(error){
    console.error(error);status('Save failed · check Worker connection and login session.');return false;
  }finally{
    saveInFlight=false;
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
  data.profile.employment ||= {
    company:'AMTECH Electronics',currentlyWorking:true,show:true,
    activeText:'CURRENTLY WORKING AT {company}',
    inactiveText:'NOT CURRENTLY WORKING AT {company}'
  };
  const e=data.profile.employment;
  $('employmentCompany').value=e.company||'';
  $('employmentShow').checked=e.show!==false;
  $('employmentCurrent').checked=e.currentlyWorking===true;
  $('employmentActiveText').value=e.activeText||'';
  $('employmentInactiveText').value=e.inactiveText||'';
};
const collectHeroProfile=()=>{
  data.profile.employment={
    company:$('employmentCompany').value.trim(),
    show:$('employmentShow').checked,
    currentlyWorking:$('employmentCurrent').checked,
    activeText:$('employmentActiveText').value.trim(),
    inactiveText:$('employmentInactiveText').value.trim()
  };
};
const collectProfile=()=>{
  ['name','role','location','description'].forEach(k=>data.profile[k]=$(k).value.trim());
  collectHeroProfile();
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
function renderProjects(){
  renderList('projectList',data.projects,(p,i)=>{
    p.media=Array.isArray(p.media)?p.media:[];
    const card=document.createElement('article');card.className='project-admin-card';
    const head=document.createElement('div');head.className='project-admin-head';
    const info=document.createElement('div');info.className='item-row-main';
    const title=document.createElement('strong');title.textContent=p.title||'Untitled project';
    const meta=document.createElement('small');meta.textContent=`${p.category||'embedded'} · ${p.technologies||''}`;
    info.append(title,meta);
    const actions=document.createElement('div');actions.className='item-actions';
    const edit=document.createElement('button');edit.textContent='Edit details';edit.addEventListener('click',()=>openProject(i));
    const md=document.createElement('button');md.textContent='Edit Markdown';md.addEventListener('click',()=>{const slug=blogSlug(p.slug||p.title||'');location.href=`markdown-cms.html?type=project&slug=${encodeURIComponent(slug)}`;});
    const del=document.createElement('button');del.className='danger';del.textContent='Delete';del.addEventListener('click',()=>{if(confirm(`Delete project "${p.title}"?`)){data.projects.splice(i,1);renderProjects();saveData();}});
    actions.append(edit,md,del);head.append(info,actions);card.append(head);

    const mediaSection=document.createElement('section');mediaSection.className='project-admin-media';
    const mediaHead=document.createElement('div');mediaHead.className='project-admin-media-head';
    const mediaTitle=document.createElement('strong');mediaTitle.textContent=`Project media & documents (${p.media.length})`;
    const mediaHint=document.createElement('small');mediaHint.textContent='Upload and manage media for this project only. These files appear on its public project page.';
    mediaHead.append(mediaTitle,mediaHint);mediaSection.append(mediaHead);

    const chips=document.createElement('div');chips.className='project-admin-media-chips';
    if(!p.media.length){const empty=document.createElement('span');empty.className='project-admin-empty';empty.textContent='No media uploaded for this project yet.';chips.append(empty);}
    p.media.forEach((item,k)=>{
      const chip=document.createElement('span');chip.className='project-admin-media-chip';
      const name=document.createElement('span');name.textContent=`${(item.type||'photo').toUpperCase()}: ${item.title||item.filename||`Media ${k+1}`}`;
      const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.title='Remove this media from project';remove.setAttribute('aria-label',`Remove ${name.textContent}`);
      remove.addEventListener('click',async()=>{
        if(!confirm(`Remove "${item.title||item.filename||'this media'}" from ${p.title}?`))return;
        p.media.splice(k,1);renderProjects();await saveData();
      });
      chip.append(name,remove);chips.append(chip);
    });
    mediaSection.append(chips);

    const uploadRow=document.createElement('div');uploadRow.className='project-admin-upload-row';
    const input=document.createElement('input');input.type='file';input.multiple=true;
    input.accept='image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,image/svg+xml,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.svg';
    input.setAttribute('aria-label',`Choose photos GIFs or videos for ${p.title}`);
    const upload=document.createElement('button');upload.type='button';upload.className='primary';upload.textContent='Upload to this project';
    upload.addEventListener('click',async()=>{
      const files=Array.from(input.files||[]);
      if(!files.length){alert('Choose one or more photos, GIFs or videos first.');return;}
      upload.disabled=true;upload.textContent='Uploading…';
      let added=0;
      try{
        for(let n=0;n<files.length;n++){
          status(`Uploading ${p.title}: ${n+1}/${files.length}`);
          const result=await uploadMediaFile(files[n]);
          p.media.push({title:files[n].name.replace(/\.[^.]+$/,''),description:'',path:result.path,type:result.type,filename:result.filename,enabled:true});
          added++;
        }
        const saved=await saveData();
        renderProjects();
        if(saved)status(`Uploaded ${added} media item(s) to "${p.title}"`);
        else alert('Media files uploaded, but portfolio JSON did not save. Check the local server and try Save again.');
      }catch(error){
        console.error(error);renderProjects();alert(`Upload failed: ${error.message}`);
      }finally{upload.disabled=false;upload.textContent='Upload to this project';}
    });
    uploadRow.append(input,upload);mediaSection.append(uploadRow);
    card.append(mediaSection);
    return card;
  });
}
function renderProjectMediaDraft(){
  const host=$('projectMediaEditorList');if(!host)return;host.replaceChildren();
  if(!projectMediaDraft.length){host.textContent='No media attached to this project yet.';return;}
  projectMediaDraft.forEach((item,index)=>{
    const line=document.createElement('div');line.className='item-row';
    const main=document.createElement('div');main.className='item-row-main';
    const title=document.createElement('strong');title.textContent=item.title||item.filename||'Project media';
    const meta=document.createElement('small');meta.textContent=(item.type||'photo').toUpperCase()+' · '+(item.path||'pending upload');
    main.append(title,meta);
    const remove=document.createElement('button');remove.className='danger';remove.textContent='Remove';remove.addEventListener('click',()=>{projectMediaDraft.splice(index,1);renderProjectMediaDraft();});
    line.append(main,remove);host.append(line);
  });
}
function openProject(i){
  editors.project=i;const p=i<0?{category:'embedded',media:[]}:data.projects[i];
  projectMediaDraft=Array.isArray(p.media)?p.media.map(x=>({...x})):[];
  $('projectEditorTitle').textContent=i<0?'Add project':'Edit project';
  $('pTitle').value=p.title||'';$('pCategory').value=p.category||'embedded';$('pDescription').value=p.description||'';$('pTech').value=p.technologies||'';$('pUrl').value=p.url||'';
  $('projectMediaFiles').value='';renderProjectMediaDraft();$('projectEditor').hidden=false;$('pTitle').focus();
}
async function saveProject(){
  const i=editors.project;
  const existing=i<0?{}:data.projects[i];
  const p={id:existing.id,slug:existing.slug,category:$('pCategory').value,eyebrow:`${String(i<0?data.projects.length+1:i+1).padStart(2,'0')} / ${$('pCategory').selectedOptions[0].text.toUpperCase()}`,title:$('pTitle').value.trim(),description:$('pDescription').value.trim(),technologies:$('pTech').value.trim(),url:$('pUrl').value.trim(),media:projectMediaDraft};
  if(!p.title)return alert('Enter a project title.');
  const files=Array.from($('projectMediaFiles').files||[]);
  try{
    for(let n=0;n<files.length;n++){
      status(`Uploading project media ${n+1}/${files.length}…`);
      const result=await uploadMediaFile(files[n]);
      p.media.push({title:files[n].name.replace(/\.[^.]+$/,''),description:'',path:result.path,type:result.type,filename:result.filename,enabled:true});
    }
  }catch(e){alert(`Project media upload failed: ${e.message}`);status('Project media upload failed');return;}
  if(i<0)data.projects.push(p);else data.projects[i]=p;
  closeEditor('projectEditor');renderProjects();renderProjectMediaDraft();await saveData();
}

function renderResearch(){
  renderList('researchList',data.research,(item,i)=>row(item.title,`${item.domain||'Technical'} · ${researchStatusLabel(item.status)} · ${item.enabled===false?'Hidden':'Visible'}`,()=>{const slug=blogSlug(item.slug||item.title||'');location.href=`markdown-cms.html?type=study&slug=${encodeURIComponent(slug)}`;},()=>{
    if(confirm(`Delete study "${item.title}"?`)){data.research.splice(i,1);renderResearch();saveData();}
  }));
}
function researchStatusLabel(status){
  return ({research:'Research / Study',architecture:'Architecture Designed',prototype:'Prototype / Partial Validation',implemented:'Implemented & Tested',paused:'Paused / Future Work'})[status]||'Research / Study';
}
function openResearch(i){
  editors.research=i;
  const item=i<0?{type:'Protocol Study',status:'research',featured:false,enabled:true}:data.research[i];
  $('researchEditorTitle').textContent=i<0?'Add technical study':'Edit technical study';
  $('rTitle').value=item.title||'';$('rDomain').value=item.domain||'';$('rCategory').value=item.category||item.domain||'Engineering Research';$('rType').value=item.type||'Protocol Study';$('rStatus').value=item.status||'research';$('rCover').value=item.cover||'';$('rBody').value=item.body||'';$('rCoverStatus').textContent=item.cover?`Current cover: ${item.cover}`:'Upload a cover image for this study.';$('rMediaStatus').textContent='Upload diagrams, photos, GIFs or video clips and insert them into the study body.';
  $('rSummary').value=item.summary||'';$('rScope').value=item.scope||'';$('rFindings').value=item.findings||'';$('rNextSteps').value=item.nextSteps||'';
  $('rReferences').value=Array.isArray(item.references)?item.references.join('\n'):(item.references||'');$('rUpdated').value=item.updated||'';
  $('rFeatured').value=item.featured===false?'false':'true';$('rEnabled').value=item.enabled===false?'false':'true';
  $('researchEditor').hidden=false;$('rTitle').focus();
}
function saveResearch(){
  const i=editors.research,title=$('rTitle').value.trim();
  if(!title)return alert('Enter a study title.');
  const item={title,domain:$('rDomain').value.trim(),category:$('rCategory').value,type:$('rType').value,status:$('rStatus').value,
    cover:$('rCover').value.trim(),body:$('rBody').value,
    summary:$('rSummary').value.trim(),scope:$('rScope').value.trim(),findings:$('rFindings').value.trim(),
    nextSteps:$('rNextSteps').value.trim(),references:$('rReferences').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),
    updated:$('rUpdated').value.trim(),featured:$('rFeatured').value==='true',enabled:$('rEnabled').value==='true'};
  if(i<0)data.research.push(item);else data.research[i]=item;
  closeEditor('researchEditor');renderResearch();saveData();
}


function renderCvChoices(id,items,selected){
  const host=$(id);if(!host)return;host.replaceChildren();
  const seen=new Set();
  (items||[]).forEach(item=>{
    const title=item.title||item.qualification||item.role||'Untitled';
    if(seen.has(title))return;seen.add(title);
    const label=document.createElement('label');label.className='cv-choice';
    const input=document.createElement('input');input.type='checkbox';input.value=title;input.checked=(selected||[]).includes(title);
    const span=document.createElement('span');span.textContent=title;
    label.append(input,span);host.append(label);
  });
}
function renderCvPanel(){
  data.cv||={defaultLength:'two',includeResearch:true,includeCertifications:true,profiles:{},projectTitles:[],skillTitles:[],researchTitles:[]};
  data.cv.profiles||={};
  const profile=data.cv.defaultProfile||$('cvProfile').value||'firmware';
  $('cvProfile').value=profile;
  const defaults={
    firmware:'Embedded firmware engineer focused on Embedded C, microcontroller peripherals, DSP platforms, device-level debugging and reliable firmware development.',
    systems:'Embedded systems engineer focused on hardware-software integration, electronics, firmware architecture, testing and connected embedded devices.',
    industrial:'Industrial IoT engineer focused on embedded connectivity, Ethernet, Modbus, CAN, RS485 and industrial device integration.'
  };
  $('cvSummary').value=data.cv.profiles[profile]?.summary||defaults[profile];
  $('cvDefaultLength').value=data.cv.defaultLength||'two';
  $('cvIncludeResearch').value=data.cv.includeResearch===false?'false':'true';
  $('cvIncludeCertifications').value=data.cv.includeCertifications===false?'false':'true';
  renderCvChoices('cvProjectChoices',data.projects,data.cv.projectTitles||[]);
  renderCvChoices('cvSkillChoices',data.skills,data.cv.skillTitles||[]);
  renderCvChoices('cvResearchChoices',data.research,data.cv.researchTitles||[]);
  const preview=document.querySelector('#panel-cv a[href^="../cv/"]');
  if(preview)preview.href=`../cv/?profile=${encodeURIComponent(profile)}&length=${encodeURIComponent(data.cv.defaultLength)}`;
}
async function saveCvSettings(){
  data.cv||={};data.cv.profiles||={};
  const profile=$('cvProfile').value;
  const labels={firmware:'Embedded Firmware Engineer',systems:'Embedded Systems Engineer',industrial:'Industrial IoT Engineer'};
  data.cv.profiles[profile]={label:labels[profile],summary:$('cvSummary').value.trim()};
  data.cv.defaultProfile=profile;
  data.cv.defaultLength=$('cvDefaultLength').value;
  data.cv.includeResearch=$('cvIncludeResearch').value==='true';
  data.cv.includeCertifications=$('cvIncludeCertifications').value==='true';
  const selected=id=>[...$(id).querySelectorAll('input:checked')].map(x=>x.value);
  data.cv.projectTitles=selected('cvProjectChoices');
  data.cv.skillTitles=selected('cvSkillChoices');
  data.cv.researchTitles=selected('cvResearchChoices');
  await saveData();
  const preview=document.querySelector('#panel-cv a[href^="../cv/"]');
  if(preview)preview.href=`../cv/?profile=${encodeURIComponent(profile)}&length=${encodeURIComponent(data.cv.defaultLength)}`;
  status('CV settings saved. Open Preview CV to verify the selected content before printing.');
}

function renderExperience(){renderList('experienceList',data.experience,(x,i)=>row(x.role,`${x.organization||''} · ${x.period||''} · ${x.domain||'No domain'} · ${x.location||'No location'} · ${(x.achievements||[]).length} achievements`,()=>openExperience(i),()=>{if(confirm(`Delete \"${x.role}\"?`)){data.experience.splice(i,1);renderExperience();saveData();}}));}
function updateExperiencePreview(){
 const val=id=>$(id)?.value?.trim()||'';
 const set=(id,value,fallback)=>{const el=$(id);if(el)el.textContent=value||fallback;};
 set('epOrg',val('eOrg'),'Organisation name');set('epRole',val('eRole'),'Role or programme');set('epPeriod',val('ePeriod'),'Duration');set('epDomain',val('eDomain'),'Industry / domain');set('epLocation',val('eLocation'),'Location');set('epDescription',val('eDescription'),'Organisation description');
 const logo=$('epLogo');logo.replaceChildren();const src=val('eLogo');if(src){const img=document.createElement('img');img.src=src;img.alt=val('eLogoFallback')||val('eOrg')||'Organisation logo';img.onerror=()=>{logo.textContent=val('eLogoFallback')||val('eOrg')||'Logo fallback';};logo.append(img);}else logo.textContent=val('eLogoFallback')||val('eOrg')||'Logo / fallback';
 const list=$('epAchievements');list.replaceChildren();const values=val('eAchievements').split(/\r?\n/).map(v=>v.trim()).filter(Boolean);(values.length?values:['Add achievements, one per line.']).forEach(value=>{const li=document.createElement('li');li.textContent=value;list.append(li);});
}
function openExperience(i){editors.experience=i;const x=i<0?{}:data.experience[i];$('experienceEditorTitle').textContent=i<0?'Add experience':'Edit experience';$('ePeriod').value=x.period||'';$('eRole').value=x.role||'';$('eOrg').value=x.organization||'';$('eLogo').value=x.logo?.src||'';$('eLogoFallback').value=x.logoFallback||x.organization||'';$('eDomain').value=x.domain||'';$('eLocation').value=x.location||'';$('eDescription').value=x.summary||x.description||'';$('eAchievements').value=(x.achievements||[]).join('\n');$('eNote').value=x.note||'';$('experienceEditor').hidden=false;updateExperiencePreview();}
function saveExperience(){const i=editors.experience,old=i<0?{}:data.experience[i],logoSrc=$('eLogo').value.trim(),x={...old,period:$('ePeriod').value.trim(),role:$('eRole').value.trim(),organization:$('eOrg').value.trim(),logo:logoSrc?{src:logoSrc,alt:`${$('eOrg').value.trim()} logo`}:null,logoFallback:$('eLogoFallback').value.trim()||$('eOrg').value.trim(),domain:$('eDomain').value.trim(),location:$('eLocation').value.trim(),summary:$('eDescription').value.trim(),achievements:$('eAchievements').value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean),note:$('eNote').value.trim()};if(!x.role)return alert('Enter a role or program title.');if(!x.logo)delete x.logo;if(i<0)data.experience.push(x);else data.experience[i]=x;closeEditor('experienceEditor');renderExperience();saveData();}
function renderEducation(){renderList('educationList',data.education,(x,i)=>row(x.qualification,`${x.period||''} · ${x.institution||''} ${x.result||''}`,()=>openEducation(i),()=>{if(confirm(`Delete "${x.qualification}"?`)){data.education.splice(i,1);renderEducation();saveData();}}));}
function openEducation(i){editors.education=i;const x=i<0?{}:data.education[i];$('educationEditorTitle').textContent=i<0?'Add education':'Edit education';$('edPeriod').value=x.period||'';$('edQualification').value=x.qualification||'';$('edInstitution').value=x.institution||'';$('edResult').value=x.result||'';$('educationEditor').hidden=false;}
function saveEducation(){const i=editors.education,x={period:$('edPeriod').value.trim(),qualification:$('edQualification').value.trim(),institution:$('edInstitution').value.trim(),result:$('edResult').value.trim()};if(!x.qualification)return alert('Enter a qualification.');if(i<0)data.education.push(x);else data.education[i]=x;closeEditor('educationEditor');renderEducation();saveData();}
function renderCertifications(){renderList('certificationList',data.certifications,(x,i)=>row(x,'Certification / course',()=>openCertification(i),()=>{if(confirm('Delete this certification?')){data.certifications.splice(i,1);renderCertifications();saveData();}}));}
function openCertification(i){editors.certification=i;$('certificationEditorTitle').textContent=i<0?'Add certification':'Edit certification';$('certText').value=i<0?'':data.certifications[i];$('certificationEditor').hidden=false;}
function saveCertification(){const x=$('certText').value.trim(),i=editors.certification;if(!x)return alert('Enter certification details.');
  const normalized=x.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const duplicate=data.certifications.some((item,index)=>index!==i&&String(typeof item==='string'?item:[item.title,item.organization,item.date].filter(Boolean).join(' · ')).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()===normalized);
  if(duplicate)return alert('This certification already exists.');
  if(i<0)data.certifications.push(x);else data.certifications[i]=x;
  closeEditor('certificationEditor');renderCertifications();saveData();
}
function renderCertificateMedia(){
  renderList('certificateMediaList',data.certificationMedia||[],(item,i)=>row(item.title||item.filename||`Certificate ${i+1}`,`${item.issuer||'Issuer not set'} · ${item.date||'Date not set'} · ${item.enabled===false?'Hidden':'Visible'}`,()=>{
    const title=prompt('Certificate title:',item.title||'');if(title===null)return;
    const issuer=prompt('Issuing organization:',item.issuer||'');if(issuer===null)return;
    const date=prompt('Date / year:',item.date||'');if(date===null)return;
    item.title=title.trim();item.issuer=issuer.trim();item.date=date.trim();
    item.enabled=confirm('Show this certificate on the public Certifications tab?');
    renderCertificateMedia();saveData();
  },async()=>{
    if(!confirm(`Delete certificate image "${item.title||item.filename}"?`))return;
    try{
      const response=await window.PORTFOLIO_API('/api/media/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:item.path})});
      if(!response.ok)throw new Error('Could not delete certificate image');
      data.certificationMedia.splice(i,1);renderCertificateMedia();await saveData();
    }catch(e){alert(e.message);}
  }));
}
async function uploadCertificateImages(){
  const files=Array.from($('certificateFiles').files||[]);
  if(!files.length)return alert('Select one or more certificate images.');
  const title=$('certificateTitle').value.trim(),issuer=$('certificateIssuer').value.trim(),date=$('certificateDate').value.trim();
  const statusNode=$('certificateUploadStatus');let success=0;
  for(let i=0;i<files.length;i++){
    const file=files[i];statusNode.textContent=`Uploading ${i+1} of ${files.length}: ${file.name}`;
    try{
      const ext='.'+file.name.split('.').pop().toLowerCase();
      if(!['.jpg','.jpeg','.png','.webp','.pdf'].includes(ext))throw new Error('Use JPG, PNG, WEBP or PDF certificate files.');
      const result=await uploadMediaFile(file);
      data.certificationMedia.push({title:title||file.name.replace(/\\.[^.]+$/,''),issuer,date,path:result.path,type:ext==='.pdf'?'document':'image',filename:result.filename,enabled:true});
      success++;
    }catch(e){console.error(e);statusNode.textContent=`Upload failed: ${e.message}`;}
  }
  $('certificateFiles').value='';renderCertificateMedia();
  if(success)await saveData();
  statusNode.textContent=`Uploaded ${success} of ${files.length} certificate image(s).`;
}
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
const readAsBase64=file=>new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);
});
async function uploadMediaFile(file){
  const allowed=['.jpg','.jpeg','.png','.webp','.gif','.mp4','.webm','.svg','.pdf'];
  const ext='.'+file.name.split('.').pop().toLowerCase();
  if(!allowed.includes(ext))throw new Error(`${file.name}: unsupported format`);
  if(file.size>40*1024*1024)throw new Error(`${file.name}: maximum size is 40 MB`);
  const encoded=await readAsBase64(file);
  const response=await window.PORTFOLIO_API('/api/media',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({filename:file.name,data:encoded})});
  if(!response.ok)throw new Error(`${file.name}: upload failed (${response.status})`);
  return response.json();
}
function refreshProfilePhotoPreview(){
  const host=$('profilePhotoPreview');host.replaceChildren();
  const path=data.profile.photo;
  if(path){const img=document.createElement('img');img.src='../'+path+'?v='+Date.now();img.alt='Current profile photo';host.append(img);}
  else host.textContent='No profile photo uploaded';
}
function renderHeroSlidesList(){
  const host=$('heroSlidesList');if(!host)return;host.replaceChildren();
  const slides=data.appearance.slides||[];
  slides.forEach((slide,index)=>{
    const line=document.createElement('div');line.className='item-row';
    const main=document.createElement('div');main.className='item-row-main';
    const title=document.createElement('strong');title.textContent=`${String(index+1).padStart(2,'0')} · ${slide.kind==='project'?'LATEST PROJECT FEATURE':'BACKGROUND'}`;
    const meta=document.createElement('small');meta.textContent=slide.kind==='project'?(slide.projectName||'Project name not set'):slide.path;
    main.append(title,meta);
    const actions=document.createElement('div');actions.className='item-actions';
    const up=document.createElement('button');up.textContent='↑';up.disabled=index===0;up.title='Move earlier';up.addEventListener('click',()=>{[slides[index-1],slides[index]]=[slides[index],slides[index-1]];renderHeroSlidesList();saveData();});
    const down=document.createElement('button');down.textContent='↓';down.disabled=index===slides.length-1;down.title='Move later';down.addEventListener('click',()=>{[slides[index+1],slides[index]]=[slides[index],slides[index+1]];renderHeroSlidesList();saveData();});
    const remove=document.createElement('button');remove.className='danger';remove.textContent='Delete';remove.addEventListener('click',async()=>{if(!confirm('Remove this slide from the homepage rotation?'))return;slides.splice(index,1);renderHeroSlidesList();await saveData();});
    actions.append(up,down,remove);line.append(main,actions);host.append(line);
  });
  $('backgroundFileStatus').textContent=`${slides.length} slide(s) configured · ${slides.filter(x=>x.kind==='background').length} backgrounds · ${slides.filter(x=>x.kind==='project').length} project feature(s) · changes every 5 seconds`;
}

function updatePublicThemePreview(theme){
  const preview=$('appearancePreview');
  if(!preview)return;
  const value=theme==='light'?'light':'midnight';
  preview.dataset.theme=value;
}
function updateLayoutPreview(layout){
  const preview=$('appearancePreview');
  if(!preview)return;
  const allowed=['split','centered','dashboard','editorial'];
  const value=allowed.includes(layout)?layout:'split';
  preview.dataset.layout=value;
  preview.setAttribute('aria-label',`Live hero preview: ${value} layout`);
  document.querySelectorAll('input[name="layoutChoice"]').forEach(r=>{
    const card=r.closest('.layout-choice');
    if(card)card.classList.toggle('is-previewing',r.value===value);
  });
}

function renderAppearancePanel(){
  const ap=data.appearance||(data.appearance={});ap.slides||=[];
  const adminPublicTheme=ap.siteTheme==='light'?'light':'midnight';ap.siteTheme=adminPublicTheme;if($('siteTheme')) $('siteTheme').value=adminPublicTheme;document.querySelectorAll('input[name="themeChoice"]').forEach(r=>r.checked=r.value===adminPublicTheme);updatePublicThemePreview(adminPublicTheme);
  ap.siteLayout||='split';if($('siteLayout'))$('siteLayout').value=ap.siteLayout;document.querySelectorAll('input[name="layoutChoice"]').forEach(r=>r.checked=r.value===ap.siteLayout);updateLayoutPreview(ap.siteLayout);
  const crop=(ap.profilePhotoPosition||'50% 35%').split(/\s+/);
  $('dpHorizontal').value=Number(crop[0]?.replace('%','')||50);
  $('dpPosition').value=Number(crop[1]?.replace('%','')||35);
  $('dpZoom').value=Number(ap.profilePhotoZoom||1);
  $('dpPositionLabel').textContent=$('dpPosition').value+'%';
  $('dpHorizontalLabel').textContent=$('dpHorizontal').value+'%';
  $('dpZoomLabel').textContent=Number($('dpZoom').value).toFixed(2)+'×';
  $('heroOverlay').value=Number(ap.overlayOpacity??68);$('overlayValue').textContent=$('heroOverlay').value+'%';
  $('appearancePreviewName').textContent=data.profile.name||'Darsh Patel';
  $('appearancePreviewRole').textContent=data.profile.role||'Embedded Systems & Firmware Engineer';
  const dp=$('appearanceDpPreview');dp.replaceChildren();const previewCircle=$('appearancePreviewDp');previewCircle.replaceChildren();
  if(data.profile.photo){const img=document.createElement('img');img.src='../'+data.profile.photo+'?v='+Date.now();img.alt='Profile DP preview';dp.append(img);previewCircle.append(img.cloneNode());}
  else{dp.textContent='No profile photo uploaded';previewCircle.textContent='DP';}
  [dp,previewCircle].forEach(host=>{const img=host.querySelector('img');if(img){img.style.width='100%';img.style.height='100%';img.style.objectFit='cover';img.style.objectPosition=`${$('dpHorizontal').value}% ${$('dpPosition').value}%`;img.style.transform=`scale(${$('dpZoom').value})`;img.style.transformOrigin='center';}});
  const bg=$('appearancePreviewBg');
  const first=ap.slides?.[0]?.path||ap.background;
  if(first){const opacity=Math.max(.25,Math.min(.9,Number(ap.overlayOpacity??68)/100));bg.style.backgroundImage=`linear-gradient(115deg,rgba(7,20,31,${opacity}),rgba(7,20,31,${Math.min(.94,opacity+.12)})),url("../${first}")`;}
  else bg.style.backgroundImage='radial-gradient(circle at 75% 40%,#1b5666,transparent 45%),linear-gradient(120deg,#0b1b2a,#183b4b)';
  renderHeroSlidesList();
}
async function uploadAppearanceDp(){
  const file=$('appearanceDpFile').files?.[0];if(!file)return alert('Choose your DP image first.');
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))return alert('DP must be JPG, PNG or WEBP.');
  try{
    status('Uploading profile photograph…');
    const result=await uploadMediaFile(file);
    data.profile.photo=result.path;
    const x=$('dpHorizontal').value,y=$('dpPosition').value;data.appearance.profilePhotoPosition=`${x}% ${y}%`;data.appearance.profilePhotoZoom=Number($('dpZoom').value);
    await saveData();$('appearanceDpFile').value='';if(selectedDpPreviewUrl){URL.revokeObjectURL(selectedDpPreviewUrl);selectedDpPreviewUrl='';}refreshProfilePhotoPreview();renderAppearancePanel();
    status('Profile DP updated');
  }catch(e){alert(e.message);status('DP upload failed');}
}
async function removeAppearanceDp(){
  if(!data.profile.photo)return;
  if(!confirm('Remove your current profile photograph?'))return;
  const old=data.profile.photo;data.profile.photo='';
  await saveData();
  try{await window.PORTFOLIO_API('/api/media/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:old})});}catch(e){console.warn(e);}
  refreshProfilePhotoPreview();renderAppearancePanel();
}
async function uploadHeroBackground(){
  const file=$('heroBackgroundFile').files?.[0];if(!file)return alert('Choose a background image or SVG first.');
  const ext='.'+file.name.split('.').pop().toLowerCase();
  if(!['.jpg','.jpeg','.png','.webp','.svg'].includes(ext))return alert('Use JPG, PNG, WEBP or SVG.');
  const kind=$('heroSlideType').value;
  const projectName=$('heroSlideProjectName').value.trim();
  if(kind==='project'&&!projectName)return alert('Enter the project name for the visible watermark.');
  try{
    status('Uploading homepage slide…');
    const result=await uploadMediaFile(file);
    data.appearance.slides||=[];
    data.appearance.slides.push({path:result.path,kind,projectName:kind==='project'?projectName:'',enabled:true});
    data.appearance.overlayOpacity=Number($('heroOverlay').value);
    await saveData();$('heroBackgroundFile').value='';$('heroSlideProjectName').value='';
    renderAppearancePanel();status(`Homepage slide added · ${data.appearance.slides.length} total`);
    if(data.appearance.slides.length<5)alert(`Slide added. Add ${5-data.appearance.slides.length} more background slide(s) to reach the recommended minimum of 5.`);
  }catch(e){console.error(e);alert(e.message);status('Background upload failed');}
}
async function removeHeroBackground(){
  if(!(data.appearance.slides||[]).length&&!data.appearance.background)return;
  if(!confirm('Remove all homepage slides and restore the default background?'))return;
  data.appearance.slides=[];data.appearance.background='';data.appearance.backgroundType='';
  await saveData();renderAppearancePanel();
}
async function saveAppearanceSettings(){
  data.appearance.overlayOpacity=Number($('heroOverlay').value);
  data.appearance.profilePhotoPosition=`${$('dpHorizontal').value}% ${$('dpPosition').value}%`;
  data.appearance.profilePhotoZoom=Number($('dpZoom').value);
  await saveData();renderAppearancePanel();
}
async function uploadProfilePhoto(){
  const file=$('profilePhotoFile').files?.[0];if(!file)return alert('Choose a profile photo first.');
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))return alert('Profile photo must be JPG, PNG or WEBP.');
  try{
    status('Uploading profile photograph…');
    const result=await uploadMediaFile(file);
    data.profile.photo=result.path;
    await saveData();refreshProfilePhotoPreview();$('profilePhotoFile').value='';
    status('Profile photo updated');
  }catch(e){console.error(e);alert(e.message);status('Profile photo upload failed');}
}
async function removeProfilePhoto(){
  const old=data.profile.photo;if(!old)return;
  if(!confirm('Remove the current profile photograph?'))return;
  data.profile.photo='';
  await saveData();
  try{await window.PORTFOLIO_API('/api/media/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:old})});}catch(e){console.warn(e);}
  refreshProfilePhotoPreview();
}
function renderMediaList(){
  renderList('mediaList',data.media,(item,i)=>row(item.title||item.filename,`${(item.type||'photo').toUpperCase()} · ${item.description||item.path} · ${item.enabled===false?'Hidden':'Visible'}`,()=>{
    const title=prompt('Media title:',item.title||'');if(title===null)return;
    const description=prompt('Media description:',item.description||'');if(description===null)return;
    item.title=title.trim();item.description=description.trim();
    const visible=confirm('Show this media on the public portfolio? Click Cancel to hide it.');
    item.enabled=visible;renderMediaList();saveData();
  },async()=>{
    if(!confirm(`Delete "${item.title||item.filename}" and its uploaded file?`))return;
    try{
      const r=await window.PORTFOLIO_API('/api/media/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:item.path})});
      if(!r.ok)throw new Error('Could not delete media file');
      data.media.splice(i,1);renderMediaList();await saveData();
    }catch(e){alert(e.message);}
  }));
}
async function uploadSelectedMedia(){
  const files=Array.from($('mediaFiles').files||[]);
  if(!files.length)return alert('Select at least one photo, GIF or video.');
  const title=$('mediaTitle').value.trim(),description=$('mediaDescription').value.trim();
  const statusNode=$('mediaUploadStatus');
  let success=0;
  for(let i=0;i<files.length;i++){
    statusNode.textContent=`Uploading ${i+1} of ${files.length}: ${files[i].name}`;
    try{
      const result=await uploadMediaFile(files[i]);
      data.media.push({title:title||files[i].name.replace(/\.[^.]+$/,''),description,path:result.path,type:result.type,filename:result.filename,enabled:true});
      success++;
    }catch(e){console.error(e);statusNode.textContent=e.message;}
  }
  if(success)await saveData();
  renderMediaList();$('mediaFiles').value='';
  statusNode.textContent=`Uploaded ${success} of ${files.length} file(s).`;
  if(success)status(`Media library updated · ${data.media.length} item(s)`);
}
async function uploadResume(){
  const file=$('resumeFile').files?.[0];if(!file)return alert('Choose a PDF file first.');
  if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf'))return alert('Only PDF files are accepted.');
  if(file.size>10*1024*1024)return alert('PDF must be 10 MB or smaller.');
  status('Uploading CV PDF…');
  const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});
  try{
    const response=await window.PORTFOLIO_API('/api/resume',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({filename:file.name,data:base64})});
    if(!response.ok)throw new Error(`Server returned ${response.status}`);
    const result=await response.json();data.contacts.resume=result.path;data.profile.resume=result.path;
    await saveData();fillContacts();$('resumeFile').value='';status('CV uploaded and Download CV updated');
  }catch(e){console.error(e);status('CV upload failed');alert(`Could not upload CV: ${e.message}`);}
}

function blogSlug(value){return String(value||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function parseBlogMarkdownFile(raw,fileName){
  let source=String(raw||'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  const meta={};
  // Accept strict YAML front matter at the start, including CRLF/BOM and blank lines.
  const fm=source.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if(fm){
    const lines=fm[1].split('\n');
    for(let i=0;i<lines.length;i++){
      const m=lines[i].match(/^([A-Za-z][\w-]*)\s*:\s*(.*)$/);if(!m)continue;
      const key=m[1].toLowerCase();let value=m[2].trim();
      if(value==='|'||value==='>'){
        const block=[];while(i+1<lines.length&&/^\s+/.test(lines[i+1]))block.push(lines[++i].trim());
        meta[key]=value==='>'?block.join(' '):block.join('\n');continue;
      }
      if(value===''){
        const items=[];let j=i+1;while(j<lines.length&&/^\s*-\s+/.test(lines[j]))items.push(lines[j++].replace(/^\s*-\s+/, '').trim().replace(/^['"]|['"]$/g,''));
        if(items.length){meta[key]=items;i=j-1;}else meta[key]='';continue;
      }
      if((value.startsWith('"')&&value.endsWith('"'))||(value.startsWith("'")&&value.endsWith("'")))value=value.slice(1,-1);
      if(/^\[.*\]$/.test(value))value=value.slice(1,-1).split(',').map(x=>x.trim().replace(/^['"]|['"]$/g,'')).filter(Boolean);
      else { const continuation=[]; while(i+1<lines.length && /^\s{2,}\S/.test(lines[i+1]) && !/^\s+-\s+/.test(lines[i+1])) continuation.push(lines[++i].trim()); if(continuation.length)value += ' ' + continuation.join(' '); }
      meta[key]=value;
    }
    source=source.slice(fm[0].length).replace(/^\s*\n/,'');
  }
  const h1=source.match(/^#\s+(.+)$/m);
  const title=String(meta.title||h1?.[1]||fileName.replace(/\.(md|markdown)$/i,'')).trim();
  if(h1 && !meta.title)source=source.replace(h1[0]+'\n','');
  const firstParagraph=source.split(/\n\s*\n/).map(x=>x.trim()).find(x=>x&&!/^#{1,6}\s/.test(x)&&!/^```/.test(x)&&!/^\|/.test(x)&&!/^>/.test(x));
  const excerpt=String(meta.excerpt||meta.description||firstParagraph||'').replace(/[*_`>#\[\]]/g,'').replace(/\s+/g,' ').trim().slice(0,260);
  const tags=Array.isArray(meta.tags)?meta.tags:String(meta.tags||'').split(',').map(x=>x.trim()).filter(Boolean);
  const published=String(meta.published||'').toLowerCase()==='true';
  return {title,slug:blogSlug(meta.slug||title),category:String(meta.category||'Embedded Firmware'),date:String(meta.date||new Date().toISOString().slice(0,10)).slice(0,10),excerpt,cover:String(meta.cover||meta.image||''),tags,body:source.trim(),published,updated:new Date().toISOString()};
}
async function importBlogMarkdown(file){
  if(!file)return;
  if(!/\.(md|markdown)$/i.test(file.name))return alert('Choose a Markdown .md file.');
  if(file.size>2*1024*1024)return alert('Markdown file must be 2 MB or smaller.');
  try{
    const item=parseBlogMarkdownFile(await file.text(),file.name);
    openBlog(-1);
    $('blogTitle').value=item.title;$('blogSlug').value=item.slug;$('blogCategory').value=item.category;$('blogDate').value=item.date;$('blogExcerpt').value=item.excerpt;$('blogCover').value=item.cover;$('blogTags').value=item.tags.join(', ');$('blogBody').value=item.body;$('blogPublished').checked=item.published;
    $('blogMarkdownStatus').textContent=`Imported “${item.title}”. Review the details, then click Save article.`;
    $('blogEditorTitle').textContent='Review imported Markdown article';
    $('blogEditor').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(error){alert(`Markdown import failed: ${error.message}`);}
}
function renderBlogs(){
  data.blog ||= [];
  renderList('blogList',data.blog,(item,i)=>row(item.title||'Untitled article',`${item.category||'Technical'} · ${item.published?'Published':'Draft'} · ${item.date||'No date'}`,()=>{const slug=blogSlug(item.slug||item.title||'');location.href=`markdown-cms.html?type=blog&slug=${encodeURIComponent(slug)}`;},()=>{if(confirm(`Delete blog article "${item.title||'Untitled'}"?`)){data.blog.splice(i,1);renderBlogs();saveData();}}));
}
function openBlog(i){
  editors.blog=i;const item=i<0?{title:'',slug:'',category:'Embedded Firmware',date:new Date().toISOString().slice(0,10),excerpt:'',cover:'',tags:[],body:'',published:false}:data.blog[i];
  $('blogEditorTitle').textContent=i<0?'New blog article':'Edit blog article';
  $('blogTitle').value=item.title||'';$('blogSlug').value=item.slug||'';$('blogCategory').value=item.category||'';$('blogDate').value=item.date||'';$('blogExcerpt').value=item.excerpt||'';$('blogCover').value=item.cover||'';$('blogTags').value=(item.tags||[]).join(', ');$('blogBody').value=item.body||'';$('blogPublished').checked=item.published===true;
  $('blogEditor').hidden=false;$('blogEditor').scrollIntoView({behavior:'smooth',block:'center'});
}
async function saveBlog(){
  const title=$('blogTitle').value.trim();if(!title)return alert('Enter an article title.');
  const item={title,slug:blogSlug($('blogSlug').value.trim()||title),category:$('blogCategory').value.trim()||'Technical',date:$('blogDate').value,excerpt:$('blogExcerpt').value.trim(),cover:$('blogCover').value.trim(),tags:$('blogTags').value.split(',').map(x=>x.trim()).filter(Boolean),body:$('blogBody').value,published:$('blogPublished').checked,updated:new Date().toISOString()};
  if(editors.blog<0)data.blog.push(item);else data.blog[editors.blog]=item;
  $('blogEditor').hidden=true;renderBlogs();const ok=await saveData();if(!ok)alert('The article could not be saved. Check your Worker URL, login session and GitHub token permissions.');
}

function renderAll(){fillProfile();fillAbout();fillContacts();fillSectionCopy();renderSkills();renderProjects();renderResearch();renderCvPanel();renderExperience();renderEducation();renderCertifications();renderCertificateMedia();renderLinks();renderQuotes();renderMediaList();renderBlogs();refreshProfilePhotoPreview();renderAppearancePanel();}
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));
  document.querySelectorAll('.section-panel').forEach(x=>x.classList.toggle('active',x.id===`panel-${btn.dataset.tab}`));
}));
$('saveProfile').addEventListener('click',()=>{collectProfile();saveData();});
$('saveHeroProfile').addEventListener('click',()=>{collectHeroProfile();saveData();});
$('saveAbout').addEventListener('click',()=>{collectAbout();saveData();});
$('saveSkillsCopy').addEventListener('click',()=>saveSectionCopy('skills'));
$('saveProjectsCopy').addEventListener('click',()=>saveSectionCopy('projects'));
$('saveExperienceCopy').addEventListener('click',()=>saveSectionCopy('experience'));
$('saveEducationCopy').addEventListener('click',()=>saveSectionCopy('education'));
$('addFact').addEventListener('click',()=>openFact(-1));$('saveFact').addEventListener('click',saveFact);$('cancelFact').addEventListener('click',()=>closeEditor('factEditor'));
$('addSkill').addEventListener('click',()=>openSkill(-1));$('saveSkill').addEventListener('click',saveSkill);$('cancelSkill').addEventListener('click',()=>closeEditor('skillEditor'));
$('addProject').addEventListener('click',()=>openProject(-1));$('saveProject').addEventListener('click',saveProject);$('cancelProject').addEventListener('click',()=>closeEditor('projectEditor'));
$('addBlog').addEventListener('click',()=>{location.href='markdown-cms.html?type=blog';});$('saveBlog').addEventListener('click',saveBlog);$('cancelBlog').addEventListener('click',()=>{$('blogEditor').hidden=true;});
$('blogMarkdownFile')?.addEventListener('change',async event=>{const file=event.target.files?.[0];await importBlogMarkdown(file);event.target.value='';});
$('uploadBlogCover').addEventListener('click',async()=>{
  const file=$('blogCoverFile').files?.[0];if(!file)return alert('Choose an image file first.');
  if(!['image/jpeg','image/png','image/webp','image/gif','image/svg+xml'].includes(file.type))return alert('Choose JPG, PNG, WebP, GIF or SVG.');
  try{status('Uploading blog cover…');const result=await uploadMediaFile(file);$('blogCover').value=result.path;$('blogCoverStatus').textContent=`Uploaded: ${result.path}`;status('Blog cover uploaded · save the article to publish the path');}
  catch(error){alert(error.message);status('Blog cover upload failed');}
});


$('uploadBlogMedia').addEventListener('click',async()=>{
  const files=Array.from($('blogMediaFiles').files||[]);if(!files.length)return alert('Choose one or more article media files.');
  let inserted=0;
  for(const file of files){
    try{const result=await uploadMediaFile(file);const path=result.path;const ext='.'+file.name.split('.').pop().toLowerCase();
      let markdown='';if(['.mp4','.webm'].includes(ext))markdown=`\n\n![Video: ${file.name}](${path})\n\n`;else if(ext==='.pdf')markdown=`\n\n[Open PDF: ${file.name}](${path})\n\n`;else markdown=`\n\n![${file.name}](${path})\n\n`;
      $('blogBody').value+=$('blogBody').value.trim()?markdown:markdown.trimStart();inserted++;
    }catch(error){alert(`${file.name}: ${error.message}`);}
  }
  $('blogMediaFiles').value='';$('blogMediaStatus').textContent=`Uploaded and inserted ${inserted} file(s). Save the article to keep the references.`;
});
$('uploadResearchCover').addEventListener('click',async()=>{
  const file=$('rCoverFile').files?.[0];if(!file)return alert('Choose a cover image first.');
  if(!['image/jpeg','image/png','image/webp','image/gif','image/svg+xml'].includes(file.type))return alert('Choose JPG, PNG, WebP, GIF or SVG.');
  try{status('Uploading study cover…');const result=await uploadMediaFile(file);$('rCover').value=result.path;$('rCoverStatus').textContent=`Uploaded: ${result.path}`;status('Study cover uploaded · save the study to keep the path');}
  catch(error){alert(error.message);status('Study cover upload failed');}
});
$('uploadResearchMedia').addEventListener('click',async()=>{
  const files=Array.from($('researchMediaFiles').files||[]);if(!files.length)return alert('Choose one or more study media files.');
  let inserted=0;
  for(const file of files){
    try{const result=await uploadMediaFile(file);const path=result.path;const ext='.'+file.name.split('.').pop().toLowerCase();
      let markdown='';if(['.mp4','.webm'].includes(ext))markdown=`\n\n![video](${path})\n\n`;else if(ext==='.pdf')markdown=`\n\n[Open ${file.name}](${path})\n\n`;else markdown=`\n\n![${file.name}](${path})\n\n`;
      $('rBody').value+=$('rBody').value.trim()?markdown:markdown.trimStart();inserted++;
    }catch(error){alert(`${file.name}: ${error.message}`);}
  }
  $('researchMediaFiles').value='';$('rMediaStatus').textContent=`Uploaded and inserted ${inserted} media file(s). Save the study to keep the references.`;
});
$('cvProfile').addEventListener('change',renderCvPanel);$('saveCvSettings').addEventListener('click',saveCvSettings);
$('addResearch').addEventListener('click',()=>{location.href='markdown-cms.html?type=study';});$('saveResearch').addEventListener('click',saveResearch);$('cancelResearch').addEventListener('click',()=>closeEditor('researchEditor'));
$('addExperience').addEventListener('click',()=>openExperience(-1));$('saveExperience').addEventListener('click',saveExperience);$('cancelExperience').addEventListener('click',()=>closeEditor('experienceEditor'));['ePeriod','eRole','eOrg','eLogo','eLogoFallback','eDomain','eLocation','eDescription','eAchievements','eNote'].forEach(id=>$(id).addEventListener('input',updateExperiencePreview));
$('addEducation').addEventListener('click',()=>openEducation(-1));$('saveEducation').addEventListener('click',saveEducation);$('cancelEducation').addEventListener('click',()=>closeEditor('educationEditor'));
$('addCertification').addEventListener('click',()=>openCertification(-1));$('saveCertification').addEventListener('click',saveCertification);$('cancelCertification').addEventListener('click',()=>closeEditor('certificationEditor'));
$('uploadCertificates').addEventListener('click',uploadCertificateImages);
$('saveContact').addEventListener('click',()=>{collectContacts();saveData();});
$('uploadResume').addEventListener('click',uploadResume);
$('addLink').addEventListener('click',()=>openLink(-1));$('saveLink').addEventListener('click',saveLink);$('cancelLink').addEventListener('click',()=>closeEditor('linkEditor'));
$('addQuote').addEventListener('click',()=>openQuote(-1));$('saveQuote').addEventListener('click',saveQuote);$('cancelQuote').addEventListener('click',()=>closeEditor('quoteEditor'));
$('uploadProfilePhoto').addEventListener('click',uploadProfilePhoto);
const syncThemeChoices=()=>{
  document.querySelectorAll('input[name="themeChoice"]').forEach(r=>r.checked=r.value===$('siteTheme').value);
  updatePublicThemePreview($('siteTheme').value);
};
document.querySelectorAll('input[name="themeChoice"]').forEach(r=>r.addEventListener('change',()=>{
  $('siteTheme').value=r.value;updatePublicThemePreview(r.value);
}));
$('siteTheme').addEventListener('change',syncThemeChoices);
$('saveSiteTheme').addEventListener('click',async()=>{
  const selected=$('siteTheme').value;
  data.appearance.siteTheme=selected;
  const saved=await saveData();
  if(saved){
    document.documentElement.dataset.theme=selected;
    updatePublicThemePreview(selected);
    document.documentElement.classList.add('theme-ready');
    
    syncThemeChoices();
    if($('themeSaveHint'))$('themeSaveHint').textContent='Saved successfully: '+$('siteTheme').selectedOptions[0].textContent;
    status('Website theme saved successfully · refresh the public site');
  }else if($('themeSaveHint')){
    $('themeSaveHint').textContent='Save failed. Check the Worker connection and login session.';
  }
});


$('siteLayout')?.addEventListener('change',()=>{
  document.querySelectorAll('input[name="layoutChoice"]').forEach(r=>r.checked=r.value===$('siteLayout').value);
  updateLayoutPreview($('siteLayout').value);
});
document.querySelectorAll('input[name="layoutChoice"]').forEach(r=>r.addEventListener('change',()=>{
  if(r.checked&&$('siteLayout'))$('siteLayout').value=r.value;
  if(r.checked)updateLayoutPreview(r.value);
}));
$('saveSiteLayout')?.addEventListener('click',async()=>{
  const selected=$('siteLayout').value;
  data.appearance=data.appearance||{};
  data.appearance.siteLayout=selected;
  const saved=await saveData();
  if(saved){
    document.documentElement.dataset.layout=selected;
    if($('layoutSaveHint'))$('layoutSaveHint').textContent='Saved successfully: '+$('siteLayout').selectedOptions[0].textContent;
    status('Website layout saved · refresh the public site');
  }else if($('layoutSaveHint')){
    $('layoutSaveHint').textContent='Save failed. Check the Worker connection and login session.';
  }
});

let selectedDpPreviewUrl='';
function previewSelectedDp(file){
  if(selectedDpPreviewUrl){URL.revokeObjectURL(selectedDpPreviewUrl);selectedDpPreviewUrl='';}
  const dpHost=$('appearanceDpPreview'),heroHost=$('appearancePreviewDp');
  if(!file){
    renderAppearancePanel();
    return;
  }
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){
    if(dpHost)dpHost.textContent='Please choose a JPG, PNG or WEBP image.';
    return;
  }
  selectedDpPreviewUrl=URL.createObjectURL(file);
  [dpHost,heroHost].forEach(host=>{
    if(!host)return;
    host.replaceChildren();
    const img=document.createElement('img');
    img.src=selectedDpPreviewUrl;img.alt='Selected profile photograph preview';
    img.style.cssText='width:100%;height:100%;max-height:220px;object-fit:cover;border-radius:10px';
    host.append(img);
  });
  updateDPCrop();
}
$('appearanceDpFile').addEventListener('change',e=>previewSelectedDp(e.target.files?.[0]));
$('profilePhotoFile')?.addEventListener('change',e=>previewSelectedDp(e.target.files?.[0]));

$('appearanceUploadDp').addEventListener('click',uploadAppearanceDp);
$('appearanceRemoveDp').addEventListener('click',removeAppearanceDp);
$('uploadHeroBackground').addEventListener('click',uploadHeroBackground);
$('removeHeroBackground').addEventListener('click',removeHeroBackground);
$('heroOverlay').addEventListener('input',()=>{
  $('overlayValue').textContent=$('heroOverlay').value+'%';
  data.appearance.overlayOpacity=Number($('heroOverlay').value);
  renderAppearancePanel();
});
$('heroOverlay').addEventListener('change',saveAppearanceSettings);
function updateDPCrop(){
  const x=$('dpHorizontal').value,y=$('dpPosition').value,z=$('dpZoom').value;
  $('dpPositionLabel').textContent=y+'%';$('dpHorizontalLabel').textContent=x+'%';$('dpZoomLabel').textContent=Number(z).toFixed(2)+'×';
  data.appearance.profilePhotoPosition=`${x}% ${y}%`;data.appearance.profilePhotoZoom=Number(z);
  const img=$('appearanceDpPreview').querySelector('img');
  if(img){img.style.objectPosition=`${x}% ${y}%`;img.style.transform=`scale(${z})`;img.style.transformOrigin='center';}
  const hero=$('appearancePreviewDp').querySelector('img');
  if(hero){hero.style.objectPosition=`${x}% ${y}%`;hero.style.transform=`scale(${z})`;hero.style.transformOrigin='center';}
}
['dpPosition','dpHorizontal','dpZoom'].forEach(id=>$(id).addEventListener('input',updateDPCrop));
['dpPosition','dpHorizontal','dpZoom'].forEach(id=>$(id).addEventListener('change',saveAppearanceSettings));
$('removeProfilePhoto').addEventListener('click',removeProfilePhoto);
$('uploadMedia').addEventListener('click',uploadSelectedMedia);
$('exportBtn').addEventListener('click',download);$('exportBackup').addEventListener('click',download);
$('importBtn').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async()=>{const f=fileInput.files?.[0];if(!f)return;try{data=ensureShape(JSON.parse(await f.text()));renderAll();await saveData();}catch(e){alert(`Import failed: ${e.message}`);}fileInput.value='';});
$('restoreDefault').addEventListener('click',async()=>{if(!confirm('Reload the currently saved data/portfolio.json and discard unsaved browser drafts?'))return;try{const r=await fetch('../data/portfolio.json',{cache:'no-store'});if(!r.ok)throw new Error('Could not load saved website data');data=ensureShape(await r.json());localStorage.removeItem('darshPortfolioDraft');renderAll();status('Loaded saved website data');}catch(e){alert(e.message);}});
(async()=>{try{const r=await fetch('../data/portfolio.json?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('Portfolio JSON not found');data=ensureShape(await r.json());renderAll();status('Connected · all sections ready');}catch(e){status('Could not load portfolio JSON. Check that data/portfolio.json is published.');console.error(e);}})();
})();
