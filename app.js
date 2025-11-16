// app.js - Hub logic
const GAMES = [
  { id:'mwrl',   title:'Many-Worlds Roguelike', file:'mwrl.html', desc:'10-level roguelike' },
  { id:'qld',    title:'Level Devil',           file:'qld.html',  desc:'Platformer — collapse between A/B' },
  { id:'qpg',    title:'Entanglement Puzzle',   file:'qpg.html',  desc:'Entanglement Sokoban' },
  { id:'qspin',  title:'Quantum Spin Puzzle',   file:'qspin.html',desc:'Spin / lights-out style' },
  { id:'coin',   title:'Quantum Coin Toss',     file:'quantum_coin_toss_.html', desc:'Coin guessing levels' },
  { id:'lottery',title:'Quantum Lottery Pick',  file:'QuantumLotteryPick_NoSourceByte.html', desc:'Random draw & streaks' },
  { id:'bloch',  title:'Bloch Sphere Visualizer', file:'bloch/index.html', desc:'3D Bloch sphere (put Bloch files in /bloch/)' }
];

function makeThumbSVG(title, subtitle, color = '#335eea'){
  const w = 1200, h = 675;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>
    <rect width='100%' height='100%' fill='${color}' rx='28'/>
    <text x='60' y='120' font-family='Inter, Arial' font-size='56' fill='#fff' font-weight='700'>${escapeHtml(title)}</text>
    <text x='60' y='170' font-family='Inter, Arial' font-size='24' fill='rgba(255,255,255,0.9)'>${escapeHtml(subtitle)}</text>
    <rect x='60' y='220' width='420' height='180' rx='12' fill='rgba(0,0,0,0.08)'/>
    <text x='110' y='330' font-family='monospace' font-size='80' fill='rgba(255,255,255,0.12)'>▶</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

const grid = document.getElementById('grid');
GAMES.forEach((g,i)=>{
  const card = document.createElement('article');
  card.className = 'card';
  card.tabIndex = 0;
  const thumb = makeThumbSVG(g.title, g.desc, ['#335eea','#ef4b5c','#f59e0b','#06b6d4','#7c3aed','#fb7185','#34d399'][i%7]);
  card.innerHTML = `
    <img class="thumb" src="${thumb}" alt="${escapeHtml(g.title)} thumbnail"/>
    <div class="card-body">
      <div>
        <div class="title">${escapeHtml(g.title)}</div>
        <div class="meta">${escapeHtml(g.desc)}</div>
      </div>
      <div class="card-foot">
        <button class="btn play">Play</button>
        <button class="btn ghost open">Open</button>
      </div>
    </div>`;
  const playBtn = card.querySelector('.play');
  const openBtn = card.querySelector('.open');
  function openGame(){
    openModal(g);
  }
  playBtn.addEventListener('click', (e)=>{ e.stopPropagation(); openGame(); });
  openBtn.addEventListener('click', (e)=>{ e.stopPropagation(); window.open(g.file, '_blank'); });
  card.addEventListener('click', openGame);
  card.addEventListener('keydown', (ev)=>{ if(ev.key==='Enter' || ev.key===' ') { ev.preventDefault(); openGame(); } });
  grid.appendChild(card);
  setTimeout(()=>card.classList.add('show'), 80 * i);
});

document.getElementById('search').addEventListener('input', (e)=>{
  const q = e.target.value.trim().toLowerCase();
  let visible = 0;
  Array.from(grid.children).forEach(card=>{
    const title = (card.querySelector('.title')?.textContent || '').toLowerCase();
    const meta  = (card.querySelector('.meta')?.textContent || '').toLowerCase();
    const keep = !q || title.includes(q) || meta.includes(q);
    card.style.display = keep ? '' : 'none';
    if(keep) visible++;
  });
  document.getElementById('count').textContent = visible + ' games';
});

// Modal / iframe player
const modal = document.getElementById('modal');
const iframe = document.getElementById('player-frame');
const modalTitle = document.getElementById('modal-title');
const openNewBtn = document.getElementById('open-new');

function openModal(g){
  modal.classList.add('show');
  modal.setAttribute('aria-hidden','false');
  modalTitle.textContent = g.title;
  // use relative path - keep game's internal asset references intact
  iframe.src = g.file;
  openNewBtn.onclick = ()=> window.open(g.file, '_blank');
  document.body.style.overflow = 'hidden';
}
function closeModal(){
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden','true');
  iframe.src = 'about:blank';
  document.body.style.overflow = '';
}
document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click', closeModal));
document.getElementById('close').addEventListener('click', closeModal);
window.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeModal(); });

// small prefetch on hover
grid.addEventListener('mouseover', (e)=>{
  const card = e.target.closest('.card');
  if(!card) return;
  const idx = Array.from(grid.children).indexOf(card);
  const g = GAMES[idx];
  if(g && g.file){
    const link = document.createElement('link'); link.rel = 'prefetch'; link.href = g.file; document.head.appendChild(link);
  }
});
