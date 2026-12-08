import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const rewardsSource = fs.readFileSync(new URL('../assets/js/rewards.js', import.meta.url), 'utf8');
const rewardsContext = { window: {} };
vm.runInNewContext(rewardsSource, rewardsContext);
const rewards = rewardsContext.window.ADVENT_REWARDS;

const indexSource = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const appSource = fs.readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
assert.match(indexSource, /<title>Calendari d'Advent Silvia<\/title>/);
assert.match(indexSource, /Durant desembre obre el teu calendari d'advent personalitzat i deixa't sorprendre!/);
assert.match(appSource, /Les sorpreses s’obriran a partir de l’1 de desembre\./);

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
assert.deepEqual([...rewards].map((reward) => reward.day).sort((a, b) => a - b), Array.from({ length: 24 }, (_, index) => index + 1));
assert.deepEqual(JSON.parse(JSON.stringify(rewards[0])), {
  day: 1, type: 'physical', title: 'Un asesinato por Navidad', displayTitle: 'Un misteri per començar',
  message: "Comencem aquest Advent amb una sorpresa amagada. Segueix la pista i descobreix què t'espera!",
  hint: "No soc una biblioteca, però hi viuen centenars d'històries. Algunes ja han estat viscudes; d'altres encara esperen el seu moment. Busca entre les que descansen dretes i trobaràs una nova aventura."
});

const urls = [
  'https://drive.google.com/file/d/1uOD0WLHW8qdqJZv4DcarpG_IIc-O2E5z/view?usp=drivesdk',
  'https://drive.google.com/file/d/1_Bdoz26_p0ZdKgR72mi9kZxLZLuaDZK8/view?usp=drivesdk',
  'https://drive.google.com/file/d/1hQMVMfjX_dzEt-ccCufF-DPtsNeW3WDN/view?usp=drivesdk'
];
assert.deepEqual(JSON.parse(JSON.stringify(rewards.filter((reward) => [2, 3, 4, 7, 10, 14, 18].includes(reward.day)))), [
  { day: 2, type: 'physical', title: 'Liposan i gomes de cabell', displayTitle: 'Els petits detalls compten', message: 'De vegades, les coses més petites ens poden fer somriure. Avui toca buscar una mica!', hint: "Hi ha instants que no passen mai, encara que el temps continuï avançant. Busca prop d'un d'aquests records que s'han quedat quiets." },
  { day: 3, type: 'physical', title: 'Piruleta i paraigües de xocolata', displayTitle: 'Una mica de màgia nadalenca', message: 'La màgia del desembre amaga sorpreses als llocs més inesperats. Seràs capaç de trobar-la?', hint: "Hi ha un petit bosc que només ens visita uns dies a l'any. Entre les seves branques, alguna cosa dolça ha decidit passar desapercebuda." },
  { day: 4, type: 'digital', title: 'Un stalker por Navidad', displayTitle: 'Una sorpresa inesperada', message: "Avui tens una nova sorpresa esperant-te. Obre-la i descobreix què hi ha darrere!", url: urls[0] },
  { day: 7, type: 'digital', title: 'Concédeme un deseo', displayTitle: 'Demana un desig', message: "Tanca els ulls, pensa en un desig i deixa't sorprendre.", url: urls[1] },
  { day: 10, type: 'physical', title: 'Nadal a primera vista', displayTitle: 'Mira una mica més enllà', message: "Hi ha coses que només descobrim quan ens hi fixem una mica més. Segueix la pista!", hint: 'Per descobrir aquesta història, primer hauràs de trobar allò que ajuda els teus ulls a descobrir-ne moltes altres.' },
  { day: 14, type: 'physical', title: 'Night Shade', displayTitle: "El reflex d'un secret", message: "No tot és el que sembla. Avui hauràs d'observar amb atenció.", hint: "Hi ha un racó de casa on algú et mira cada vegada que t'hi acostes, però mai no et diu res. La teva sorpresa és molt a prop." },
  { day: 18, type: 'physical', title: "Set dies per dir-te t'estimo", displayTitle: 'Un secret abans de somiar', message: "Les millors sorpreses de vegades ens esperen quan el dia està a punt d'acabar.", hint: "Quan el dia s'acomiada i les històries es converteixen en somnis, hi ha un petit guardià que vetlla silenciosament les últimes coses que deixes enrere." }
]);
assert.match(appSource, /function visibleTitle\(reward\) \{ return reward\.displayTitle \|\| reward\.title; \}/);
assert.deepEqual(JSON.parse(JSON.stringify(rewards.filter((reward) => [5, 6].includes(reward.day)))), [
  { day: 5, type: 'physical', title: 'Galetes princesa', displayTitle: 'Un secret ben guardat', message: 'Avui hi ha una nova sorpresa esperant-te. No sempre trobem les coses a primera vista!', hint: 'Hi ha qui governa el seu petit regne sense necessitat de corona. En aquest territori, els millors observadors saben que el món és molt més interessant quan es mira des de les altures.' },
  { day: 6, type: 'physical', title: 'Trio de gloss (maquillatge)', displayTitle: 'Entre petits rituals', message: "Una petita sorpresa per continuar fent especial aquest desembre. Hauràs de seguir la pista per descobrir-la!", hint: "Hi ha un lloc on els dies comencen i acaben gairebé sempre de la mateixa manera. No tot el que s'hi guarda està a la vista, i avui un petit secret s'amaga entre les rutines." }
]);
assert.deepEqual(JSON.parse(JSON.stringify(rewards.filter((reward) => [8, 9, 11, 12, 13].includes(reward.day)))), [
  { day: 8, type: 'physical', title: 'Coll polar i fragància de coco', displayTitle: 'Més enllà del llindar', message: "Avui la sorpresa t'espera una mica més enllà del que és habitual. Segueix la pista i deixa't portar per la curiositat.", hint: "Hi ha fronteres que travessem cada dia sense pensar-hi. Una d'elles separa el nostre petit refugi d'un lloc on els viatges comencen sobre rodes. El secret no és ben bé a cap dels dos costats de sempre." },
  { day: 9, type: 'physical', title: 'Dues boles Kinder de Nadal', displayTitle: 'Una espurna inesperada', message: "Les sorpreses més inesperades sovint s'amaguen als llocs que veiem cada dia. Avui hauràs d'observar amb atenció.", hint: 'No tot allò que il·lumina viu al cel ni penja del sostre. Hi ha un sentinella silenciós que manté els peus a terra i transforma la foscor en companyia. Potser avui guarda alguna cosa més que claror.' },
  { day: 11, type: 'physical', title: 'Tassa de gat i caramels Ricola', displayTitle: 'El racó dels petits secrets', message: "Hi ha petits tresors que comparteixen espai amb les coses més quotidianes. Avui toca trobar-ne un!", hint: "En aquesta casa hi ha uns petits reis que mai no preparen el seu propi banquet. Algú guarda les seves provisions en un racó discret. Avui, entre els tresors del seu regne, s'hi ha colat una sorpresa." },
  { day: 12, type: 'physical', title: 'Crema de mans i set de silicona per a viatge', displayTitle: 'Preparant una nova aventura', message: "Algunes sorpreses semblen esperar el moment adequat per començar una aventura. Seràs capaç de descobrir on s'amaga aquesta?", hint: 'Encara no hi ha cap destí marcat ni bitllets preparats, però hi ha un company silenciós que sempre està disposat a marxar. Avui guarda alguna cosa que no necessita passaport.' },
  { day: 13, type: 'digital', title: 'Un día en la vida de Clarita', displayTitle: 'Un dia molt especial', message: "Hi ha històries que mereixen ser descobertes sense saber-ne res abans. Avui tens una nova sorpresa esperant-te a l'altra banda d'aquest enllaç.", url: urls[2] }
]);
assert.deepEqual(JSON.parse(JSON.stringify(rewards.filter((reward) => [15, 16, 17, 19, 20, 21, 22, 23, 24].includes(reward.day)).map(({ day, title }) => ({ day, title })))), [
  { day: 15, title: 'Una veu entre la neu' }, { day: 16, title: 'El sobre color bordeus' }, { day: 17, title: 'La història que encara no coneixíem' }, { day: 19, title: 'Una pausa entre dos capítols' }, { day: 20, title: 'El racó dels secrets' }, { day: 21, title: 'El solstici dels lectors' }, { day: 22, title: 'Dues espurnes de Nadal' }, { day: 23, title: 'Vint-i-tres promeses de conte' }, { day: 24, title: 'L’últim regal de la llibreria' }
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
