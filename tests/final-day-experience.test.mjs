import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class ClassList { add() {} remove() {} }
class Element {
  constructor(tagName) { this.tagName = tagName; this.children = []; this.listeners = {}; this.classList = new ClassList(); this.style = { setProperty() {} }; this.dataset = {}; this.hidden = false; this.className = ''; this._textContent = ''; }
  get textContent() { return this._textContent; }
  set textContent(value) { this._textContent = value; this.children = []; }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  click() { this.listeners.click(); }
  setAttribute() {}
  focus() { this.focused = true; }
  querySelectorAll() { return []; }
}

function descendants(element) { return element.children.flatMap((child) => [child, ...descendants(child)]); }

const reward = { day: 24, type: 'digital', title: 'The Vegetarian', displayTitle: "L'última pàgina, el gran final", message: 'Missatge final', url: 'https://example.com/final' };
const elements = {};
const buttons = [];
const timers = new Map();
let nextTimer = 1;
const modal = new Element('div');
const dialog = new Element('section');
const modalBackdrop = new Element('div');
modal.querySelector = (selector) => selector === '.modal-dialog' ? dialog : modalBackdrop;
Object.assign(elements, {
  calendar: new Element('div'), 'calendar-status': new Element('p'), 'reward-modal': modal, 'close-modal': new Element('button'),
  'locked-day-toast': new Element('div'), 'locked-day-toast-message': new Element('p'), 'close-locked-day-toast': new Element('button'),
  'modal-date': new Element('p'), 'modal-type': new Element('p'), 'modal-title': new Element('h2'), 'modal-message': new Element('p'), 'reward-extra': new Element('div')
});
modal.hidden = true;
elements['locked-day-toast'].hidden = true;
const window = {
  ADVENT_REWARDS: [reward], ADVENT_VISUAL_LAYOUT: [{ day: 24, shelf: 1, kind: 'book', palette: 'special', span: 4, featured: true }],
  AdventDates: { dayState: () => 'available', madridDate: () => '2026-12-24' }, LocalQR: { svg: (url) => '<svg data-url="' + url + '"></svg>' },
  setTimeout(callback, delay) { const id = nextTimer++; timers.set(id, { callback, delay }); return id; }, clearTimeout(id) { timers.delete(id); }
};
const document = { body: new Element('body'), getElementById: (id) => elements[id], createElement(tagName) { const element = new Element(tagName); if (tagName === 'button') buttons.push(element); return element; }, addEventListener() {} };
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/christmas-letter.js', import.meta.url), 'utf8'), { window });
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8'), { window, document, localStorage: { getItem: () => null, setItem() {} }, URL, Array });

buttons[0].click();
assert.equal(modal.hidden, false);
assert.equal(elements['reward-extra'].children[0].className, 'final-day-opening');
const openingTimer = [...timers.values()].find((timer) => timer.delay === 2300);
openingTimer.callback();

const letter = elements['reward-extra'].children.find((element) => element.className === 'christmas-letter');
assert.ok(letter);
assert.equal(letter.children[0].children[0].textContent, '24 dies, 24 sorpreses i una sola raó: tu. ❤️');
assert.deepEqual(letter.children.slice(1).map((element) => element.textContent || element.children[0].textContent), [
  "Tot va començar amb un misteri amagat entre llibres. Després van arribar pistes entre fotografies, petites sorpreses a l'arbre de Nadal, secrets pels racons de casa i noves històries per llegir.",
  'Fins i tot els nostres petits companys de quatre potes han tingut algun paper en aquesta aventura!',
  "Cada dia he intentat preparar-te una cosa diferent. A vegades un petit detall, a vegades una història a descobrir, i d'altres una pista una mica més complicada del compte.",
  "Però, en realitat, tot això només era una manera més de recordar-te com m'agrada veure't somriure i com n'és d'especial compartir la vida amb tu.",
  "Diuen que les millors històries són les que no vols que s'acabin. I si hi ha una història que m'agradaria continuar escrivint cada dia, és la nostra.",
  "Avui arribem a l'última pàgina d'aquest calendari, però encara ens queden moltíssims capítols per viure junts.",
  "T'estimo molt. Bon Nadal amor! ❤️"
]);
assert.equal(descendants(elements['reward-extra']).some((element) => element.className === 'qr'), false);

const revealButton = buttons.find((button) => button.textContent === "Descobreix l'última sorpresa");
revealButton.click();
assert.equal(elements['modal-title'].textContent, "L'última pàgina, el gran final");
const link = descendants(elements['reward-extra']).find((element) => element.className === 'gift-link');
const qr = descendants(elements['reward-extra']).find((element) => element.className === 'qr');
assert.equal(link.href, reward.url);
assert.equal(link.target, '_blank');
assert.equal(link.rel, 'noopener noreferrer');
assert.match(qr.innerHTML, new RegExp(reward.url));

const backButton = buttons.find((button) => button.textContent === 'Torna a llegir la carta');
backButton.click();
assert.ok(elements['reward-extra'].children.some((element) => element.className === 'christmas-letter'));
elements['close-modal'].click();
buttons[0].click();
assert.equal(elements['reward-extra'].children[0].className, 'final-day-opening');
console.log('Proves de l’experiència especial del dia 24 superades.');
