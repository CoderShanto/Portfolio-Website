/* Loads index.json, renders list, renders Markdown articles */
(() => {
  const list = document.getElementById('post-list');
  const listView = document.getElementById('list-view');
  const articleView = document.getElementById('article-view');

  // ===== AUTO DATE & TIME FUNCTIONS =====
  // If date is "today" or empty, uses today's date automatically
  const fmt = (d) => {
    const dateObj = (!d || d.toLowerCase() === 'today') ? new Date() : new Date(d);
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // ======================================

  let posts = [];

  // Theme (shared with portfolio)
  const tb = document.querySelector('.theme-toggle');
  const saved = localStorage.getItem('portfolio-theme');
  if (saved === 'light' || saved === 'dark') document.body.dataset.theme = saved;
  const setBtn = () => tb.innerHTML = document.body.dataset.theme === 'light'
    ? '<i class="fa-regular fa-sun" aria-hidden="true"></i>' : '<i class="fa-regular fa-moon" aria-hidden="true"></i>';
  setBtn();
  tb.addEventListener('click', () => {
    document.body.dataset.theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('portfolio-theme', document.body.dataset.theme); setBtn();
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  // Mobile menu
  const mb = document.querySelector('.menu-toggle'), menu = document.querySelector('.menu');
  mb.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    mb.setAttribute('aria-expanded', String(open));
    mb.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  async function loadPosts() {
    try {
      const res = await fetch('articles/index.json');
      posts = (await res.json()).posts;
      renderList();
      route();
    } catch (e) {
      list.innerHTML = '<p class="post-empty">Could not load articles. Are you running via Live Server (not file://)?</p>';
    }
  }

  function renderList() {
    list.innerHTML = posts.map(p => `
      <a class="post-card" href="blog.html#${p.slug}">
        <span class="pc-cat">${p.category}</span>
        <h3>${p.title}</h3>
        <p>${p.excerpt}</p>
        <div class="pc-foot"><span>${fmt(p.date)}</span><span>${p.readTime}</span></div>
      </a>`).join('');
  }

    async function openPost(slug) {
    const p = posts.find(x => x.slug === slug);
    if (!p) { showList(); return; }
    
    try {
      // ১. আর্টিকেলের Markdown ফাইলটি ফেচ (Fetch) করা
      const md = await (await fetch('articles/' + p.file)).text();
      
      // ২. অটোমেটিক Read Time ক্যালকুলেট করা
      const words = md.trim().split(/\s+/).length; // মোট শব্দ সংখ্যা গুনা
      const mins = Math.max(1, Math.round(words / 225)); // ২২৫ শব্দ = ১ মিনিট ধরে হিসাব
      
      // ৩. HTML-এ ডাটা বসানো
      document.getElementById('article-cat').textContent = p.category;
      document.getElementById('article-title').textContent = p.title;
      
      // এখানে এখন অটোমেটিক ক্যালকুলেট করা 'mins' ব্যবহার হচ্ছে
      document.getElementById('article-meta').innerHTML = `
        <span><i class="fa-regular fa-calendar"></i> ${fmt(p.date)}</span>
        <span><i class="fa-regular fa-clock"></i> ${mins} min read</span>
      `;
      
      // ৪. মার্কডাউন কে HTML এ কনভার্ট করে দেখানো
      document.getElementById('article-body').innerHTML = marked.parse(md);
      // The page already shows the title, so drop the one inside the Markdown
      const first = document.querySelector('#article-body > h1:first-child');
      if (first) first.remove();
      
      // ৫. ভিউ চেঞ্জ করা এবং উপরে স্ক্রল করা
      listView.hidden = true; 
      articleView.hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
    } catch (e) {
      document.getElementById('article-body').innerHTML = '<p>Could not load this article.</p>';
    }
  }

  function showList() { listView.hidden = false; articleView.hidden = true; }
  function route() {
    const slug = location.hash.replace('#', '');
    if (slug && posts.some(p => p.slug === slug)) openPost(slug); else showList();
  }
  document.getElementById('back-btn').addEventListener('click', e => { e.preventDefault(); history.pushState(null,'',location.pathname); showList(); });
  window.addEventListener('hashchange', route);
  loadPosts();
})();