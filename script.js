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
