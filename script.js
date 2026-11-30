// Accent switcher: sets data-theme on <html> and remembers it. Default is amber (no attribute).
const swatches = document.querySelectorAll('.swatch');

function setAccent(name) {
  if (name === 'amber') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = name;
  swatches.forEach((s) => s.setAttribute('aria-pressed', String(s.dataset.theme === name)));
  try { localStorage.setItem('accent', name); } catch (e) {}
}

let saved = 'amber';
try { saved = localStorage.getItem('accent') || 'amber'; } catch (e) {}
setAccent(saved);
swatches.forEach((s) => s.addEventListener('click', () => setAccent(s.dataset.theme)));

// Placeholder: no backend yet, so the form opens the mail app with fields prefilled.
// Swap for a form service (Formspree, Web3Forms) later if you want real submissions.
const OWNER_EMAIL = 'vigneshjagannadhan1998@gmail.com';

const contactForm = document.getElementById('contact-form');
if (contactForm) contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = encodeURIComponent(`${f.get('reason')} - ${f.get('name')}`);
  const body = encodeURIComponent(
    `Name: ${f.get('name')}\nContact: ${f.get('contact')}\n\n${f.get('message') || ''}`
  );
  window.location.href = `mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}`;
});

// Projects page: Work / Personal tabs. #personal in the URL opens that tab.
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.panel');

function showTab(name) {
  tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.tab === name)));
  panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
  history.replaceState(null, '', '#' + name);
}

if (tabs.length) {
  tabs.forEach((t) => t.addEventListener('click', () => showTab(t.dataset.tab)));
  // #personal, or a link to a group inside it (e.g. #packages), opens the Personal tab
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target && target.closest('[data-panel="personal"]')) {
    showTab('personal');
    if (target.id !== 'personal') {
      history.replaceState(null, '', location.pathname + '#' + target.id);
      target.scrollIntoView();
    }
  }
}

// "Back to projects" links (data-back): if the visitor came from the projects page,
// go back in history instead of opening it again. A plain link would add a new history
// entry on every round trip, so the browser back gesture had to replay every visit.
// Opened directly (shared link, search result), it stays a normal link.
document.querySelectorAll('[data-back]').forEach((a) => {
  a.addEventListener('click', (e) => {
    let ref;
    try { ref = new URL(document.referrer); } catch (err) { return; }
    // Cloudflare Pages serves /projects.html as /projects, so accept both
    if (ref.origin === location.origin && /\/projects(\.html)?$/.test(ref.pathname) && history.length > 1) {
      e.preventDefault();
      history.back();
    }
  });
});

// Project pages: progress bar, contents scroll-spy, reveal on scroll, accordion
// "expand all", copy buttons, typing terminal and the screenshot lightbox.
if (document.body.classList.contains('case-body')) {
  const root = document.documentElement;

  // reading progress (CSS scales the bar by --p, 0 to 1)
  const bar = document.querySelector('.progress');
  if (bar) {
    const setProgress = () => {
      const max = root.scrollHeight - root.clientHeight;
      bar.style.setProperty('--p', max > 0 ? String(root.scrollTop / max) : '0');
    };
    document.addEventListener('scroll', setProgress, { passive: true });
    setProgress();
  }

  // terminal sessions print their lines one by one the first time they are seen
  const playTerminal = (el) => {
    el.querySelectorAll('.t-line').forEach((line, i) => setTimeout(() => line.classList.add('is-on'), i * 420));
  };

  const revealables = [...document.querySelectorAll('[data-reveal], [data-typing]')];
  const sections = [...document.querySelectorAll('.case__section')];
  if ('IntersectionObserver' in window) {
    // reveal each block once as it scrolls into view
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        if (e.target.hasAttribute('data-typing')) playTerminal(e.target);
        reveal.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    revealables.forEach((s) => reveal.observe(s));

    // highlight the contents link for the section in the upper part of the screen
    const links = new Map([...document.querySelectorAll('.toc a')].map((a) => [a.hash.slice(1), a]));
    if (links.size) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          links.forEach((a) => a.removeAttribute('aria-current'));
          links.get(e.target.id)?.setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      sections.forEach((s) => spy.observe(s));
    }
  } else {
    revealables.forEach((s) => s.classList.add('is-visible'));
    document.querySelectorAll('.t-line').forEach((l) => l.classList.add('is-on'));
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.t-line').forEach((l) => l.classList.add('is-on'));
  }

  // "Expand all" / "Collapse all" for the engineering problems accordion
  document.querySelectorAll('[data-toggle-all]').forEach((btn) => {
    const items = btn.parentElement.querySelectorAll('details');
    const sync = () => { btn.textContent = [...items].every((d) => d.open) ? 'Collapse all' : 'Expand all'; };
    btn.addEventListener('click', () => {
      const open = btn.textContent === 'Expand all';
      items.forEach((d) => { d.open = open; });
      sync();
    });
    items.forEach((d) => d.addEventListener('toggle', sync));
    sync();
  });

  // copy buttons on code snippets
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.nextElementSibling.innerText);
        btn.textContent = 'Copied';
      } catch (e) {
        btn.textContent = 'Press Ctrl+C';
      }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
    });
  });

  // screenshot lightbox: click to open, click anywhere or Esc to close
  const box = document.querySelector('.lightbox');
  if (box) {
    document.querySelectorAll('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const img = box.querySelector('img');
        img.src = btn.dataset.lightbox;
        img.alt = btn.dataset.alt || '';
        box.showModal();
      });
    });
    box.addEventListener('click', () => box.close());
  }
}
