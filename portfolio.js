const menu = document.querySelector('.menu-switch');
const navigation = document.querySelector('#navigation');
function setMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const art = document.querySelector('.cover-art');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
art.addEventListener('pointermove', event => {
  if (motion.matches || event.pointerType !== 'mouse') return;
  const rect = art.getBoundingClientRect();
  art.style.setProperty('--dx', ((event.clientX - rect.left) / rect.width - .5) * 22 + 'px');
  art.style.setProperty('--dy', ((event.clientY - rect.top) / rect.height - .5) * 22 + 'px');
});
art.addEventListener('pointerleave', () => {
  art.style.removeProperty('--dx');
  art.style.removeProperty('--dy');
});

const scene = document.querySelector('.game-visual');
const formButtons = scene.querySelectorAll('[data-form]');
formButtons.forEach(button => button.addEventListener('click', () => {
  scene.classList.toggle('soul', button.dataset.form === 'soul');
  scene.querySelector('.hito').setAttribute('aria-label', 'Hito walking in ' + button.dataset.form + ' form');
  formButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
}));

const sprites = [
  ['hunter','Hunter',9], ['hito','Hito',8], ['soul','Hito · soul',8],
  ['shrine','Cat shrine'], ['last-star','Last Star'], ['ice-tear','Ice Tear'], ['blick-rose','Blick rose'],
  ...Array.from({ length: 5 }, (_, i) => ['mint' + (i + 1), 'Mint ' + (i + 1)])
];
const picker = document.querySelector('#sprite-picker');
const proof = document.querySelector('#proof-image');
const playback = document.querySelector('#playback');
const play = document.querySelector('#play-frames');
const frame = document.querySelector('#frame');
const count = document.querySelector('#frame-count');
let current = sprites[0];
let timer;
function source([file,,length], number = 1) {
  return length ? 'assets/frames/' + file + '-' + number + '.png' : 'assets/' + file + '.png';
}
function stop() {
  clearInterval(timer);
  timer = undefined;
  play.textContent = 'Play';
}
function draw() {
  proof.src = source(current, frame.value);
  count.textContent = frame.value + ' / ' + frame.max;
}
play.addEventListener('click', () => {
  if (timer) return stop();
  play.textContent = 'Pause';
  timer = setInterval(() => {
    frame.value = Number(frame.value) % current[2] + 1;
    draw();
  }, 125);
});
frame.addEventListener('input', () => { stop(); draw(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
new IntersectionObserver(entries => { if (!entries[0].isIntersecting) stop(); }).observe(proof);
proof.addEventListener('load', () => {
  document.querySelector('#proof-size').textContent = proof.naturalWidth + ' × ' + proof.naturalHeight + ' px';
});
sprites.forEach((sprite, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  const thumbnail = document.createElement('img');
  thumbnail.src = source(sprite);
  thumbnail.alt = '';
  button.append(thumbnail, document.createTextNode(sprite[1]));
  picker.append(button);
  button.setAttribute('aria-pressed', String(index === 0));
  button.addEventListener('click', () => {
    stop();
    current = sprite;
    frame.max = sprite[2] || 1;
    frame.value = 1;
    playback.hidden = !sprite[2];
    proof.alt = document.querySelector('#proof-name').textContent = sprite[1];
    draw();
    for (const other of picker.children) other.setAttribute('aria-pressed', String(other === button));
  });
});
draw();
