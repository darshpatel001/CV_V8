(() => {
'use strict';
const host=document.getElementById('projectPageContent');
const slug=value=>String(value||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const params=new URLSearchParams(location.search);
const wanted=params.get('project')||'';
document.getElementById('projectYear').textContent=new Date().getFullYear();
fetch('data/portfolio.json?v='+Date.now(),{cache:'no-store'})
.then(r=>{if(!r.ok)throw new Error('Could not load portfolio data');return r.json();})
.then(data=>{
 const project=(data.projects||[]).find(p=>slug(p.title)===wanted);
 if(!project)throw new Error('This project could not be found. It may have been renamed or removed.');
 document.title=(project.title||'Project')+' | Darsh Patel';
 host.replaceChildren();
 host.append(el('p','project-page-kicker',project.eyebrow||'ENGINEERING PROJECT'));
 host.append(el('h1','project-page-title',project.title||'Project'));
 host.append(el('p','project-page-description',project.description||''));
 const tags=el('div','project-page-tags');
 String(project.technologies||'').split(/[·,|]/).map(x=>x.trim()).filter(Boolean).forEach(x=>tags.append(el('span','',x)));
 if(tags.children.length)host.append(tags);
 const actions=el('div','project-page-actions');
 if(project.url){const link=el('a','button button-primary','View project source ↗');link.href=project.url;link.target='_blank';link.rel='noopener noreferrer';actions.append(link);}
 const back=el('a','button button-secondary','← All projects');back.href='index.html#projects';actions.append(back);host.append(actions);
 host.append(el('h2','project-page-media-heading','Project photos, GIF demonstrations & videos'));
 const gallery=el('div','project-page-media');
 const items=(project.media||[]).filter(item=>item&&item.path&&item.enabled!==false);
 if(!items.length)gallery.append(el('p','project-page-empty','No project media has been added yet. Open the Admin Panel → Projects → Edit this project to attach photos, animated GIFs or videos.'));
 items.forEach(item=>{
   const figure=el('figure');
   const frame=el('div','frame');
   if(item.type==='video'){
     const video=el('video');video.src=item.path;video.controls=true;video.preload='metadata';video.playsInline=true;if(item.poster)video.poster=item.poster;frame.append(video);
   }else if(item.type==='document'||String(item.path).toLowerCase().endsWith('.pdf')){
     const doc=el('a','project-document-link','Open project document (PDF) ↗');doc.href=item.path;doc.target='_blank';doc.rel='noopener';frame.append(doc);
   }else{
     const image=el('img');image.src=item.path;image.alt=item.title||project.title||'Project media';image.loading='lazy';frame.append(image);
   }
   const caption=el('figcaption','',item.title||item.filename||'Project media');
   if(item.description)caption.append(el('small','',item.description));
   figure.append(frame,caption);gallery.append(figure);
 });
 host.append(gallery);
})
.catch(error=>{host.replaceChildren(el('div','project-page-error',error.message));});
})();