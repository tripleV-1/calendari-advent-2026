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
  'https://drive.google.com/file/d/1TK9zY9B9SSWHml53HQxxMob-oEPxcz4i/view?usp=drivesdk',
  'https://drive.google.com/file/d/1_Bdoz26_p0ZdKgR72mi9kZxLZLuaDZK8/view?usp=drivesdk',
  'https://drive.google.com/file/d/1hQMVMfjX_dzEt-ccCufF-DPtsNeW3WDN/view?usp=drivesdk',
  'https://drive.google.com/file/d/1x_DRpbydqkzWosWqOrOP8002DCChh3S9/view?usp=drivesdk',
  'https://drive.google.com/file/d/1REnCwx1lRzOgpKyl4oM2WKqnbWtzhD4f/view?usp=drivesdk',
  'https://drive.google.com/file/d/14Of5iI3Fxf-Glvw0PUKvyPAei2sf5FXa/view?usp=drivesdk',
  'https://drive.google.com/file/d/1b_VFdhbjYTLrbIsdTxgKgYxdJCFYknm5/view?usp=drivesdk',
  'https://drive.google.com/file/d/1IGYiV8-m1k6GJoYh3dJGbSIZeR2t8Uov/view?usp=drivesdk',
  'https://drive.google.com/file/d/1MKtvALz7cdlqE0w88VpyyyAIfv-NfUM-/view?usp=drivesdk',
  'https://drive.google.com/file/d/1PNaWZ6xFGjc7UnXd6Up8DIC_9-0izOKi/view?usp=drivesdk',
  'https://drive.google.com/file/d/1B3RyOBzZI3zXKP3JVAZSH_ZlNnKjcVnm/view?usp=drivesdk',
  'https://drive.google.com/file/d/1MckNlB8KdIfTyIPyvqMOq3TH5DqQrna6/view?usp=drivesdk'
];
assert.deepEqual(JSON.parse(JSON.stringify(rewards.filter((reward) => [2, 3, 4, 7, 10, 14, 18].includes(reward.day)))), [
  { day: 2, type: 'physical', title: 'Liposan i gomes de cabell', displayTitle: 'Els petits detalls compten', message: 'De vegades, les coses més petites ens poden fer somriure. Avui toca buscar una mica!', hint: "Hi ha instants que no passen mai, encara que el temps continuï avançant. Busca prop d'un d'aquests records que s'han quedat quiets." },
  { day: 3, type: 'physical', title: 'Piruleta i paraigües de xocolata', displayTitle: 'Una mica de màgia nadalenca', message: 'La màgia del desembre amaga sorpreses als llocs més inesperats. Seràs capaç de trobar-la?', hint: "Hi ha un petit bosc que només ens visita uns dies a l'any. Entre les seves branques, alguna cosa dolça ha decidit passar desapercebuda." },
  { day: 4, type: 'digital', title: 'Un stalker por Navidad', displayTitle: 'Una sorpresa inesperada', message: "Avui tens una nova sorpresa esperant-te. Obre-la i descobreix què hi ha darrere!", url: urls[0] },
  { day: 7, type: 'digital', title: 'Concédeme un deseo', displayTitle: 'Demana un desig', message: "Tanca els ulls, pensa en un desig i deixa't sorprendre.", url: urls[1] },
  { day: 10, type: 'physical', title: 'Nadal a primera vista', displayTitle: 'Mira una mica més enllà', message: "Hi ha coses que només descobrim quan ens hi fixem una mica més. Segueix la pista!", hint: 'Per descobrir aquesta història, primer hauràs de trobar allò que ajuda els teus ulls a descobrir-ne moltes altres.' },
  { day: 14, type: 'physical', title: 'Night Shade', displayTitle: "El reflex d'un secret", message: "No tot és el que sembla. Avui hauràs d'observar amb atenció.", hint: "Hi ha un racó de casa on algú et mira cada vegada que t'hi acostes, però mai no et diu res. La teva sorpresa és molt a prop." },
  { day: 18, type: 'physical', title: "Set dies per dir-te t'estimo", displayTitle: 'Un secret abans de somiar', message: "Les millors sorpreses de vegades ens esperen quan el dia està a punt d'acabar.", hint: "Quan la casa es queda en silenci, hi ha un petit territori que guarda els últims pensaments del dia. No és on descansen els somnis, però sempre n'és molt a prop." }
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
assert.deepEqual(JSON.parse(JSON.stringify(rewards.filter((reward) => [15, 16, 17, 19, 20, 21, 22, 23, 24].includes(reward.day)))), [
  { day: 15, type: 'mixed', title: 'Mascareta negra de carbó, esponja de maquillatge i Una navidad a punto de nieve', displayTitle: 'Un secret entre bombolles', message: "Avui la sorpresa arriba per partida doble. Una t'espera amagada a casa i l'altra es troba darrere d'aquest enllaç. Descobreix-les!", hint: "Hi ha un lloc on l'aigua pot convertir uns minuts qualsevols en una petita escapada. Avui, però, no cal que hi comenci cap tempesta perquè hi descobreixis un secret.", url: urls[3] },
  { day: 16, type: 'mixed', title: 'Pretzel BBQ i El pudding de navidad', displayTitle: "El misteri de l'alquimista", message: "Dues sorpreses t'esperen avui. Una està amagada a casa i l'altra només necessita que obris l'enllaç.", hint: "Quan els ingredients es transformen, hi ha un escenari silenciós que en fa possible la màgia. Avui no hi trobaràs cap recepta, però potser sí alguna cosa inesperada.", url: urls[4] },
  { day: 17, type: 'digital', title: 'Atrapada en las vacaciones', displayTitle: 'Una aventura inesperada', message: "Avui tens una nova sorpresa esperant-te. Obre l'enllaç i deixa't portar cap a una nova aventura.", url: urls[5] },
  { day: 19, type: 'mixed', title: 'Disc de neteja profunda i Blanca navidad y café negro', displayTitle: 'El ritual dels petits plaers', message: "Avui tens una sorpresa doble. Una hauràs de trobar-la seguint la pista i l'altra t'espera en format digital.", hint: "Hi ha petits rituals que desperten els sentits abans que el món acabi d'arrencar. Busca prop d'on els matins troben la seva primera dosi d'energia.", url: urls[6] },
  { day: 20, type: 'digital', title: 'Animal Farm', displayTitle: 'Una història diferent', message: 'No totes les històries són com semblen. Avui tens una nova sorpresa per descobrir.', url: urls[7] },
  { day: 21, type: 'mixed', title: 'Exfoliant labial i El señor de los demonios se jubila', displayTitle: 'Darrere les aparences', message: "Avui tens dues sorpreses per descobrir. Una està amagada a casa i l'altra t'espera darrere d'aquest enllaç.", hint: "Abans d'aventurar-nos al fred, hi ha companys silenciosos que esperen el seu torn. Entre els que ens acompanyen quan sortim de casa, avui s'hi amaga alguna cosa més.", url: urls[8] },
  { day: 22, type: 'digital', title: 'Cuando caiga la nieve', displayTitle: "Quan arriba l'hivern", message: 'El desembre encara guarda algunes històries per descobrir. Aquí tens una nova sorpresa!', url: urls[9] },
  { day: 23, type: 'mixed', title: 'Bàlsam labial i Navidad, dulce navidad', displayTitle: 'A tocar de la màgia', message: "Ja queda molt poc per acabar aquest calendari. Avui tens dues sorpreses: una amagada a casa i una altra que pots obrir des d'aquí.", hint: "Quan arriba aquesta època, hi ha un petit univers que brilla més que mai. Però no tots els seus secrets viuen entre les branques; alguns prefereixen quedar-se ben a prop de les arrels.", url: urls[10] },
  { day: 24, type: 'digital', title: 'The Vegetarian', displayTitle: "L'última pàgina, el gran final", message: "Has arribat a l'última sorpresa! Durant aquests 24 dies hem compartit petits misteris, descobertes i moments especials. Espero que aquest calendari t'hagi fet somriure tant com a mi preparar-lo. Bon Nadal!", url: urls[11] }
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
