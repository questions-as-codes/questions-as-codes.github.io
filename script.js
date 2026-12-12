// The title is flanked by two point grids on curved surfaces. Render only on resize.
function drawMesh() {
  const canvas = document.querySelector('#mesh');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const dark = document.documentElement.dataset.theme === 'dark';
  const reach = Math.min(610, width * (width < 700 ? .27 : .34));
  ctx.fillStyle = dark ? '#82b0ff' : '#3670de';
  for (const side of [0,1]) {
    ctx.save();
    if (side) { ctx.translate(width,0); ctx.scale(-1,1); }
    const cols = Math.ceil(reach / 10);
    for (let i=0; i<=cols; i++) {
      const u = i / cols;
      for (let j=0; j<36; j++) {
        const v = j / 35;
        const x = reach * (u - .16*v);
        const y = height * (.42 + .13 * Math.sin((u+.29*v)*5.5 - (side ? 1.5 : .4))
          + (v-.5)*(.54 + .26*Math.cos(6*u + 1)) + .12*u);
        const fade = Math.pow(1-u,1.55) * Math.sin(v*Math.PI);
        ctx.globalAlpha = fade * (width < 1024 ? .38 : .81);
        ctx.beginPath();
        ctx.arc(x,y,1.1 + .68*(1-u),0,2*Math.PI);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
new ResizeObserver(drawMesh).observe(document.querySelector('#mesh'));


// Keep a theme preference specific to this edition of the project page.
const root = document.documentElement;
const theme = document.getElementById('theme-toggle');
function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  theme.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name=theme-color]').content = dark ? '#101723' : '#ffffff';
  drawMesh();
}
syncTheme();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  syncTheme();
  try { localStorage.setItem('qcv-paper-theme',root.dataset.theme); } catch {}
});

const menu = document.getElementById('menu-toggle');
const nav = document.getElementById('nav');
const navLinks = Array.from(nav.querySelectorAll('a'));
function toggleMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open) navLinks[0].focus({preventScroll:true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.masthead')) toggleMenu(false);
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus({preventScroll:true});
  }
});
const sections = navLinks.map(link => document.querySelector(link.hash));
function markSection() {
  const bottom = window.scrollY + innerHeight >= root.scrollHeight-3;
  const visible = sections.filter(s => s.getBoundingClientRect().top <= 148);
  const current = bottom ? sections.at(-1) : visible.at(-1) || sections[0];
  navLinks.forEach(link => {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',markSection);
window.addEventListener('load',markSection);
markSection();

// Selectable, deep-linkable result panels, with all data in the HTML for crawlers.
const tabs = Array.from(document.querySelectorAll('.tab-btn'));
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
function showResult(index) {
  tabs.forEach((tab,i) => {
    const active = index === i;
    panels[i].hidden = !active;
    tab.tabIndex = active ? 0 : -1;
    tab.setAttribute('aria-selected',String(active));
  });
}
function syncResultHash() {
  const index = panels.findIndex(panel => location.hash === '#' + panel.id);
  if (index !== -1) {
    showResult(index);
    document.getElementById('results').scrollIntoView({behavior:'instant'});
  } else if (location.hash === '#results') showResult(0);
}
showResult(0);
syncResultHash();
window.addEventListener('hashchange',syncResultHash);
tabs.forEach((tab,index) => {
  tab.addEventListener('click',() => {
    showResult(index);
    const hash = index === 0 ? '#results' : '#' + panels[index].id;
    history.replaceState(null,'',hash);
  });
  tab.addEventListener('keydown',event => {
    const next = {ArrowLeft:(index+tabs.length-1)%tabs.length, ArrowRight:(index+1)%tabs.length, Home:0, End:tabs.length-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  });
});

// Chapter links use the native player, including its captions and sound controls.
const video = document.getElementById('qcv-video');
const chapters = Array.from(document.querySelectorAll('[data-seek]'));
chapters.forEach(chapter => chapter.addEventListener('click',() => {
  video.currentTime = Number(chapter.dataset.seek);
  video.play().catch(() => video.focus());
}));
function activeChapter() {
  const active = chapters.filter(c => Number(c.dataset.seek) <= video.currentTime).at(-1);
  chapters.forEach(c => {
    if (c === active) c.setAttribute('aria-current','true');
    else c.removeAttribute('aria-current');
  });
}
activeChapter();
video.addEventListener('timeupdate',activeChapter);

// A native dialog keeps keyboard focus inside the enlarged figure.
const viewer = document.getElementById('viewer');
const full = document.getElementById('full-figure');
const zoomButton = document.getElementById('size');
const viewport = viewer.querySelector('.viewport');
function zoom(actual) {
  full.classList.toggle('actual',actual);
  zoomButton.textContent = actual ? 'Fit to window' : 'Actual size';
  viewport.scrollTo(0,0);
}
document.querySelectorAll('.zoom').forEach(link => link.addEventListener('click', event => {
  if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  full.src = link.href;
  full.alt = link.querySelector('img').alt;
  viewer.showModal();
  zoom(false);
}));
[full,zoomButton].forEach(item => item.addEventListener('click',() => zoom(!full.classList.contains('actual'))));
document.getElementById('dismiss').addEventListener('click',() => viewer.close());
viewer.addEventListener('click',event => {
  if (event.target === viewer) viewer.close();
});

// Manual selection remains available when clipboard permission is denied.
const copyButton = document.getElementById('copy-bib');
let copyTimeout;
copyButton.addEventListener('click', async () => {
  const label = copyButton.querySelector('span');
  const bib = document.getElementById('bibtex-code');
  clearTimeout(copyTimeout);
  try {
    await navigator.clipboard.writeText(bib.textContent);
    label.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(bib);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    label.textContent = 'Selected for copying';
  }
  copyTimeout = setTimeout(() => { label.textContent = 'Copy BibTeX'; },3000);
});

// Use the original paper table as a single source of truth for the comparison.
const accuracy = document.querySelector('#tab-main table');
const selector = document.getElementById('baseline');
const mainRows = [...accuracy.tBodies[0].rows];
const qcv = mainRows.find(row => row.classList.contains('highlight-row'));
const baselines = mainRows.slice(1, mainRows.findIndex((row,i) => i > 0 && row.classList.contains('group-row')));
const labels = Array.from(accuracy.tHead.rows[0].cells).slice(2,6);
baselines.forEach((row,i) => {
  const label = row.cells[0].textContent.split(' (')[0];
  selector.add(new Option(label, String(i)));
});
function updateChart() {
  const baseline = baselines[selector.selectedIndex];
  const rows = labels.map((label,i) => {
    const from = baseline.cells[i+2].textContent;
    const to = qcv.cells[i+2].textContent;
    const delta = Number(to) - Number(from);
    const row = document.createElement('div');
    row.className = 'gain-row';
    row.style.setProperty('--value', (100 * delta/5) + '%');
    const title = document.createElement('b');
    title.textContent = label.textContent;
    const values = document.createElement('span');
    values.textContent = from + ' → ' + to;
    const result = document.createElement('strong');
    result.textContent = '+' + delta.toFixed(1) + ' pp';
    row.append(title, values, document.createElement('i'), result);
    return row;
  });
  document.getElementById('gain-rows').replaceChildren(...rows);
}
selector.addEventListener('change',updateChart);
updateChart();
document.getElementById('gain-chart').hidden = false;

// Restore linked result headings after the browser's initial fragment jump.
window.addEventListener('load', () => {
  if (panels.some(panel => '#' + panel.id === location.hash)) {
    requestAnimationFrame(syncResultHash);
  }
});
