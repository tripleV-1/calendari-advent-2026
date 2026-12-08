import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const indexSource = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const stylesSource = fs.readFileSync(new URL('../assets/css/styles.css', import.meta.url), 'utf8');
assert.match(indexSource, /id="locked-day-toast" class="locked-toast" role="status" aria-live="polite" aria-atomic="true" hidden/);
assert.match(indexSource, /aria-label="Tanca la notificació"/);
assert.match(stylesSource, /\.locked-toast\{position:fixed;[^}]*top:max\(1rem,env\(safe-area-inset-top\)\)/);
assert.match(stylesSource, /@media\(prefers-reduced-motion:reduce\)/);

class ClassList {
  constructor() { this.values = new Set(); }
  add(value) { this.values.add(value); }
  remove(value) { this.values.delete(value); }
  contains(value) { return this.values.has(value); }
}

class Element {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.listeners = {};
    this.classList = new ClassList();
    this.style = { setProperty() {} };
    this.dataset = {};
    this.hidden = false;
    this.textContent = '';
  }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  click() { this.listeners.click(); }
  setAttribute() {}
  focus() { this.focused = true; }
  querySelectorAll() { return []; }
}

const elements = {};
const buttons = [];
const modal = new Element('div');
const dialog = new Element('section');
const modalBackdrop = new Element('div');
modal.querySelector = (selector) => selector === '.modal-dialog' ? dialog : modalBackdrop;
Object.assign(elements, {
  calendar: new Element('div'),
  'calendar-status': new Element('p'),
  'reward-modal': modal,
  'close-modal': new Element('button'),
  'locked-day-toast': new Element('div'),
  'locked-day-toast-message': new Element('p'),
  'close-locked-day-toast': new Element('button'),
  'modal-date': new Element('p'),
  'modal-type': new Element('p'),
  'modal-title': new Element('h2'),
  'modal-message': new Element('p'),
  'reward-extra': new Element('div')
});
modal.hidden = true;
elements['locked-day-toast'].hidden = true;

let nextTimer = 1;
const timers = new Map();
let currentDayState = 'locked';
const window = {
  ADVENT_REWARDS: [
    { day: 8, type: 'physical', title: 'Intern', displayTitle: 'Genèric', message: 'Missatge', hint: 'Pista' },
    { day: 9, type: 'physical', title: 'Intern', displayTitle: 'Genèric', message: 'Missatge', hint: 'Pista' }
  ],
  ADVENT_VISUAL_LAYOUT: [
    { day: 8, shelf: 1, kind: 'book', palette: 'sage', span: 2 },
    { day: 9, shelf: 1, kind: 'book', palette: 'sage', span: 2 }
  ],
  AdventDates: { dayState: () => currentDayState, madridDate: () => '2026-12-01' },
  setTimeout(callback) { const id = nextTimer++; timers.set(id, callback); return id; },
  clearTimeout(id) { timers.delete(id); }
};
const document = {
  body: new Element('body'),
  getElementById(id) { return elements[id]; },
  createElement(tagName) { const element = new Element(tagName); if (tagName === 'button') buttons.push(element); return element; },
  addEventListener() {}
};
const context = { window, document, localStorage: { getItem: () => null, setItem() {} }, URL, Array };
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8'), context);

const toast = elements['locked-day-toast'];
const toastMessage = elements['locked-day-toast-message'];
const closeToast = elements['close-locked-day-toast'];
const day8 = buttons.find((button) => button.dataset.day === 8);
const day9 = buttons.find((button) => button.dataset.day === 9);

day8.click();
assert.equal(toast.hidden, false);
assert.equal(toastMessage.textContent, 'Aquesta sorpresa encara no es pot descobrir. Torna el dia 8 de desembre!');
assert.equal(elements['calendar-status'].textContent, 'Avui pots descobrir les sorpreses que ja han arribat.');
const firstTimer = [...timers.keys()][0];

day9.click();
assert.equal(toastMessage.textContent, 'Aquesta sorpresa encara no es pot descobrir. Torna el dia 9 de desembre!');
assert.equal(timers.has(firstTimer), false, 'El temporitzador anterior s’ha de cancel·lar');
const activeTimer = [...timers.keys()][0];
timers.get(activeTimer)();
assert.equal(toast.classList.contains('is-leaving'), true);
const hideTimer = [...timers.keys()][0];
timers.get(hideTimer)();
assert.equal(toast.hidden, true);

day8.click();
closeToast.click();
assert.equal(toast.classList.contains('is-leaving'), true);
const manualHideTimer = [...timers.keys()][0];
timers.get(manualHideTimer)();
assert.equal(toast.hidden, true);

currentDayState = 'available';
day8.click();
assert.equal(toast.hidden, true, 'Els dies disponibles no han de mostrar notificacions');
assert.equal(modal.hidden, false, 'Els dies disponibles han de continuar obrint la recompensa');
console.log('Proves de notificacions de dies bloquejats superades.');
