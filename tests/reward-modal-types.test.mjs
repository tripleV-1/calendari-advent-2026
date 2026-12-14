import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class ClassList {
  constructor() { this.values = new Set(); }
  add(value) { this.values.add(value); }
  remove(value) { this.values.delete(value); }
}

class Element {
  constructor(tagName) { this.tagName = tagName; this.children = []; this.listeners = {}; this.classList = new ClassList(); this.style = { setProperty() {} }; this.dataset = {}; this.hidden = false; this.textContent = ''; this.className = ''; }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  click() { this.listeners.click(); }
  setAttribute() {}
  focus() {}
  querySelectorAll() { return []; }
}

function descendants(element) { return element.children.flatMap((child) => [child, ...descendants(child)]); }

function openReward(reward) {
  const elements = {};
  const buttons = [];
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
    ADVENT_REWARDS: [reward], ADVENT_VISUAL_LAYOUT: [{ day: reward.day, shelf: 1, kind: 'book', palette: 'sage', span: 2 }],
    AdventDates: { dayState: () => 'available', madridDate: () => '2026-12-24' }, LocalQR: { svg: (url) => '<svg data-url="' + url + '"></svg>' },
    setTimeout: () => 1, clearTimeout() {}
  };
  const document = { body: new Element('body'), getElementById: (id) => elements[id], createElement(tagName) { const element = new Element(tagName); if (tagName === 'button') buttons.push(element); return element; }, addEventListener() {} };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8'), { window, document, localStorage: { getItem: () => null, setItem() {} }, URL, Array });
  buttons[0].click();
  return elements;
}

const physical = openReward({ day: 1, type: 'physical', title: 'Títol intern', displayTitle: 'Títol visible', message: 'Missatge', hint: 'Pista física' });
assert.equal(physical['modal-type'].textContent, 'Regal físic');
assert.equal(physical['modal-title'].textContent, 'Títol visible');
assert.equal(physical['reward-extra'].children.length, 1);
assert.equal(physical['reward-extra'].children[0].className, 'hint');

const digitalUrl = 'https://example.com/digital';
const digital = openReward({ day: 2, type: 'digital', title: 'Títol intern', displayTitle: 'Títol visible', message: 'Missatge', url: digitalUrl });
assert.equal(digital['modal-type'].textContent, 'Regal digital');
assert.equal(digital['reward-extra'].children[0].className, 'digital-gift');
const digitalLink = descendants(digital['reward-extra']).find((element) => element.className === 'gift-link');
const digitalQr = descendants(digital['reward-extra']).find((element) => element.className === 'qr');
assert.equal(digitalLink.href, digitalUrl);
assert.equal(digitalLink.target, '_blank');
assert.equal(digitalLink.rel, 'noopener noreferrer');
assert.equal(digitalLink.textContent, 'Obre la sorpresa');
assert.match(digitalQr.innerHTML, new RegExp(digitalUrl));

const mixedUrl = 'https://example.com/mixed';
const mixed = openReward({ day: 3, type: 'mixed', title: 'Títol intern', displayTitle: 'Títol visible', message: 'Missatge', hint: 'Pista mixta', url: mixedUrl });
assert.equal(mixed['modal-type'].textContent, 'Regal físic i digital');
assert.equal(mixed['modal-title'].textContent, 'Títol visible');
assert.equal(mixed['reward-extra'].children.length, 2);
assert.deepEqual(mixed['reward-extra'].children.map((element) => element.className), ['reward-part', 'reward-part']);
assert.equal(descendants(mixed['reward-extra']).find((element) => element.className === 'hint').textContent, 'Pista: Pista mixta');
const mixedLink = descendants(mixed['reward-extra']).find((element) => element.className === 'gift-link');
const mixedQr = descendants(mixed['reward-extra']).find((element) => element.className === 'qr');
assert.equal(mixedLink.href, mixedUrl);
assert.equal(mixedLink.textContent, 'Obre la sorpresa');
assert.match(mixedQr.innerHTML, new RegExp(mixedUrl));
console.log('Proves dels tipus de recompensa del modal superades.');
