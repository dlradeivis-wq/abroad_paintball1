// ===== Ajustes: segundo do vídeo para cada pose =====
const POSE = {
  descanso: 0.0,
  esquerda: 1.9,  // em 1.2s o soldado ainda está começando a virar
  frente:   2.6,  // em 2.1s ele ainda mira para a esquerda
  direita:  3.1,
  cima:     4.1,
};
const SUAVIDADE = 7;            // maior = resposta mais rápida
const TEMPO_PARADO = 3000;      // ms sem mexer até voltar ao descanso

// Frames do soldado já com fundo transparente (assets/frames/000.webp ...)
const FPS = 24, TOTAL = 104;

const canvas = document.getElementById('soldado');
const ctx    = canvas.getContext('2d');
const aviso  = document.getElementById('aviso');

let alvo = 0, atual = 0, anterior = performance.now(), timer;

// ----- Carregamento dos frames -----
const frames = new Array(TOTAL);
let prontos = 0, ultimo = -1;

function carregar() {
  for (let i = 0; i < TOTAL; i++) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      frames[i] = img;
      prontos++;
      if (prontos === 1 || i === 0) desenhar(true);
      if (prontos < TOTAL) aviso.textContent = 'Carregando o operador… ' + Math.round(100 * prontos / TOTAL) + '%';
      else aviso.hidden = true;
      if (i === 0) aviso.hidden = true;     // com o primeiro frame já dá para mostrar o soldado
    };
    img.onerror = () => { aviso.hidden = false; aviso.textContent = 'Não achei os frames. Confira a pasta assets/frames.'; };
    img.src = 'assets/frames/' + String(i).padStart(3, '0') + '.webp';
  }
}

// ----- Desenho: usa o frame pedido ou o mais próximo que já carregou -----
function desenhar(forcar) {
  let idx = Math.min(TOTAL - 1, Math.max(0, Math.round(atual * FPS)));
  if (!forcar && idx === ultimo) return;
  let f = frames[idx];
  for (let d = 1; !f && d < TOTAL; d++) f = frames[idx - d] || frames[idx + d];
  if (!f) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(f, 0, 0, canvas.width, canvas.height);
  ultimo = idx;
}

// ----- Mouse / toque -----
function mirar(e) {
  if (e.target.closest('#menu, #painel, button')) return;
  const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
  if (y < 0.28)                  alvo = POSE.cima;
  else if (x < 0.38)             alvo = POSE.esquerda;
  else if (x > 0.62)             alvo = POSE.direita;
  else if (y > 0.65)             alvo = POSE.frente;
  else                           alvo = POSE.descanso;
  dispatchEvent(new CustomEvent('pose', { detail: alvo }));
  clearTimeout(timer);
  timer = setTimeout(descansar, TEMPO_PARADO);
}
function descansar() { alvo = POSE.descanso; }
addEventListener('pointermove', mirar);
addEventListener('pointerdown', mirar);
document.documentElement.addEventListener('mouseleave', descansar);

// ----- Interpolação (lerp), igual em telas de 60 ou 144 Hz -----
function animar(agora) {
  const dt = Math.min((agora - anterior) / 1000, 0.1);
  anterior = agora;
  atual += (alvo - atual) * (1 - Math.exp(-SUAVIDADE * dt));
  desenhar();
  requestAnimationFrame(animar);
}

// ----- Menu retrátil -----
const toggle = document.getElementById('toggle');
const menu = document.getElementById('menu');
function abrirMenu(abrir) {
  menu.classList.toggle('aberto', abrir);
  menu.inert = !abrir;
  toggle.setAttribute('aria-expanded', abrir);
  toggle.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
}
toggle.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
addEventListener('keydown', e => { if (e.key === 'Escape') abrirMenu(false); });
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  menu.querySelector('.ativo').classList.remove('ativo');
  a.classList.add('ativo');
}));

// Botão inferior e setas do cabeçalho recolhem os links
const links = document.getElementById('links');
menu.querySelectorAll('.recolher').forEach(el => el.addEventListener('click', () => links.classList.toggle('recolhido')));
document.getElementById('recolher').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); links.classList.toggle('recolhido'); }
});

abrirMenu(true); // começa aberto em telas largas
if (innerWidth < 700) abrirMenu(false);

carregar();
requestAnimationFrame(animar);
