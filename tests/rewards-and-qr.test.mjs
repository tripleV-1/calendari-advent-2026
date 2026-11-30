import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const rewardsSource = fs.readFileSync(new URL('../assets/js/rewards.js', import.meta.url), 'utf8');
const rewardsContext = { window: {} };
vm.runInNewContext(rewardsSource, rewardsContext);
const rewards = rewardsContext.window.ADVENT_REWARDS;

const layoutSource = fs.readFileSync(new URL('../assets/js/visual-layout.js', import.meta.url), 'utf8');
vm.runInNewContext(layoutSource, rewardsContext);
const layout = rewardsContext.window.ADVENT_VISUAL_LAYOUT;
assert.equal(layout.length, 24);
assert.deepEqual([...layout].map((item) => item.day).sort((a, b) => a - b), Array.from({ length: 24 }, (_, index) => index + 1));
assert.notDeepEqual(layout.map((item) => item.day), Array.from({ length: 24 }, (_, index) => index + 1));
assert.equal(layout.filter((item) => item.featured).length, 1);
assert.equal(layout.find((item) => item.featured).day, 24);
assert.deepEqual(new Set(layout.map((item) => item.kind)), new Set(['book', 'gift', 'door', 'ornament', 'envelope']));

assert.equal(rewards.length, 24);
assert.deepEqual(JSON.parse(JSON.stringify(rewards[0])), {
  day: 1, type: 'physical', title: 'Un asesinato por Navidad',
  message: 'El primer regal no és digital. Una història plena de misteri t’espera amagada en algun racó de casa. Seràs capaç de trobar-la?',
  hint: 'No soc una biblioteca, però hi viuen centenars d’històries. Algunes ja han estat viscudes; d’altres encara esperen el seu moment. Busca entre les que descansen dretes i trobaràs una nova aventura.'
});

const urls = [
  'https://drive.google.com/file/d/1uOD0WLHW8qdqJZv4DcarpG_IIc-O2E5z/view?usp=drivesdk',
  'https://drive.google.com/file/d/1_Bdoz26_p0ZdKgR72mi9kZxLZLuaDZK8/view?usp=drivesdk'
];
assert.deepEqual(JSON.parse(JSON.stringify(rewards.slice(1, 3).map(({ day, type, title, message, url }) => ({ day, type, title, message, url })))), [
  { day: 2, type: 'digital', title: 'Un stalker por Navidad', message: 'La segona sorpresa arriba en format digital. Prepara’t per descobrir una nova història!', url: urls[0] },
  { day: 3, type: 'digital', title: 'Concédeme un deseo', message: 'Avui els desitjos es converteixen en pàgines. Aquí tens una nova lectura per continuar aquest Advent literari.', url: urls[1] }
]);

const qrContext = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/qrcode-generator.js', import.meta.url), 'utf8'), qrContext);
qrContext.window.qrcode = qrContext.qrcode;
vm.runInNewContext(fs.readFileSync(new URL('../assets/js/qr.js', import.meta.url), 'utf8'), qrContext);
for (const url of urls) {
  const svg = qrContext.window.LocalQR.svg(url);
  assert.match(svg, /<svg /);
  assert.ok((svg.match(/<rect /g) || []).length > 100, 'El QR ha de contenir mòduls codificats');
}
console.log('Proves de recompenses i QR superades.');
