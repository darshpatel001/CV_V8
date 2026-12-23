(() => {
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slug=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  function markdown(source){
    const lines=String(source||'').replace(/\r/g,'').split('\n');const out=[];let code=false,codeLines=[],listType='',para=[];
    const flushPara=()=>{if(para.length){out.push(`<p>${para.map(inline).join('<br>')}</p>`);para=[];}};
    const flushList=()=>{if(listType){out.push(`<${listType}>${listItems.map(x=>`<li>${inline(x)}</li>`).join('')}</${listType}>`);listType='';listItems=[];}};
    let listItems=[];
    const isTableRule=line=>/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
    for(let i=0;i<lines.length;i++){
      const line=lines[i],trim=line.trim();
      if(trim.startsWith('```')){flushPara();flushList();if(code){out.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`);codeLines=[];code=false;}else code=true;continue;}
      if(code){codeLines.push(line);continue;}
      if(!trim){flushPara();flushList();continue;}
      if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)){flushPara();flushList();out.push('<hr>');continue;}
      if(/^#{1,6}\s/.test(line)){flushPara();flushList();const n=line.match(/^#+/)[0].length;const tag=`h${Math.min(n+1,6)}`;out.push(`<${tag}>${inline(line.replace(/^#+\s*/,''))}</${tag}>`);continue;}
      if(/^\s*>/.test(line)){flushPara();flushList();out.push(`<blockquote>${inline(line.replace(/^\s*>\s?/,''))}</blockquote>`);continue;}
      if(/^\s*[-*+]\s+/.test(line)||/^\s*\d+[.)]\s+/.test(line)){
        flushPara();const type=/^\s*\d+[.)]\s+/.test(line)?'ol':'ul';if(listType&&listType!==type)flushList();if(!listType){listType=type;listItems=[];}listItems.push(line.replace(/^\s*(?:[-*+]\s+|\d+[.)]\s+)/,''));continue;
      }
      if(line.includes('|')&&i+1<lines.length&&isTableRule(lines[i+1])){
        flushPara();flushList();const cells=x=>x.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(v=>v.trim());
        const headers=cells(line);i+=1;const rows=[];while(i+1<lines.length&&lines[i+1].includes('|')&&lines[i+1].trim()){i++;rows.push(cells(lines[i]));}
        out.push(`<div class="blog-table-wrap"><table><thead><tr>${headers.map(x=>`<th>${inline(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${headers.map((_,j)=>`<td>${inline(row[j]||'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);continue;
      }
      flushList();para.push(line);
    }
    flushPara();flushList();if(code)out.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`);return out.join('\n');
  }
  function inline(s){
    let out=esc(s);
    out=out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(m,alt,url)=>{
      if(!/^(https?:\/\/|\/|\.\.?\/|media\/|files\/)/i.test(url))return esc(alt);
      const src=url;if(/\.(mp4|webm)(\?.*)?$/i.test(src))return `<video controls preload="metadata" playsinline src="${src}"></video>`;
      return `<img loading="lazy" alt="${alt}" src="${src}">`;
    });
    out=out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,label,url)=>/^(https?:\/\/|\/|\.\.?\/|media\/|files\/)/i.test(url)?`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`:label);
    return out.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/~~([^~]+)~~/g,'<del>$1</del>');
  }
  async function load(){
    const res=await fetch(`data/portfolio.json?v=${Date.now()}`,{cache:'no-store'});if(!res.ok)throw new Error('Blog data could not be loaded');
    const data=await res.json();const posts=(data.blog||[]).filter(p=>p&&p.published===true&&p.title&&p.body).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    const query=new URLSearchParams(location.search),current=slug(query.get('slug')||'');
    const listing=document.getElementById('blogGrid'),article=document.getElementById('blogArticle');
    if(article){const post=posts.find(p=>slug(p.slug||p.title)===current);if(!post){article.innerHTML='<div class="blog-empty"><span>ARTICLE NOT FOUND</span><h1>This article is unavailable.</h1><p>It may be a draft or the link may have changed.</p><a class="button button-primary" href="blog.html">Back to Blog</a></div>';return;}
      article.querySelector(':scope > p')?.remove();document.title=`${post.title} | Darsh Patel`;document.getElementById('postCategory').textContent=post.category||'Engineering';document.getElementById('postTitle').textContent=post.title;document.getElementById('postDate').textContent=post.date||'';document.getElementById('postExcerpt').textContent=post.excerpt||'';
      const cover=document.getElementById('postCover');if(post.cover){cover.src=post.cover;cover.hidden=false;}else cover.hidden=true;
      document.getElementById('postBody').innerHTML=markdown(post.body);const tags=document.getElementById('postTags');tags.innerHTML=(post.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('');return;
    }
    if(!listing)return;
    const studies=(data.research||[]).filter(x=>x&&x.enabled!==false).map((x,i)=>({...x,_kind:'study',_date:String(x.updated||''),_slug:slug(x.slug||x.title||`technical-study-${i}`),_category:String(x.category||x.domain||'Engineering Research')}));
    const articles=posts.map(x=>({...x,_kind:'article',_date:String(x.date||''),_slug:slug(x.slug||x.title),_category:String(x.category||'Engineering')}));
    const entries=[...articles,...studies].sort((a,b)=>b._date.localeCompare(a._date));
    const categoryHost=document.getElementById('blogCategories');
    const categoryNames=[...new Set(entries.map(x=>x._category.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    let activeCategory='all';
    const renderCategories=()=>{
      if(!categoryHost)return;
      categoryHost.innerHTML=[{name:'All',value:'all'},...categoryNames.map(name=>({name,value:name}))].map(c=>`<button class="blog-category${activeCategory===c.value?' is-active':''}" type="button" data-category="${esc(c.value)}">${esc(c.name)}</button>`).join('');
    };
    const renderEntries=()=>{
      const visible=activeCategory==='all'?entries:entries.filter(x=>x._category===activeCategory);
      if(!visible.length){listing.innerHTML='<div class="blog-empty"><span>NO POSTS IN THIS CATEGORY</span><h2>Nothing published here yet.</h2><p>Choose another category to explore the engineering articles and studies.</p></div>';return;}
      listing.innerHTML=visible.map(item=>{
        if(item._kind==='study'){
          const refs=Array.isArray(item.references)?item.references:String(item.references||'').split(/\r?\n/);
          const links=refs.map(u=>String(u).trim()).filter(u=>/^https?:\/\//i.test(u));
          const details=[['Scope of study',item.scope],['Key findings & engineering notes',item.findings],['Implementation boundary & next steps',item.nextSteps]].filter(x=>x[1]);
          const status=({research:'Research / Study',architecture:'Architecture Designed',prototype:'Prototype / Partial Validation',implemented:'Implemented & Tested',paused:'Paused / Future Work'})[item.status]||'Research / Study';
          return `<article class="blog-card blog-study-card"><div class="blog-cover blog-study-cover">${item.cover?`<img src="${esc(item.cover)}" alt="${esc(item.title||'Engineering study cover')}" loading="lazy">`:`<span class="blog-cover-placeholder"><b>ENGINEERING STUDY</b><i>${esc(item.domain||'ENGINEERING INVESTIGATION')}</i></span>`}</div><div class="blog-card-body"><div class="blog-meta"><span>TECHNICAL STUDY · ${esc(item._category)}</span><time>${esc(item.updated||'')}</time></div><h2>${esc(item.title||'Technical study')}</h2><p>${esc(item.summary||'')}</p><div class="blog-study-meta"><span class="blog-category-tag">${esc(item._category)}</span><span>${esc(item.type||'Protocol & Architecture Study')}</span><span>${esc(status)}</span></div><details class="blog-study-details"><summary>Read full study, diagrams & media</summary>${details.map(([label,value])=>`<section><h3>${esc(label)}</h3><p>${esc(value)}</p></section>`).join('')}${item.body?`<div class="blog-rich-content">${markdown(item.body)}</div>`:''}${links.length?`<div class="blog-study-links">${links.map((u,i)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Reference ${i+1} ↗</a>`).join('')}</div>`:''}</details><div class="blog-card-foot"><span>Engineering research · ${esc(item.domain||'General')}</span><a href="#blog-content">Back to categories ↑</a></div></div></article>`;
        }
        return `<article class="blog-card"><a class="blog-cover" href="blog-post.html?slug=${encodeURIComponent(item._slug)}">${item.cover?`<img src="${esc(item.cover)}" alt="${esc(item.title)}" loading="lazy">`:'<span class="blog-cover-placeholder">DP <i>ENGINEERING BLOG</i></span>'}</a><div class="blog-card-body"><div class="blog-meta"><span>${esc(item._category)}</span><time>${esc(item.date||'')}</time></div><h2><a href="blog-post.html?slug=${encodeURIComponent(item._slug)}">${esc(item.title)}</a></h2><p>${esc(item.excerpt||'')}</p><div class="blog-study-meta">${(item.tags||[]).slice(0,4).map(t=>`<span>${esc(t)}</span>`).join('')}${item.cover?'<span>Cover image</span>':''}</div><div class="blog-card-foot"><span>${(item.tags||[]).slice(0,3).map(esc).join(' · ')}</span><a href="blog-post.html?slug=${encodeURIComponent(item._slug)}">Read article ↗</a></div></div></article>`;
      }).join('');
    };
    if(!entries.length){listing.innerHTML='<div class="blog-empty"><span>ENGINEERING BLOG</span><h2>Articles and technical studies are coming.</h2><p>Published articles, protocol investigations and engineering studies will appear here.</p></div>';return;}
    renderCategories();
    renderEntries();
    if(categoryHost)categoryHost.addEventListener('click',event=>{
      const button=event.target.closest('[data-category]');
      if(!button)return;
      activeCategory=button.dataset.category||'all';
      renderCategories();
      renderEntries();
    });
  }
  load().catch(err=>{const host=document.getElementById('blogGrid')||document.getElementById('blogArticle');if(host)host.innerHTML=`<div class="blog-empty"><h2>Unable to load articles.</h2><p>${esc(err.message)}</p></div>`;});
})();
