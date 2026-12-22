import { STOPS } from '../data/stops.js';

const CHANNEL = 'stray-dog-3d';

// Keeps two windows on the same stop: the projected one and the presenter view.
export function createSync(onGoto) {
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel(CHANNEL) : null;
  if (channel) {
    channel.addEventListener('message', (event) => {
      const data = event.data || {};
      if (data.type === 'goto' && Number.isInteger(data.index)) onGoto(data.index);
      if (data.type === 'hello' && data.reply) onGoto(null);
    });
  }
  return {
    send(index) {
      if (channel) channel.postMessage({ type: 'goto', index });
    },
    hello() {
      if (channel) channel.postMessage({ type: 'hello', reply: true });
    },
  };
}

const two = (n) => String(n).padStart(2, '0');

// The presenter view: notes, the next stop and a clock. It opens in a second window with the P key.
export function createPresenter(root, start) {
  document.body.classList.add('is-presenter');
  document.title = 'Presenter view: The Stray Dog';
  root.hidden = false;

  let index = start;
  let startedAt = null;
  let elapsedBefore = 0;

  root.innerHTML = `
    <div class="pv-main">
      <p class="pv-section"></p>
      <h1></h1>
      <p class="pv-notes"></p>
    </div>
    <div class="pv-side">
      <p class="pv-clock" aria-live="off">00:00</p>
      <div class="pv-buttons">
        <button type="button" data-act="clock">Start the clock</button>
        <button type="button" data-act="reset">Reset</button>
      </div>
      <p class="pv-label">Slide</p>
      <p class="pv-count"></p>
      <p class="pv-label">Next</p>
      <p class="pv-next"></p>
      <div class="pv-buttons">
        <button type="button" data-act="prev">Previous</button>
        <button type="button" data-act="next">Next</button>
      </div>
      <p class="pv-label">How it works</p>
      <p class="fine">Keep this window on your own screen and the main window on the projector. Moving in either one moves both.</p>
    </div>`;

  const el = (selector) => root.querySelector(selector);

  function render() {
    const stop = STOPS[index];
    el('.pv-section').textContent = stop.section;
    el('h1').textContent = stop.title;
    el('.pv-notes').textContent = stop.notes;
    el('.pv-count').textContent = `${index + 1} of ${STOPS.length}`;
    el('.pv-next').textContent = index < STOPS.length - 1 ? STOPS[index + 1].title : 'This is the last slide.';
  }

  function tick() {
    const ms = elapsedBefore + (startedAt ? Date.now() - startedAt : 0);
    const s = Math.floor(ms / 1000);
    el('.pv-clock').textContent = `${two(Math.floor(s / 60))}:${two(s % 60)}`;
  }
  setInterval(tick, 250);

  const sync = createSync((i) => {
    if (i === null) return;
    index = Math.max(0, Math.min(STOPS.length - 1, i));
    render();
  });

  function go(i) {
    const next = Math.max(0, Math.min(STOPS.length - 1, i));
    if (next === index) return;
    index = next;
    render();
    sync.send(index);
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const act = button.dataset.act;
    if (act === 'prev') go(index - 1);
    if (act === 'next') go(index + 1);
    if (act === 'clock') {
      if (startedAt) {
        elapsedBefore += Date.now() - startedAt;
        startedAt = null;
        button.textContent = 'Start the clock';
      } else {
        startedAt = Date.now();
        button.textContent = 'Pause the clock';
      }
    }
    if (act === 'reset') {
      elapsedBefore = 0;
      startedAt = startedAt ? Date.now() : null;
      tick();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(event.key)) {
      if (event.target.closest && event.target.closest('button') && (event.key === ' ' || event.key === 'Enter')) return;
      event.preventDefault();
      go(index + 1);
    }
    if (['ArrowLeft', 'PageUp', 'Backspace'].includes(event.key)) {
      event.preventDefault();
      go(index - 1);
    }
    if (event.key === 'Home') go(0);
    if (event.key === 'End') go(STOPS.length - 1);
  });

  render();
  sync.hello();
}
