import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../assets/js/date-utils.js', import.meta.url), 'utf8');
const context = { window: {}, Intl };
vm.runInNewContext(source, context);
const { madridDate, dayState } = context.window.AdventDates;

// Instants propers a mitjanit que comproven que s'aplica Europa/Madrid, no el fus local del dispositiu.
assert.equal(madridDate(new Date('2026-11-30T22:30:00Z')), '2026-11-30');
assert.equal(madridDate(new Date('2026-11-30T23:30:00Z')), '2026-12-01');
assert.equal(dayState(1, new Date('2026-11-30T22:30:00Z')), 'locked');
assert.equal(dayState(1, new Date('2026-11-30T23:30:00Z')), 'available');
assert.equal(dayState(2, new Date('2026-12-02T12:00:00Z')), 'available');
assert.equal(dayState(3, new Date('2026-12-03T12:00:00Z')), 'available');
assert.equal(dayState(3, new Date('2026-12-02T12:00:00Z')), 'locked');
assert.equal(dayState(5, new Date('2026-12-05T12:00:00Z')), 'available');
assert.equal(dayState(6, new Date('2026-12-06T12:00:00Z')), 'available');
assert.equal(dayState(6, new Date('2026-12-05T12:00:00Z')), 'locked');
assert.equal(dayState(8, new Date('2026-12-08T12:00:00Z')), 'available');
assert.equal(dayState(9, new Date('2026-12-08T12:00:00Z')), 'locked');
assert.equal(dayState(10, new Date('2026-12-10T12:00:00Z')), 'available');
assert.equal(dayState(11, new Date('2026-12-10T12:00:00Z')), 'locked');
assert.equal(dayState(11, new Date('2026-12-11T12:00:00Z')), 'available');
assert.equal(dayState(12, new Date('2026-12-12T12:00:00Z')), 'available');
assert.equal(dayState(13, new Date('2026-12-13T12:00:00Z')), 'available');
assert.equal(dayState(15, new Date('2026-12-15T12:00:00Z')), 'available');
assert.equal(dayState(16, new Date('2026-12-15T12:00:00Z')), 'locked');
assert.equal(dayState(23, new Date('2026-12-23T12:00:00Z')), 'available');
assert.equal(dayState(24, new Date('2026-12-23T12:00:00Z')), 'locked');
assert.equal(dayState(24, new Date('2026-12-24T12:00:00Z')), 'available');
assert.equal(dayState(24, new Date('2026-12-25T12:00:00Z')), 'available');
console.log('Proves de dates superades.');
