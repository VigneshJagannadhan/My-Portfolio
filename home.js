// Home page only (index.html): reveal on scroll, nav scroll-spy, the typing editor,
// count-up stats, pointer spotlights, copy buttons and the Ctrl/Cmd+K command menu.
// Everything degrades to a fully visible static page without JS or with reduced motion.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // show the right modifier key in shortcut hints
  const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  if (/mac|iphone|ipad/i.test(platform)) document.querySelectorAll('[data-mod]').forEach((k) => { k.textContent = '⌘'; });

  // ---------- small toast for copy feedback (also announced to screen readers) ----------
  const toastEl = document.createElement('p');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  document.body.append(toastEl);
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2000);
  };
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  };

  // ---------- reveal sections once as they scroll into view ----------
  const revealEls = document.querySelectorAll('[data-in]');
  if (hasIO && !reduce) {
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        ro.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => ro.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  // ---------- nav: underline the link for the section in the middle of the screen ----------
  const navLinks = new Map([...document.querySelectorAll('.nav__links a[href^="#"]')].map((a) => [a.hash.slice(1), a]));
  if (hasIO && navLinks.size) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.removeAttribute('aria-current'));
        const link = navLinks.get(e.target.id);
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach((s) => spy.observe(s));
  }

  // ---------- hero editor: type the Dart file out, then run "flutter analyze" ----------
  const code = document.querySelector('[data-type] code');
  const term = document.querySelector('.editor__term');
  const finishEditor = () => { if (term) term.classList.add('is-on'); };

  if (code && !reduce) {
    const pre = code.parentElement;
    // lock the height so the hero does not jump while lines appear
    pre.style.minHeight = pre.offsetHeight + 'px';

    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const texts = nodes.map((n) => n.data);
    nodes.forEach((n) => { n.data = ''; });

    const caret = document.createElement('span');
    caret.className = 'tcaret';
    nodes[0].after(caret);

    const CHARS_PER_MS = 0.16; // about 160 characters a second
    let i = 0;
    let pos = 0;
    let last = 0;
    const step = (now) => {
      let budget = last ? Math.max(1, Math.round((now - last) * CHARS_PER_MS)) : 1;
      last = now;
      while (budget > 0 && i < nodes.length) {
        const full = texts[i];
        if (pos >= full.length) { i += 1; pos = 0; continue; }
        if (/\s/.test(full[pos])) {
          // whitespace (newlines, indentation) appears at once so typing never stalls on it
          while (pos < full.length && /\s/.test(full[pos])) pos += 1;
        } else {
          pos += 1;
          budget -= 1;
        }
        nodes[i].data = full.slice(0, pos);
        nodes[i].after(caret);
      }
      if (i < nodes.length) requestAnimationFrame(step);
      else setTimeout(finishEditor, 250);
    };
    setTimeout(() => requestAnimationFrame(step), 700);
  } else {
    finishEditor();
  }

  // ---------- stats count up from zero ----------
  if (!reduce) {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const decimals = Number(el.dataset.decimals) || 0;
      const start = performance.now() + 500;
      const DURATION = 1400;
      el.textContent = (0).toFixed(decimals);
      const tick = (now) => {
        const p = Math.min(1, Math.max(0, (now - start) / DURATION));
        el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // ---------- pointer spotlights: hero dot grid and project cards ----------
  if (finePointer && !reduce) {
    const hero = document.querySelector('.hero');
    const grid = document.querySelector('.hero__grid');
    if (hero && grid) {
      hero.addEventListener('pointermove', (e) => {
        const r = grid.getBoundingClientRect();
        grid.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        grid.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    }
    document.querySelectorAll('.wcard').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--x', (e.clientX - r.left) + 'px');
        card.style.setProperty('--y', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  // ---------- copy-email button in the contact section ----------
  document.querySelectorAll('button[data-copy-text]').forEach((btn) => {
    const label = btn.getAttribute('aria-label');
    btn.addEventListener('click', async () => {
      const ok = await copy(btn.dataset.copyText);
      btn.classList.toggle('is-done', ok);
      toast(ok ? 'Email copied to clipboard' : 'Could not copy, select the address instead');
      setTimeout(() => { btn.classList.remove('is-done'); btn.setAttribute('aria-label', label); }, 1600);
    });
  });

  // ---------- command menu: Ctrl/Cmd+K or "/" opens it, arrows move, Enter runs ----------
  const kbar = document.querySelector('.kbar');
  if (!kbar || typeof kbar.showModal !== 'function') {
    document.querySelectorAll('[data-kbar-open]').forEach((b) => { b.hidden = true; });
    return;
  }
  const input = kbar.querySelector('input');
  const empty = kbar.querySelector('.kbar__empty');
  const items = [...kbar.querySelectorAll('[role="option"]')];
  items.forEach((li, n) => { li.id = 'kbar-opt-' + n; });
  let active = 0;

  const visible = () => items.filter((li) => !li.hidden);
  const setActive = (idx) => {
    const v = visible();
    items.forEach((li) => li.setAttribute('aria-selected', 'false'));
    if (!v.length) { input.removeAttribute('aria-activedescendant'); return; }
    active = (idx + v.length) % v.length;
    v[active].setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', v[active].id);
    v[active].scrollIntoView({ block: 'nearest' });
  };
  const filter = () => {
    const q = input.value.trim().toLowerCase();
    items.forEach((li) => { li.hidden = q !== '' && !li.textContent.toLowerCase().includes(q); });
    empty.hidden = visible().length > 0;
    setActive(0);
  };
  const open = () => {
    if (kbar.open) return;
    input.value = '';
    filter();
    kbar.showModal();
    input.focus();
  };
  const run = (li) => {
    if (!li) return;
    kbar.close();
    const d = li.dataset;
    if (d.go) {
      const target = document.querySelector(d.go);
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', d.go);
    } else if (d.copyText) {
      copy(d.copyText).then((ok) => toast(ok ? 'Email copied to clipboard' : 'Could not copy, the email is in the contact section'));
    } else if (d.href) {
      const a = document.createElement('a');
      a.href = d.href;
      if (d.download) a.download = d.download;
      if ('newTab' in d) { a.target = '_blank'; a.rel = 'noopener'; }
      a.click();
    }
  };

  input.addEventListener('input', filter);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); run(visible()[active]); }
  });
  items.forEach((li) => {
    li.addEventListener('click', () => run(li));
    li.addEventListener('pointermove', () => {
      const idx = visible().indexOf(li);
      if (idx !== active) setActive(idx);
    });
  });
  // a click on the backdrop lands on the dialog element itself
  kbar.addEventListener('click', (e) => { if (e.target === kbar) kbar.close(); });
  document.querySelectorAll('[data-kbar-open]').forEach((b) => b.addEventListener('click', open));
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (kbar.open) kbar.close(); else open();
    } else if (e.key === '/' && !kbar.open && !e.target.closest('input, textarea, select, [contenteditable]')) {
      e.preventDefault();
      open();
    }
  });
})();
