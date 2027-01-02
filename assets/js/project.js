(() => {
"use strict";
const $=s=>document.querySelector(s);
const slug=value=>String(value||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const canonical=value=>String(value||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
const projectKey=value=>{
 const key=slug(value);
 if(["image-steganography-using-lsb","image-steganography-using-lsb-encoding-decoding"].includes(key))return "image-steganography-using-lsb-encoding-decoding";
 if(["i2c-smart-switch-module-wch32v003","i-c-smart-switch-module-wch32v003"].includes(key))return "i-c-smart-switch-module-wch32v003";
 return key;
};
const projectIdentity=p=>{
 if(!p)return "";
 return projectKey(p.slug||p.id?.replace(/^project-/,"")||p.title||"");
};
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const year=$("#projectYear");if(year)year.textContent=new Date().getFullYear();
function card(p,i){
 const media=(p.media||[]).find(m=>m&&m.path&&m.enabled!==false);
 const img=p.cover||p.thumbnail||(media&&media.type!=="video"&&media.type!=="document"?media.path:"");
 const identity=projectIdentity(p)||slug(p.title);
 return `<a class="project-catalogue-card" href="project.html?project=${encodeURIComponent(identity)}">
 <div class="catalogue-image">${media&&media.type==="video"?`<video src="${esc(media.path)}" muted playsinline preload="metadata"></video>`:(img?`<img src="${esc(img)}" alt="${esc(p.title||'Engineering project')}" width="640" height="360" loading="lazy" decoding="async">`:`<div class="project-thumb-empty">PROJECT PREVIEW</div>`)}</div>
 <div class="catalogue-card-body"><span class="catalogue-kicker">${esc(p.eyebrow||String(p.category||"ENGINEERING PROJECT").toUpperCase())}</span>
 <h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="catalogue-tags">${String(p.technologies||"").split(/[·,|]/).map(x=>x.trim()).filter(Boolean).slice(0,4).map(x=>`<span>${esc(x)}</span>`).join("")}</div><span class="catalogue-read">View project details ↗</span></div></a>`;
}
function renderMarkdown(source){
 if(window.marked){
  const renderer=new marked.Renderer();
  renderer.code=({text,lang})=>lang==="mermaid"?`<pre class="mermaid">${esc(text)}</pre>`:`<pre><code class="language-${esc(lang||"text")}">${esc(text)}</code></pre>`;
  const html=marked.parse(String(source||""),{gfm:true,breaks:false,renderer});
  return window.DOMPurify?DOMPurify.sanitize(html,{ADD_TAGS:["video","source","figure","figcaption"],ADD_ATTR:["controls","playsinline","preload","src","type","loading","allowfullscreen"]}):`<pre class="project-markdown-source">${esc(source)}</pre>`;
 }
 return `<pre class="project-markdown-source">${esc(source)}</pre>`;
}
function resolveMarkdownMedia(html,documentPath){
 const template=document.createElement("template");template.innerHTML=html;
 const rootBase=new URL("./",location.href);
 const docBase=documentPath?new URL(".",new URL(documentPath,rootBase)):rootBase;
 template.content.querySelectorAll("[src],[href]").forEach(node=>{
  for(const attr of ["src","href"]){
   const value=node.getAttribute(attr);if(!value||/^(https?:|mailto:|tel:|#|data:|blob:)/i.test(value))continue;
   const clean=value.replace(/^\.\//,"").replace(/^\//,"");
   // Uploaded media paths are repository-root relative, never relative to content/projects/.
   const rootAsset=/^(media|assets|files|cv)\//i.test(clean);
   const target=rootAsset?new URL(clean,rootBase):new URL(clean,docBase);
   node.setAttribute(attr,target.href);
  }
 });
 return template.innerHTML;
}
async function loadProjectMarkdown(project){
 const slugValue=projectIdentity(project)||slug(project.title);
 const indexResponse=await fetch("content-index.json?v="+Date.now(),{cache:"no-store"});
 if(!indexResponse.ok)throw new Error("Content index unavailable");
 const index=await indexResponse.json();
 const doc=(index.items||[]).find(x=>{
  if(x.type!=="project"||x.published===false||x.status==="draft")return false;
  const candidates=[projectKey(x.slug),projectKey(x.id?.replace(/^project-/,"")),projectKey(x.title)].filter(Boolean);
  return candidates.includes(slugValue)||candidates.includes(projectKey(project.title))||[slugValue,projectKey(project.title)].includes(projectKey(x.title));
 });
 if(!doc)return "";
 const response=await fetch(doc.path+"?v="+Date.now(),{cache:"no-store"});
 if(!response.ok)throw new Error("Project Markdown unavailable");
 const source=await response.text();
 return {source:source.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)/,"").trim(),path:doc.path};
}
function renderDetail(p){
 $("#projectListingHero").hidden=true;$("#projectCatalogue").hidden=true;$("#projectDetail").hidden=false;
 document.title=`${p.title||"Project"} | Darsh Patel`;
 const host=$("#projectDetailContent");
 const tags=String(p.technologies||"").split(/[·,|]/).map(x=>x.trim()).filter(Boolean);
 const media=(p.media||[]).filter(x=>x&&x.path&&x.enabled!==false);
 host.innerHTML=`<article class="project-detail-card"><p class="content-eyebrow">${esc(p.eyebrow||"ENGINEERING PROJECT")}</p><h1>${esc(p.title)}</h1><p class="project-detail-description">${esc(p.description)}</p><div class="catalogue-tags">${tags.map(x=>`<span>${esc(x)}</span>`).join("")}</div>${p.url?`<a class="content-primary-button" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">View source repository ↗</a>`:""}<section class="project-documentation" id="projectDocumentation" hidden><h2>Project documentation</h2><div class="project-markdown-content"></div></section><h2>Project photos, GIF demonstrations &amp; videos</h2><div class="project-detail-media">${media.length?media.map(item=>{const path=esc(item.path);let visual;if(item.type==="video")visual=`<video controls playsinline preload="metadata" src="${path}" ${item.poster?`poster="${esc(item.poster)}"`:""}></video>`;else if(item.type==="document"||/\\.pdf$/i.test(item.path))visual=`<a class="project-document-link" href="${path}" target="_blank" rel="noopener">Open project document (PDF) ↗</a>`;else visual=`<img src="${path}" alt="${esc(item.title||p.title)}" width="1200" height="800" loading="lazy" decoding="async">`;return `<figure>${visual}<figcaption>${esc(item.title||item.filename||"Project media")}${item.description?`<small>${esc(item.description)}</small>`:""}</figcaption></figure>`;}).join(""):`<p class="content-empty">No project media has been added yet. Upload photos, GIFs or videos from Admin → Projects → Edit project.</p>`}</div></article>`;
 loadProjectMarkdown(p).then(source=>{
  if(!source)return;
  const section=host.querySelector("#projectDocumentation"),body=section?.querySelector(".project-markdown-content");
  if(!section||!body)return;
  body.innerHTML=resolveMarkdownMedia(renderMarkdown(source.source),source.path);section.hidden=false;
  if(window.mermaid){try{mermaid.initialize({startOnLoad:false,securityLevel:"strict",theme:"default"});mermaid.run({nodes:body.querySelectorAll(".mermaid")});}catch(e){console.warn("Mermaid rendering failed",e);}}
  if(window.hljs)body.querySelectorAll("pre code[class*=language-]").forEach(node=>{try{hljs.highlightElement(node);}catch(_){}});
 }).catch(error=>{
  console.warn("Project Markdown could not be loaded:",error);
  const section=host.querySelector("#projectDocumentation"),body=section?.querySelector(".project-markdown-content");
  if(section&&body){section.hidden=false;body.innerHTML=`<p class="content-error">Project Markdown could not be loaded: ${esc(error.message)}. Open Markdown Studio and verify that this document is saved and published.</p>`;}
 });
}
fetch("data/portfolio.json?v="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error(`Portfolio data unavailable (${r.status})`);return r.json();}).then(async data=>{
 const fromPortfolio=Array.isArray(data.projects)?data.projects.filter(project=>project&&project.published!==false):[];
 let manifest={items:[]};
 try {
  const idx=await fetch("content-index.json?v="+Date.now(),{cache:"no-store"});
  if(idx.ok)manifest=await idx.json();
 } catch(error){console.warn("Markdown content index unavailable:",error);}
 const docs=(Array.isArray(manifest.items)?manifest.items:[]).filter(x=>x&&x.type==="project"&&x.published!==false&&x.status!=="draft");
 const bySlug=new Map();
 const aliases=new Map();
 // Portfolio records are canonical for media; index records enrich by exact title/slug aliases.
 fromPortfolio.forEach(project=>{
  const keys=[canonical(project.title),canonical(project.slug),canonical(slug(project.title))].filter(Boolean);
  const key=keys[0];
  if(key&&!bySlug.has(key))bySlug.set(key,project);
  keys.forEach(alias=>{if(!aliases.has(alias))aliases.set(alias,project);});
 });
 docs.forEach(doc=>{
  const candidates=[canonical(doc.slug),canonical(doc.title)].filter(Boolean);
  let existing=candidates.map(key=>aliases.get(key)).find(Boolean);
  if(existing){
   existing.id=existing.id||`project-${projectKey(doc.slug||doc.title)}`;
   existing.slug=existing.slug||projectKey(doc.slug||doc.title);
   if(doc.cover)existing.cover=doc.cover;
   // Keep the portfolio title as the canonical display title; Markdown remains authoritative for body content.
   if(doc.excerpt)existing.description=doc.excerpt;
   if(doc.technologies)existing.technologies=doc.technologies;
   if(doc.projectUrl||doc.url)existing.url=doc.projectUrl||doc.url;
   if(doc.category)existing.category=doc.category;
   candidates.forEach(key=>aliases.set(key,existing));
  }else{
   const key=candidates[0]||canonical(doc.title);
   if(!key||aliases.has(key))return;
   const item={
    title:doc.title||doc.slug,
    description:doc.excerpt||"Project documentation and engineering notes.",
    category:doc.category||"engineering",
    technologies:doc.technologies||((doc.tags||[]).join(" · ")),
    cover:doc.cover||"",
    media:[],
    published:true,
    markdownOnly:true
   };
   bySlug.set(key,item);
   candidates.forEach(alias=>aliases.set(alias,item));
  }
 });
 const projects=[...bySlug.values()];
 const total=$("#projectTotal");if(total)total.textContent=projects.length;
 const host=$("#projectPageContent");
 const wanted=new URLSearchParams(location.search).get("project");
 if(wanted){
  const wantedKey=projectKey(wanted);
  const p=projects.find(x=>projectIdentity(x)===wantedKey||projectKey(x.slug||x.title)===wantedKey||slug(x.title)===wanted);
  if(!p)throw new Error("This project could not be found.");
  renderDetail(p);return;
 }
 host.innerHTML=projects.map(card).join("")||'<p class="content-empty">No projects have been published yet.</p>';
}).catch(err=>{const host=$("#projectPageContent");if(host)host.innerHTML=`<p class="content-error">${esc(err.message)}</p>`;});

})();