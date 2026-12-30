(() => {
  "use strict";
  const base = new URL(".", window.location.href);
  const resolve = value => {
    if (!value) return "";
    try { return new URL(String(value).replace(/^\/+/, ""), base).href; }
    catch { return ""; }
  };
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
  const formatDate = value => {
    if (!value) return "Engineering note";
    const d = new Date(String(value).length === 7 ? `${value}-01T00:00:00` : value);
    return Number.isNaN(d.getTime()) ? "Engineering note" :
      new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric"}).format(d);
  };
  async function loadLatest() {
    const host = document.getElementById("latestArticles");
    if (!host) return;
    try {
      const response = await fetch(resolve("content-index.json"), {cache:"no-store"});
      if (!response.ok) throw new Error(`Content index unavailable (${response.status})`);
      const index = await response.json();
      const items = (index.items || [])
        .filter(item => item && item.published !== false && item.status !== "draft" &&
          ["blog","study","research"].includes(String(item.type || "").toLowerCase()))
        .sort((a,b) => String(b.date || b.updated || "").localeCompare(String(a.date || a.updated || "")))
        .slice(0,3);
      if (!items.length) {
        host.innerHTML = '<p class="loading-note">New engineering articles will appear here when published.</p>';
        return;
      }
      host.innerHTML = items.map((item, i) => {
        const fallback = i === 0 ? "assets/blog/images/stm32-development-board.jpg" :
          (String(item.type).toLowerCase() === "study" ? "assets/backgrounds/industrial-ethernet.svg" : "assets/backgrounds/dsp-control-loop.svg");
        const cover = resolve(item.cover || fallback);
        const title = esc(item.title || "Engineering article");
        const excerpt = esc(item.excerpt || "Engineering notes, implementation details and practical findings.");
        const slug = encodeURIComponent(item.slug || "");
        const kind = String(item.type || "blog").toUpperCase();
        return `<a class="latest-card" href="blog-post.html?kind=${encodeURIComponent(String(item.type || "blog") === "study" ? "study" : "article")}&slug=${slug}">
          <img src="${cover}" alt="${title}" width="640" height="360" loading="lazy" decoding="async" onerror="this.style.display='none'">
          <span class="latest-copy"><h3>${title}</h3><p>${excerpt}</p><span class="latest-meta">▣ ${formatDate(item.date || item.updated)} &nbsp; · &nbsp; ${esc(kind)}</span></span>
        </a>`;
      }).join("");
    } catch (error) {
      console.warn("Latest articles could not be loaded.", error);
      host.innerHTML = '<p class="loading-note">Articles are available from the <a href="blog.html">engineering blog</a>.</p>';
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".site-header .nav");
    toggle?.addEventListener("click", () => {
      const open = nav?.classList.toggle("is-open") || false;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded","false");
    }));
    loadLatest();
  });
})();
