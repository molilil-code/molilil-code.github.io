(() => {
  const el = id => document.getElementById(id);
  const page = document.documentElement;
  const nav = el('links'), menu = el('menu');
  const key = 'feifei-chen-language';
  const url = new URL(location.href);
  let pref = url.searchParams.get('lang');
  if (!pref) { try { pref = localStorage.getItem(key); } catch {} }
  const chinese = () => page.lang === 'zh-CN';
  function changeLanguage(zh) {
    page.lang = zh ? 'zh-CN' : 'en';
    document.title = zh ? '陈菲菲的个人主页 | 中南大学' : 'Feifei Chen (陈菲菲) – Personal Page';
    el('language').setAttribute('aria-label', zh ? 'Switch to English' : '切换到中文');
    menu.setAttribute('aria-label', zh ? '导航菜单' : 'Navigation menu');
    nav.setAttribute('aria-label', zh ? '主导航' : 'Main');
    el('copyMail').title = zh ? '复制邮箱地址' : 'Copy email address';
    el('copyMail').setAttribute('aria-label', el('copyMail').title);
    document.querySelectorAll('output').forEach(node => node.textContent = '');
  }
  function openMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  changeLanguage(pref === 'zh' || pref === 'zh-CN');
  el('language').addEventListener('click', () => {
    changeLanguage(!chinese());
    const language = chinese() ? 'zh' : 'en';
    try { localStorage.setItem(key, language); } catch {}
    const link = new URL(location.href);
    link.searchParams.set('lang', language);
    try { history.replaceState(null, '', link); } catch {}
  });
  menu.addEventListener('click', () => openMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) openMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      openMenu(false);
      menu.focus();
    }
  });
  window.matchMedia('(max-width:800px)').addEventListener('change', () => openMenu(false));
  document.querySelectorAll('.resources button[aria-controls]').forEach(button => {
    const panel = el(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    });
  });
  function clipboard(button, value, status, fallback) {
    let timer;
    el(button).addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(value); ok = true; } catch {
        const tmp = document.createElement('textarea');
        tmp.value = value;
        tmp.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(tmp);
        tmp.select();
        try { ok = document.execCommand('copy'); } catch {}
        tmp.remove();
        el(button).focus({preventScroll:true});
      }
      clearTimeout(timer);
      el(status).textContent = ok ? (chinese() ? '已复制' : 'Copied!') : (fallback || (chinese() ? '请选中上方文本复制' : 'Select the text above to copy.'));
      timer = setTimeout(() => { el(status).textContent = ''; }, ok ? 2400 : 10000);
    });
  }
  const address = document.querySelector('.social a[href^="mailto:"]').getAttribute('href').slice(7);
  clipboard('copyMail', address, 'mailStatus', address);
  const viewer = el('figure');
  document.querySelectorAll('#publications article').forEach(article => {
    const id=article.id;
    clipboard('copy-'+id, el('bib-'+id).textContent, 'status-'+id);
    const cover = article.querySelector('.paper-img');
    cover.addEventListener('click', () => {
      el('figure-title').textContent = cover.dataset.name + (chinese() ? ' · 图 1' : ' · Figure 1');
      const img = cover.querySelector('img').cloneNode();
      viewer.querySelector('.figure-body').replaceChildren(img);
      viewer.showModal();
    });
  });
  el('dismiss').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.querySelector('.figure-body').addEventListener('click', e => {
    if(e.target.tagName === 'IMG') e.target.classList.toggle('zoom');
  });
})();
