/* Injects the 3 latest posts into #latest-posts on index.html */
(() => {
  const box = document.getElementById('latest-posts');
  if (!box) return;
  const fmt = d => new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  fetch('articles/index.json')
    .then(r => r.json())
    .then(({ posts }) => {
      box.innerHTML = posts.slice(0, 3).map(p => `
        <a class="post-card" href="blog.html#${p.slug}">
          <span class="pc-cat">${p.category}</span>
          <h3>${p.title}</h3>
          <p>${p.excerpt}</p>
          <div class="pc-foot"><span>${fmt(p.date)} · ${p.readTime}</span><i class="fa-solid fa-arrow-right"></i></div>
        </a>`).join('');
    })
    .catch(() => { box.innerHTML = '<p class="post-empty">No articles published yet — add one to <code>articles/index.json</code>.</p>'; });
})();