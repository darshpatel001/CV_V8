(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slug = value => String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const safeUrl = value => /^(https?:\/\/|\/|\.\.?\/|media\/|files\/|assets\/)/i.test(String(value || '')) ? String(value) : '#';
  const mediaType = value => { const clean=String(value||'').split('?')[0].toLowerCase(); return /\.(mp4|webm)$/.test(clean)?'video':/\.pdf$/.test(clean)?'pdf':/\.gif$/.test(clean)?'gif':'image'; };
  function stripFrontMatter(source){const text=String(source||'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');const match=text.match(/^---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/);return match?text.slice(match[0].length).replace(/^\s*\n/,''):text;}
  function cleanExcerpt(source){return stripFrontMatter(source).split(/\n\s*\n/).map(x=>x.trim()).find(x=>x&&!/^#{1,6}\s/.test(x)&&!/^```/.test(x))?.replace(/[*_`>#\[\]]/g,'').replace(/\s+/g,' ').slice(0,240)||'';}
  function inline(source) {
    let out=esc(source);
    out=out.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,(_m,alt,url,title)=>{
      const src=esc(safeUrl(url)); if(src==='#') return esc(alt);
      const type=mediaType(url); const caption=title?`<figcaption>${esc(title)}</figcaption>`:'';
      if(type==='video') return `<figure class="blog-media"><video controls preload="metadata" playsinline src="${src}"></video>${caption}</figure>`;
      if(type==='pdf') return `<figure class="blog-pdf"><a href="${src}" target="_blank" rel="noopener">Open PDF: ${esc(alt||'Document')} ↗</a><iframe loading="lazy" title="${esc(alt||'PDF document')}" src="${src}"></iframe></figure>`;
      return `<figure class="blog-media"><img loading="lazy" alt="${esc(alt)}" src="${src}">${caption}</figure>`;
    });
    out=out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(_m,label,url)=>{const href=esc(safeUrl(url));return href==='#'?label:`<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;});
    return out.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/~~([^~]+)~~/g,'<del>$1</del>');
  }
  function markdown(source) {
    const lines=String(source||'').replace(/\r/g,'').split('\n'), out=[]; let code=false,lang='',codeLines=[],listType='',listItems=[],para=[];
    const flushPara=()=>{if(para.length){out.push(`<p>${para.map(inline).join('<br>')}</p>`);para=[];}};
    const flushList=()=>{if(listType){out.push(`<${listType}>${listItems.map(x=>`<li>${inline(x)}</li>`).join('')}</${listType}>`);listType='';listItems=[];}};
    const tableRule=line=>/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
    for(let i=0;i<lines.length;i++){
      const line=lines[i],trim=line.trim();
      if(trim.startsWith('```')){flushPara();flushList();if(code){const raw=esc(codeLines.join('\n'));out.push(lang==='mermaid'?`<pre class="mermaid">${raw}</pre>`:`<pre><code class="language-${esc(lang||'text')}">${raw}</code></pre>`);codeLines=[];code=false;lang='';}else{code=true;lang=trim.slice(3).trim().toLowerCase();}continue;}
      if(code){codeLines.push(line);continue;}
      if(!trim){flushPara();flushList();continue;}
      if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)){flushPara();flushList();out.push('<hr>');continue;}
      if(/^#{1,6}\s/.test(line)){flushPara();flushList();const n=line.match(/^#+/)[0].length;const tag=`h${Math.min(n+1,6)}`;out.push(`<${tag}>${inline(line.replace(/^#+\s*/,''))}</${tag}>`);continue;}
      if(/^\s*>/.test(line)){flushPara();flushList();out.push(`<blockquote>${inline(line.replace(/^\s*>\s?/,''))}</blockquote>`);continue;}
      if(/^\s*[-*+]\s+/.test(line)||/^\s*\d+[.)]\s+/.test(line)){flushPara();const type=/^\s*\d+[.)]\s+/.test(line)?'ol':'ul';if(listType&&listType!==type)flushList();if(!listType)listType=type;listItems.push(line.replace(/^\s*(?:[-*+]\s+|\d+[.)]\s+)/,''));continue;}
      if(line.includes('|')&&i+1<lines.length&&tableRule(lines[i+1])){flushPara();flushList();const cells=x=>x.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(v=>v.trim());const heads=cells(line);i++;const rows=[];while(i+1<lines.length&&lines[i+1].includes('|')&&lines[i+1].trim()){i++;rows.push(cells(lines[i]));}out.push(`<div class="blog-table-wrap"><table><thead><tr>${heads.map(x=>`<th>${inline(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${heads.map((_,j)=>`<td>${inline(r[j]||'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);continue;}
      flushList();para.push(line);
    }
    flushPara();flushList();if(code)out.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`);return out.join('\n');
  }
  const readingTime = body => Math.max(1,Math.ceil(String(body||'').trim().split(/\s+/).length/220));
  function coverMarkup(item){
    if(!item.cover)return '<div class="blog-cover-placeholder"><b>DP</b><span>ENGINEERING JOURNAL</span></div>';
    const src=esc(item.cover),type=mediaType(item.cover);
    if(type==='video')return `<video class="blog-card-video" muted playsinline preload="metadata" src="${src}"></video>`;
    return `<img src="${src}" alt="${esc(item.title||'Article cover')}" loading="lazy">`;
  }
  function initDiagrams(){
    if(window.mermaid){try{window.mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:document.documentElement.dataset.theme==='light'?'default':'dark'});window.mermaid.run({querySelector:'.post-body .mermaid, .blog-rich-content .mermaid'});}catch(_){}}
    if(window.hljs)document.querySelectorAll('pre code[class*="language-"]').forEach(node=>{try{window.hljs.highlightElement(node);}catch(_){}});
  }
  function studyBody(study){
    const parts=[]; if(study.scope)parts.push(`## Scope of study\n\n${study.scope}`); if(study.findings)parts.push(`## Key findings & engineering notes\n\n${study.findings}`); if(study.nextSteps)parts.push(`## Implementation boundary & next steps\n\n${study.nextSteps}`); if(study.body)parts.push(study.body);
    const refs=Array.isArray(study.references)?study.references:String(study.references||'').split(/\r?\n/); if(refs.length)parts.push('## References\n\n'+refs.filter(x=>/^https?:\/\//i.test(String(x).trim())).map((x,i)=>`${i+1}. [Reference ${i+1}](${String(x).trim()})`).join('\n'));
    return parts.join('\n\n');
  }
  async function load(){
    const response=await fetch(`data/portfolio.json?v=${Date.now()}`,{cache:'no-store'});if(!response.ok)throw new Error('Blog data could not be loaded');const data=await response.json();
    const posts=(data.blog||[]).filter(p=>p&&p.published===true&&p.title&&p.body).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    const studies=(data.research||[]).filter(x=>x&&x.enabled!==false).map((x,i)=>({...x,_kind:'study',_date:String(x.updated||''),_slug:slug(x.slug||x.title||`technical-study-${i}`),_category:String(x.category||x.domain||'Engineering Research')}));
    const articles=posts.map(x=>({...x,_kind:'article',_date:String(x.date||''),_slug:slug(x.slug||x.title),_category:String(x.category||'Engineering')}));
    const entries=[...articles,...studies].sort((a,b)=>b._date.localeCompare(a._date));
    const articleHost=document.getElementById('blogArticle');
    if(articleHost){
      const params=new URLSearchParams(location.search),wanted=slug(params.get('slug')||''),kind=params.get('kind');
      const item=kind==='study'?studies.find(x=>x._slug===wanted):articles.find(x=>x._slug===wanted);
      if(!item){articleHost.innerHTML='<div class="blog-empty"><span>ARTICLE NOT FOUND</span><h1>This article is unavailable.</h1><p>It may be a draft or the link may have changed.</p><a class="button button-primary" href="blog.html">Back to Blog</a></div>';return;}
      const body=stripFrontMatter(item._kind==='study'?studyBody(item):item.body); document.title=`${item.title} | Darsh Patel`;
      document.getElementById('postCategory').textContent=item._category;document.getElementById('postTitle').textContent=item.title;document.getElementById('postDate').textContent=item.date||item.updated||'';document.getElementById('postExcerpt').textContent=item.excerpt||item.summary||cleanExcerpt(body)||'';
      const cover=document.getElementById('postCover');if(item.cover){cover.src=item.cover;cover.hidden=false;}else cover.hidden=true;
      document.getElementById('postBody').innerHTML=markdown(body);document.getElementById('postTags').innerHTML=(item.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('');
      const read=document.createElement('span');read.className='post-reading-time';read.textContent=`${readingTime(body)} min read`;document.getElementById('postDate').after(read);initDiagrams();return;
    }
    const listing=document.getElementById('blogGrid');if(!listing)return;
    const categoryHost=document.getElementById('blogCategories'),search=document.getElementById('blogSearch');
    const categoryNames=[...new Set(entries.map(x=>x._category.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));let activeCategory='all',activeType='all',term='';
    const typeBar=document.createElement('div');typeBar.className='blog-type-filters';typeBar.innerHTML='<button type="button" class="blog-type is-active" data-type="all">Everything</button><button type="button" class="blog-type" data-type="article">Articles</button><button type="button" class="blog-type" data-type="study">Technical studies</button>';categoryHost?.before(typeBar);
    const renderCategories=()=>{if(categoryHost)categoryHost.innerHTML=[{name:'All topics',value:'all'},...categoryNames.map(name=>({name,value:name}))].map(c=>`<button class="blog-category${activeCategory===c.value?' is-active':''}" type="button" data-category="${esc(c.value)}">${esc(c.name)}</button>`).join('');};
    const render=()=>{
      const visible=entries.filter(x=>(activeCategory==='all'||x._category===activeCategory)&&(activeType==='all'||x._kind===activeType)&&(!term||`${x.title} ${x.excerpt||x.summary||''} ${x._category} ${(x.tags||[]).join(' ')}`.toLowerCase().includes(term)));
      if(!visible.length){listing.innerHTML='<div class="blog-empty"><span>NO MATCHING CONTENT</span><h2>No articles found.</h2><p>Try another search term or topic.</p></div>';return;}
      listing.innerHTML=visible.map(item=>{const isStudy=item._kind==='study',body=isStudy?studyBody(item):item.body,href=`blog-post.html?kind=${isStudy?'study':'article'}&slug=${encodeURIComponent(item._slug)}`,kind=isStudy?'TECHNICAL STUDY':'ARTICLE';
        return `<article class="blog-card ${isStudy?'blog-study-card':''}"><a class="blog-cover" href="${href}" aria-label="Open ${esc(item.title)}">${coverMarkup(item)}<span class="blog-card-kind">${kind}</span></a><div class="blog-card-body"><div class="blog-meta"><span>${esc(item._category)}</span><time>${esc(item.date||item.updated||'')}</time></div><h2><a href="${href}">${esc(item.title)}</a></h2><p>${esc(item.excerpt||item.summary||'')}</p><div class="blog-study-meta">${(item.tags||[]).slice(0,4).map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="blog-card-foot"><span>${readingTime(body)} min read · ${kind}</span><a href="${href}">Read ${isStudy?'study':'article'} ↗</a></div></div></article>`;
      }).join('');
    };
    renderCategories();render();
    categoryHost?.addEventListener('click',event=>{const b=event.target.closest('[data-category]');if(!b)return;activeCategory=b.dataset.category||'all';renderCategories();render();});
    typeBar.addEventListener('click',event=>{const b=event.target.closest('[data-type]');if(!b)return;activeType=b.dataset.type;typeBar.querySelectorAll('.blog-type').forEach(x=>x.classList.toggle('is-active',x===b));render();});
    search?.addEventListener('input',()=>{term=search.value.trim().toLowerCase();render();});
  }
  load().catch(err=>{const host=document.getElementById('blogGrid')||document.getElementById('blogArticle');if(host)host.innerHTML=`<div class="blog-empty"><h2>Unable to load articles.</h2><p>${esc(err.message)}</p></div>`;});
})();
