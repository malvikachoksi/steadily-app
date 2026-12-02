const CIRCUMFERENCE = 188.5;

const routine = document.querySelector('[data-routine]');
const doneEl = document.querySelector('[data-done]');
const totalEl = document.querySelector('[data-total]');
const pctEl = document.querySelector('[data-pct]');
const noteEl = document.querySelector('[data-note]');
const ring = document.querySelector('[data-ring]');

function progressNote(rate) {
  if (rate === 0) return 'A fresh start. One activity at a time.';
  if (rate < 1) return "You're making progress. Keep going!";
  return 'Everything done. Lovely work!';
}

function renderProgress() {
  const tasks = routine.querySelectorAll('.task');
  const done = routine.querySelectorAll('.task.is-done').length;
  const rate = tasks.length ? done / tasks.length : 0;
  doneEl.textContent = done;
  totalEl.textContent = tasks.length;
  pctEl.textContent = `${Math.round(rate * 100)}%`;
  noteEl.textContent = progressNote(rate);
  ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - rate);
}

routine.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const task = button.parentElement;
  const done = task.classList.toggle('is-done');
  button.setAttribute('aria-pressed', String(done));
  task.querySelector('.task__status').textContent = done ? 'Completed' : 'Upcoming';
  renderProgress();
});

document.querySelectorAll('.moods').forEach((group) => {
  group.addEventListener('click', (event) => {
    const picked = event.target.closest('button');
    if (!picked) return;
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b === picked)));
  });
});

const today = new Date();
document.querySelector('[data-today]').textContent = today.toLocaleDateString('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});
document.querySelector('[data-year]').textContent = today.getFullYear();

const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

renderProgress();
