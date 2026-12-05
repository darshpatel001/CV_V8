(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const safeText = value => String(value ?? '');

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
      card.className = 'project-card';
      card.dataset.category = project.category || 'embedded';
      const top = document.createElement('div');
      top.className = 'project-top';
      const label = document.createElement('span');
      label.textContent = project.eyebrow || `${String(index + 1).padStart(2, '0')} / PROJECT`;
      const arrow = document.createElement('span');
      arrow.textContent = '↗';
      top.append(label, arrow);
      const title = document.createElement('h3');
      title.textContent = safeText(project.title);
      const description = document.createElement('p');
      description.textContent = safeText(project.description);
      const tags = document.createElement('div');
      tags.className = 'project-tags';
      tags.textContent = safeText(project.technologies);
      card.append(top, title, description, tags);
      if (project.url) {
        const link = document.createElement('a');
        link.href = project.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'View on GitHub ↗';
        card.append(link);
      }
      fragment.append(card);
    });
    grid.replaceChildren(fragment);
    const count = document.querySelector('.filter[data-filter="all"] span');
    if (count) count.textContent = projects.length;
    applyFilter(document.querySelector('.filter.active')?.dataset.filter || 'all');
    if (!prefersReduced) observeReveal(grid.querySelectorAll('.project-card'));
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

  // Mobile navigation
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    if (window.__portfolioQuotes) renderEngineeringQuote(window.__portfolioQuotes, true);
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
    window.__portfolioQuotes = data.quotes || [];
    setBoundContent(data);
    renderProjects(Array.isArray(data.projects) ? data.projects : []);
    renderAboutFacts(data.about?.facts || []);
    renderMoreLinks(data.links || []);
    renderEngineeringQuote(data.quotes || [], !document.documentElement.classList.contains('portfolio-data-ready'));
    renderSkills(data.skills || []);
    renderExperience(data.experience || []);
    renderEducation(data.education || [], data.certifications || []);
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
