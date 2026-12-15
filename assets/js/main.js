(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const safeText = value => String(value ?? '');
  const projectSlug = value => String(value||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

  function renderHeroProfileTags(profile={}) {
    const defaults=[
      {label:'UART',value:'↔',enabled:true},
      {label:'MCU',value:'32-BIT',enabled:true},
      {label:'IoT',value:'CONNECTED',enabled:true}
    ];
    const tags=Array.isArray(profile.heroTags)?profile.heroTags:defaults;
    const ids=['heroTagUart','heroTagMcu','heroTagIot'];
    ids.forEach((id,index)=>{
      const host=document.getElementById(id);if(!host)return;
      const item=tags[index]||defaults[index];
      host.hidden=item.enabled===false || !(item.label||item.value);
      host.replaceChildren();
      const label=document.createElement('span');label.textContent=item.label||'';
      const value=document.createElement('b');value.textContent=item.value||'';
      host.append(label,value);
      host.setAttribute('aria-label',[item.label,item.value].filter(Boolean).join(' '));
    });
    const status=document.getElementById('employmentStatus');
    const statusText=document.getElementById('employmentStatusText');
    const employment=profile.employment||{
      company:'AMTECH Electronics',currentlyWorking:true,show:true,
      activeText:'CURRENTLY WORKING AT AMTECH ELECTRONICS',
      inactiveText:'NOT CURRENTLY WORKING AT AMTECH ELECTRONICS'
    };
    if(status){
      status.hidden=employment.show===false;
      status.classList.toggle('is-working',employment.currentlyWorking===true);
      status.classList.toggle('is-not-working',employment.currentlyWorking!==true);
      const company=employment.company||'the company';
      const active=(employment.activeText||`CURRENTLY WORKING AT ${company}`).replaceAll('{company}',company);
      const inactive=(employment.inactiveText||`NOT CURRENTLY WORKING AT ${company}`).replaceAll('{company}',company);
      if(statusText)statusText.textContent=employment.currentlyWorking===true?active:inactive;
      status.setAttribute('aria-label',statusText?.textContent||'Employment status');
    }
  }

  function setBoundContent(data) {
    const profile = data.profile || {};
    const about = data.about || {};
    const contacts = data.contacts || {};
    document.querySelectorAll('[data-bind]').forEach(el => {
      const path = el.dataset.bind.split('.');
      let value = data;
      for (const key of path) value = value?.[key];
      if (value !== undefined) el.textContent = value;
    });
    document.querySelectorAll('[data-href-bind]').forEach(el => {
      const path = el.dataset.hrefBind.split('.');
      let value = data;
      for (const key of path) value = value?.[key];
      if (value) el.href = String(value).startsWith('mailto:') || String(value).startsWith('tel:') || String(value).startsWith('http') || String(value).startsWith('#')
        ? value : (path.at(-1) === 'email' ? `mailto:${value}` : value);
    });
    document.querySelectorAll('[data-text-bind]').forEach(el => {
      const path = el.dataset.textBind.split('.');
      let value = data;
      for (const key of path) value = value?.[key];
      if (value !== undefined) el.textContent = value;
    });

    const aboutHeading = document.querySelector('#about .section-heading h2');
    if (aboutHeading && about.headline) aboutHeading.textContent = about.headline;
    document.querySelectorAll('[data-section-heading]').forEach(el => {
      const key=el.dataset.sectionHeading;
      if(data.sectionCopy?.[key]) el.textContent=data.sectionCopy[key];
    });
    document.querySelectorAll('[data-section-intro]').forEach(el => {
      const key=el.dataset.sectionIntro;
      if(data.sectionCopy?.[key]) el.textContent=data.sectionCopy[key];
    });
    const contactCopy = document.querySelector('.contact-copy');
    if (contactCopy && contacts.message) contactCopy.textContent = contacts.message;

    const heroCv = document.querySelector('.button-secondary');
    const resumeLinks = document.querySelectorAll('a[data-resume-link], .button-secondary, .contact-social a[href*="Darsh_Patel_Resume"]');
    const resume = contacts.resume || profile.resume || 'files/Darsh_Patel_Resume.pdf';
    resumeLinks.forEach(link => { link.href = resume; link.setAttribute('download','Darsh_Patel_Resume.pdf'); });
    if (heroCv) heroCv.href = resume;

    const email = contacts.email || profile.email || '';
    const emailLinks = document.querySelectorAll('.contact-details a[data-contact="email"], .contact-social a[data-contact="email"], .contact-section .button-primary');
    emailLinks.forEach(link => { link.href = `mailto:${email}`; });
    const phoneLinks = document.querySelectorAll('.contact-details a[data-contact="phone-primary"], .contact-details a[data-contact="phone-secondary"]');
    phoneLinks.forEach(link => {
      const key = link.dataset.contact === 'phone-primary' ? 'phone_primary' : 'phone_secondary';
      const value = contacts[key] || '';
      link.href = value ? `tel:${value.replace(/[^\d+]/g,'')}` : '#contact';
      link.textContent = value;
      link.hidden = !value;
    });
    const social = {
      linkedin: contacts.linkedin || profile.linkedin || '',
      github: contacts.github || profile.github || ''
    };
    document.querySelectorAll('[data-contact-social]').forEach(link => {
      const key = link.dataset.contactSocial;
      if (social[key]) link.href = social[key];
    });
    const location = document.querySelector('.location-pill');
    if (location && (contacts.location || profile.location)) {
      const pulse = location.querySelector('.pulse');
      location.textContent = contacts.location || profile.location;
      if (pulse) location.prepend(pulse);
    }
  }


  function renderMoreLinks(items) {
    const host=document.getElementById('moreLinks');
    if(!host)return;
    host.replaceChildren();
    const active=(items||[]).filter(item=>item.enabled!==false && item.url && item.label);
    if(!active.length){
      const hint=document.createElement('span');
      hint.className='quote-category';
      hint.textContent='YouTube, company website, blog and other links can be added from the Admin Panel.';
      host.append(hint);return;
    }
    active.forEach(item=>{
      let url;
      try{url=new URL(item.url,window.location.href);}catch{return;}
      if(!['http:','https:'].includes(url.protocol))return;
      const a=document.createElement('a');
      a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';
      const label=document.createElement('span');label.textContent=item.icon||'↗';
      const text=document.createTextNode(item.label);
      a.append(text,label);host.append(a);
    });
  }

  function renderEngineeringQuote(quotes, forceNew=false) {
    const text=document.getElementById('quoteText');
    const category=document.getElementById('quoteCategory');
    const card=document.getElementById('engineeringQuote');
    if(!text||!category||!Array.isArray(quotes)||!quotes.length)return;
    let previous=-1;
    try{previous=Number(sessionStorage.getItem('darshQuoteIndex') ?? -1);}catch{}
    let index=previous;
    if(forceNew || index<0 || index>=quotes.length){
      if(quotes.length===1)index=0;
      else {do{index=Math.floor(Math.random()*quotes.length);}while(index===previous);}
    }
    const quote=quotes[index];
    text.textContent=quote.text||'';
    category.textContent=quote.category||'ENGINEERING NOTE';
    try{sessionStorage.setItem('darshQuoteIndex',String(index));}catch{}
    card?.classList.remove('quote-change');
    requestAnimationFrame(()=>card?.classList.add('quote-change'));
  }



  let heroSlideTimer = null;
  let activeHeroSlide = 0;
  function renderAppearance(appearance={}) {
    const photo=document.getElementById('profilePhoto');
    if(photo && appearance.profilePhotoPosition) photo.style.objectPosition=appearance.profilePhotoPosition;
    if(photo) photo.style.transform=`scale(${Math.max(1,Math.min(2.5,Number(appearance.profilePhotoZoom)||1))})`;
    renderHeroCarousel(appearance);
  }
  function renderHeroCarousel(appearance={}) {
    const layer=document.getElementById('heroPhotoLayer');
    const watermark=document.getElementById('heroSlideWatermark');
    const dots=document.getElementById('heroSlideDots');
    if(!layer)return;
    const defaultSlides=[{"path": "assets/backgrounds/circuit_left.svg", "kind": "background", "enabled": true}, {"path": "assets/backgrounds/chip_center.svg", "kind": "background", "enabled": true}, {"path": "assets/backgrounds/amber_traces.svg", "kind": "background", "enabled": true}, {"path": "assets/backgrounds/network_grid.svg", "kind": "background", "enabled": true}, {"path": "assets/backgrounds/industrial_bus.svg", "kind": "background", "enabled": true}];
    const configured=Array.isArray(appearance.slides)?appearance.slides.filter(s=>s && s.path && s.enabled!==false):[];
    const slides=configured.length?configured:defaultSlides;
    if(heroSlideTimer){clearInterval(heroSlideTimer);heroSlideTimer=null;}
    if(!slides.length){
      layer.style.backgroundImage='';
      layer.style.opacity='1';
      if(watermark){watermark.textContent='';watermark.classList.remove('visible');}
      if(dots)dots.replaceChildren();
      if(appearance.background){
        const opacity=Math.max(.25,Math.min(.9,Number(appearance.overlayOpacity??68)/100));
        layer.style.backgroundImage=`linear-gradient(115deg,rgba(7,20,31,${opacity}),rgba(7,20,31,${Math.min(.94,opacity+.12)})),url("${appearance.background}")`;
      }
      return;
    }
    activeHeroSlide=activeHeroSlide%slides.length;
    const show=(index)=>{
      activeHeroSlide=(index+slides.length)%slides.length;
      const slide=slides[activeHeroSlide];
      const opacity=Math.max(.25,Math.min(.9,Number(appearance.overlayOpacity??68)/100));
      layer.style.backgroundImage=`linear-gradient(115deg,rgba(7,20,31,${opacity}),rgba(7,20,31,${Math.min(.94,opacity+.12)})),url("${slide.path}")`;
      layer.classList.remove('hero-slide-enter');
      requestAnimationFrame(()=>layer.classList.add('hero-slide-enter'));
      if(watermark){
        watermark.replaceChildren();
        if(slide.kind==='project'){
          const tag=document.createElement('span');tag.textContent='LATEST PROJECT';
          const name=document.createElement('strong');name.textContent=slide.projectName||'Featured engineering project';
          watermark.append(tag,name);watermark.classList.add('visible');
        }else watermark.classList.remove('visible');
      }
      if(dots){
        [...dots.children].forEach((dot,i)=>dot.classList.toggle('active',i===activeHeroSlide));
      }
    };
    if(dots){
      dots.replaceChildren();
      slides.forEach((slide,i)=>{
        const dot=document.createElement('button');dot.type='button';dot.className='hero-slide-dot';
        dot.setAttribute('aria-label',`Show homepage background ${i+1}`);
        dot.addEventListener('click',()=>show(i));dots.append(dot);
      });
    }
    show(activeHeroSlide);
    if(slides.length>1)heroSlideTimer=setInterval(()=>show(activeHeroSlide+1),5000);
  }
  function renderProfilePhoto(path) {
    const image=document.getElementById('profilePhoto');
    const fallback=document.getElementById('profilePhotoFallback');
    if(!image||!fallback)return;
    if(path){
      image.src=path+`?v=${Date.now()}`;
      image.hidden=false;fallback.hidden=true;
      image.onerror=()=>{image.hidden=true;fallback.hidden=false;};
    }else{
      image.removeAttribute('src');image.hidden=true;fallback.hidden=false;
    }
  }


  function renderHeroMedia(items) {
    const host=document.getElementById('heroProjectStrip');
    if(!host)return;
    host.replaceChildren();
    const latest=(items||[]).filter(item=>item.enabled!==false && item.path).slice(-3).reverse();
    if(!latest.length){
      const placeholder=document.createElement('div');placeholder.className='hero-project-placeholder';
      const num=document.createElement('span');num.textContent='01';
      const title=document.createElement('b');title.textContent='Your latest hardware projects';
      const hint=document.createElement('small');hint.textContent='Upload project photos, animated GIFs or videos in Admin Panel → Photos & Videos';
      placeholder.append(num,title,hint);host.append(placeholder);return;
    }
    latest.forEach((item,index)=>{
      const card=document.createElement('a');card.className='hero-project-thumb';card.href='#media';card.setAttribute('aria-label',`View ${item.title||'project media'}`);
      const media=document.createElement(item.type==='video'?'video':'img');
      media.src=item.path;
      if(item.type==='video'){media.muted=true;media.loop=true;media.autoplay=true;media.playsInline=true;media.preload='metadata';}
      else {media.alt=item.title||'Recent embedded systems project';media.loading='lazy';}
      const shade=document.createElement('span');shade.className='hero-project-shade';
      const label=document.createElement('span');label.className='hero-project-label';label.textContent=(item.type||'photo').toUpperCase();
      const caption=document.createElement('b');caption.textContent=item.title||`Project ${String(index+1).padStart(2,'0')}`;
      shade.append(label,caption);card.append(media,shade);host.append(card);
    });
  }

  function renderCertificationGallery(items) {
    const host=document.getElementById('certificationGallery');
    if(!host)return;
    host.replaceChildren();
    const visible=(items||[]).filter(item=>item && item.enabled!==false && item.path);
    if(!visible.length){
      const empty=document.createElement('p');empty.className='certification-empty';
      empty.textContent='Certificate images will appear here when uploaded through the Admin Panel.';
      host.append(empty);return;
    }
    visible.forEach((item,index)=>{
      const card=document.createElement('article');card.className='certification-card';
      const link=document.createElement('a');link.className='certification-image-link';link.href=item.path;link.target='_blank';link.rel='noopener';
      link.setAttribute('aria-label',`Open certificate: ${item.title||`Certificate ${index+1}`}`);
      const img=document.createElement('img');img.src=item.path;img.alt=item.title||'Certificate image';img.loading='lazy';
      link.append(img);
      const details=document.createElement('div');details.className='certification-details';
      const title=document.createElement('h3');title.textContent=item.title||`Certificate ${index+1}`;
      details.append(title);
      if(item.issuer){const issuer=document.createElement('p');issuer.className='certification-issuer';issuer.textContent=item.issuer;details.append(issuer);}
      if(item.date){const date=document.createElement('span');date.className='certification-date';date.textContent=item.date;details.append(date);}
      card.append(link,details);host.append(card);
    });
  }

  function renderMedia(items) {
    const host=document.getElementById('mediaGrid');
    if(!host)return;
    host.replaceChildren();
    const visible=(items||[]).filter(item=>item.enabled!==false && item.path);
    if(!visible.length){
      const empty=document.createElement('p');empty.className='media-empty';
      empty.textContent='Project photos, GIF demonstrations and videos will appear here.';
      host.append(empty);return;
    }
    visible.forEach(item=>{
      const card=document.createElement('article');card.className='media-card reveal';
      const frame=document.createElement('div');frame.className='media-frame';
      const path=String(item.path);
      if(item.type==='video'){
        const video=document.createElement('video');
        video.src=path;video.controls=true;video.preload='metadata';video.playsInline=true;
        if(item.poster)video.poster=item.poster;
        frame.append(video);
      }else{
        const img=document.createElement('img');img.src=path;img.alt=item.title||'Embedded systems project media';img.loading='lazy';
        frame.append(img);
      }
      const info=document.createElement('div');info.className='media-info';
      const label=document.createElement('span');label.className='media-kind';label.textContent=(item.type||'photo').toUpperCase();
      const title=document.createElement('h3');title.textContent=item.title||'Engineering project';
      const desc=document.createElement('p');desc.textContent=item.description||'';
      info.append(label,title);if(item.description)info.append(desc);
      card.append(frame,info);host.append(card);
    });
    if(!prefersReduced)observeReveal(host.querySelectorAll('.media-card'));
    else host.querySelectorAll('.media-card').forEach(card=>card.classList.add('visible'));
  }

  function renderAboutFacts(items) {
    const host=document.getElementById('aboutFacts');
    if(!host)return;
    host.replaceChildren();
    (items||[]).forEach(item=>{
      const wrap=document.createElement('div');
      const value=document.createElement('strong');value.textContent=item.value||'';
      const label=document.createElement('span');label.textContent=item.label||'';
      wrap.append(value,label);host.append(wrap);
    });
  }

  function renderSkills(items) {
    const grid = document.querySelector('#skills .skill-grid');
    if (!grid) return;
    grid.replaceChildren();
    (items || []).forEach((group,index) => {
      const card=document.createElement('article'); card.className='skill-card';
      const number=document.createElement('div'); number.className='skill-number'; number.textContent=String(index+1).padStart(2,'0');
      const title=document.createElement('h3'); title.textContent=group.title || 'Skill group';
      const tags=document.createElement('div'); tags.className='tags';
      (group.items || []).forEach(item=>{const tag=document.createElement('span');tag.textContent=item;tags.append(tag);});
      card.append(number,title,tags); grid.append(card);
    });
    if (!prefersReduced) observeReveal(grid.querySelectorAll('.skill-card'));
  }

  function renderExperience(items) {
    const timeline=document.querySelector('#experience .timeline');
    if (!timeline) return;
    timeline.replaceChildren();
    (items || []).forEach(item=>{
      const article=document.createElement('article');article.className='timeline-item';
      const period=document.createElement('div');period.className='timeline-date';period.textContent=item.period || '';
      const body=document.createElement('div');body.className='timeline-body';
      const role=document.createElement('h3');role.textContent=item.role || '';
      const org=document.createElement('p');org.className='timeline-org';org.textContent=item.organization || '';
      const desc=document.createElement('p');desc.textContent=item.description || '';
      body.append(role,org,desc);
      if(item.note){const note=document.createElement('span');note.className='timeline-note';note.textContent=item.note;body.append(note);}
      article.append(period,body);timeline.append(article);
    });
    if (!prefersReduced) observeReveal(timeline.querySelectorAll('.timeline-item'));
  }

  function renderEducation(items, certifications) {
    const list=document.querySelector('#education .education-list');
    const cert=document.querySelector('#education .cert-list ul');
    if(list){list.replaceChildren();(items||[]).forEach(item=>{
      const article=document.createElement('article');
      const period=document.createElement('span');period.textContent=item.period||'';
      const title=document.createElement('h3');title.textContent=item.qualification||'';
      const desc=document.createElement('p');desc.textContent=[item.institution,item.result].filter(Boolean).join(' · ');
      article.append(period,title,desc);list.append(article);
    });}
    if(cert){cert.replaceChildren();(certifications||[]).forEach(value=>{const li=document.createElement('li');li.textContent=value;cert.append(li);});}
  }


  function renderProjects(projects) {
    const grid = document.getElementById('projectGrid');
    if (!grid) return;
    const fragment = document.createDocumentFragment();
    projects.forEach((project, index) => {
      const card = document.createElement('article');
      card.className = 'project-card project-card-clickable';
      card.dataset.category = project.category || 'embedded';
      card.tabIndex=0;
      card.setAttribute('role','button');
      card.setAttribute('aria-label',`Open ${project.title||'project'} details`);
      const top = document.createElement('div');
      top.className = 'project-top';
      const label = document.createElement('span');
      label.textContent = project.eyebrow || `${String(index + 1).padStart(2, '0')} / PROJECT`;
      const arrow = document.createElement('span');arrow.textContent = '↗';
      top.append(label, arrow);
      const title = document.createElement('h3');title.textContent = safeText(project.title);
      const description = document.createElement('p');description.textContent = safeText(project.description);
      const tags = document.createElement('div');tags.className = 'project-tags';tags.textContent = safeText(project.technologies);
      const mediaCount=document.createElement('span');mediaCount.className='project-media-count';
      const count=(project.media||[]).length;
      mediaCount.textContent=count?`▣ ${count} project media item${count===1?'':'s'} · View details`:'View project details ↗';
      card.append(top, title, description, tags, mediaCount);
      card.addEventListener('click',()=>{window.location.href=`project.html?project=${encodeURIComponent(projectSlug(project.title))}`;});
      card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();window.location.href=`project.html?project=${encodeURIComponent(projectSlug(project.title))}`;}});
      fragment.append(card);
    });
    grid.replaceChildren(fragment);
    const count = document.querySelector('.filter[data-filter="all"] span');
    if (count) count.textContent = projects.length;
    applyFilter(document.querySelector('.filter.active')?.dataset.filter || 'all');
    if (!prefersReduced) observeReveal(grid.querySelectorAll('.project-card'));
  }
  function openProjectDetails(project,index=0){
    const overlay=document.getElementById('projectDetailOverlay');if(!overlay)return;
    document.getElementById('projectDetailEyebrow').textContent=project.eyebrow||`PROJECT ${String(index+1).padStart(2,'0')}`;
    document.getElementById('projectDetailTitle').textContent=project.title||'Engineering project';
    document.getElementById('projectDetailDescription').textContent=project.description||'';
    const tags=document.getElementById('projectDetailTags');tags.textContent=project.technologies||'';
    const host=document.getElementById('projectDetailMedia');host.replaceChildren();
    const media=(project.media||[]).filter(item=>item && item.path && item.enabled!==false);
    if(!media.length){
      const empty=document.createElement('p');empty.className='project-media-empty';
      empty.textContent='Project photographs, GIF demonstrations and videos will appear here when added from the Admin Panel.';
      host.append(empty);
    }else{
      media.forEach(item=>{
        const card=document.createElement('figure');card.className='project-detail-media-item';
        const frame=document.createElement('div');frame.className='project-detail-media-frame';
        if(item.type==='video'){
          const video=document.createElement('video');video.src=item.path;video.controls=true;video.preload='metadata';video.playsInline=true;if(item.poster)video.poster=item.poster;frame.append(video);
        }else{
          const image=document.createElement('img');image.src=item.path;image.alt=item.title||project.title||'Project media';image.loading='lazy';frame.append(image);
        }
        const caption=document.createElement('figcaption');caption.textContent=item.title||item.filename||'Project media';
        if(item.description){const desc=document.createElement('small');desc.textContent=item.description;caption.append(desc);}
        card.append(frame,caption);host.append(card);
      });
    }
    const link=document.getElementById('projectDetailLink');
    if(project.url){link.href=project.url;link.hidden=false;}else link.hidden=true;
    overlay.hidden=false;document.body.classList.add('project-detail-open');
    document.getElementById('projectDetailClose').focus();
  }
  function closeProjectDetails(){
    const overlay=document.getElementById('projectDetailOverlay');if(!overlay)return;
    overlay.hidden=true;document.body.classList.remove('project-detail-open');
    overlay.querySelectorAll('video').forEach(video=>video.pause());
  }

  function applyFilter(filter) {
    document.querySelectorAll('.project-card').forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
      if (!card.hidden && !prefersReduced) {
        card.classList.remove('filter-enter');
        requestAnimationFrame(() => card.classList.add('filter-enter'));
      }
    });
  }

  function observeReveal(elements) {
    if (!('IntersectionObserver' in window)) {
      elements.forEach(el => el.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });
    elements.forEach((el, index) => {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 65}ms`);
      observer.observe(el);
    });
  }

  document.getElementById('projectDetailClose')?.addEventListener('click',closeProjectDetails);
  document.getElementById('projectDetailOverlay')?.addEventListener('click',event=>{if(event.target.id==='projectDetailOverlay')closeProjectDetails();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeProjectDetails();});

  // Mobile navigation
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', event => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    if (window.__portfolioQuotes) renderEngineeringQuote(window.__portfolioQuotes, true);
    const href=link.getAttribute('href')||'';
    if(href.startsWith('#')&&href.length>1){
      const target=document.getElementById(decodeURIComponent(href.slice(1)));
      if(target){
        event.preventDefault();
        history.pushState(null,'',href);
        target.scrollIntoView({behavior:'smooth',block:'start'});
      }
    }
  }));
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      if (window.__portfolioQuotes) renderEngineeringQuote(window.__portfolioQuotes, true);
    });
  });

  document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    applyFilter(button.dataset.filter);
  }));

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Lightweight reading progress
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  let scheduled = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    scheduled = false;
  };
  addEventListener('scroll', () => {
    if (!scheduled) { requestAnimationFrame(updateProgress); scheduled = true; }
  }, { passive: true });
  updateProgress();

  // Staggered reveal without a third-party animation library
  if (!prefersReduced) {
    observeReveal(document.querySelectorAll(
      '.section-heading,.about-content,.about-facts,.skill-card,.timeline-item,.education-list article,.cert-list'
    ));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // data/portfolio.json is the single source of truth for the localhost website.
  // The Admin Panel writes to this file through run_portfolio_server.py.
  async function loadPortfolioData() {
    const response = await fetch(`data/portfolio.json?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Portfolio data unavailable (${response.status})`);
    return response.json();
  }

  function applyPortfolioData(data) {
    const selectedTheme = data.appearance?.siteTheme || 'pcb';
    document.documentElement.dataset.theme = selectedTheme;

    window.__portfolioQuotes = data.quotes || [];
    setBoundContent(data);
    renderHeroProfileTags(data.profile||{});
    renderProfilePhoto(data.profile?.photo || '');
    renderAppearance(data.appearance || {});
    renderMedia(data.media || []);
    renderHeroMedia(data.media || []);
    renderProjects(Array.isArray(data.projects) ? data.projects : []);
    renderAboutFacts(data.about?.facts || []);
    renderMoreLinks(data.links || []);
    renderEngineeringQuote(data.quotes || [], !document.documentElement.classList.contains('portfolio-data-ready'));
    renderSkills(data.skills || []);
    renderExperience(data.experience || []);
    renderEducation(data.education || [], data.certifications || []);
    renderCertificationGallery(data.certificationMedia || []);
    document.documentElement.classList.add('portfolio-data-ready');
  }

  // Refresh when returning to the portfolio tab after an Admin Panel save.
  window.addEventListener('focus', () => {
    loadPortfolioData().then(applyPortfolioData).catch(error => console.warn('Could not refresh portfolio data.', error));
  });

  window.addEventListener('storage', event => {
    if (event.key === 'darshPortfolioDraft') {
      loadPortfolioData().then(applyPortfolioData).catch(error => console.warn('Could not refresh portfolio data.', error));
    }
  });

  loadPortfolioData()
    .then(applyPortfolioData)
    .catch(error => {
      console.error('Portfolio content could not be loaded:', error);
      const grid = document.getElementById('projectGrid');
      if (grid) grid.innerHTML = '<p class="project-load-error">Projects could not be loaded. Run the site using Start-Preview.bat or check data/portfolio.json.</p>';
    });
})();


// Premium micro-interactions: scroll-aware header, back-to-top and subtle hero parallax.
(() => {
  const header = document.querySelector('.site-header');
  const topButton = document.querySelector('.back-to-top');
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      header?.classList.toggle('is-scrolled', y > 12);
      topButton?.classList.toggle('is-visible', y > 520);
      queued = false;
    });
  };
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  const hero = document.querySelector('.hero');
  const photo = document.querySelector('.hero-photo');
  const canHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && photo && canHover && !reduced) {
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      photo.style.transform = `scale(1.045) translate3d(${x * -8}px,${y * -6}px,0)`;
    }, {passive:true});
    hero.addEventListener('pointerleave', () => {
      photo.style.transform = '';
    }, {passive:true});
  }
})();
