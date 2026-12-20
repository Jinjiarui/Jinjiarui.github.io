const root = document.documentElement;
// Preserve bookmarks from the former single-page homepage.
const home = document.body.dataset.home;
function followOldBookmark() {
  if (location.pathname !== home) return;
  const key = location.hash.slice(1);
  if (['publications','publication-index','agents','search','graphs','rl'].includes(key) || /^work-\d+$/.test(key)) {
    location.replace(home + 'publications/' + (key === 'publications' ? '' : location.hash));
  } else if (['education','experience','internships'].includes(key)) {
    location.replace(home + 'experience/' + (key === 'experience' ? '' : location.hash));
  }
}
followOldBookmark();
// Resolve direct links after the web fonts settle, before the reader starts scrolling.
if (location.hash && location.pathname !== home) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) {
    const initialHash = location.hash;
    let interrupted = false;
    const interrupt = () => { interrupted = true; };
    for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
      addEventListener(event, interrupt, {once: true, passive: true});
    }
    addEventListener('load', async () => {
      await document.fonts.ready;
      if (!interrupted && location.hash === initialHash) {
        target.scrollIntoView({behavior: 'instant', block: 'start'});
      }
    }, {once: true});
  }
}
addEventListener('hashchange', followOldBookmark);
const menu = document.querySelector('#navbarNav');
const toggle = document.querySelector('.navbar-toggler');
function showMenu(open) {
  menu.classList.toggle('show', open);
  toggle.classList.toggle('collapsed', !open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => showMenu(!menu.classList.contains('show'));
menu.onclick = () => showMenu(false);
const system = matchMedia('(prefers-color-scheme: dark)');
function theme(mode) {
  root.dataset.themeSetting = mode;
  root.dataset.theme = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
}
theme(localStorage.getItem('jiarui-theme') || 'system');
system.onchange = () => theme(root.dataset.themeSetting);
document.querySelector('#light-toggle').onclick = () => {
  const next = {system:'light', light:'dark', dark:'system'}[root.dataset.themeSetting];
  localStorage.setItem('jiarui-theme', next);
  theme(next);
};
const bar = document.querySelector('#progress');
const up = document.querySelector('.back-top');
function updateScroll() {
  bar.max = Math.max(1, root.scrollHeight - innerHeight);
  bar.value = scrollY;
  up.hidden = scrollY < 500;
}
addEventListener('scroll', updateScroll, {passive:true});
addEventListener('resize', updateScroll);
updateScroll();
const search = document.querySelector('#site-search');
const query = search.querySelector('input');
const results = search.querySelector('.results');
const index = document.querySelector('#search-index').content;
const items = Array.from(index.querySelectorAll('a'), link => ({
  link,
  text: (link.textContent + ' ' + (link.dataset.keywords || '')).toLowerCase()
}));
function filter() {
  const term = query.value.toLowerCase().trim();
  results.replaceChildren();
  for (const {link, text} of items) {
    if (text.includes(term)) results.append(link.cloneNode(true));
  }
  if (!results.childElementCount) results.textContent = 'No results found.';
}
results.onclick = e => {
  if (e.target.closest('a')) search.close();
};
function openSearch() {
  query.value = '';
  filter();
  search.showModal();
  query.focus();
}
query.oninput = filter;
query.onkeydown = e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    results.firstElementChild?.click();
  }
};
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (search.open) search.close(); else openSearch();
  }
});
