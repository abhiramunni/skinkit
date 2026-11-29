/* SkinKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 29 Nov 2026, SK.NOW='2026-11-29'):
   - Quiz scoring: oily path [0,2,0,2,1,2] -> oily 11, normal 1 -> 'oily'.
     combo path [1,3,1,1,2,4] -> combo 11, sens 1 -> 'combo'.
     dry path [3,0,2,3,0,0] -> dry 10, normal 3 -> 'dry'.
     sens path [2,0,3,0,3,3] -> sens 8, dry 3, normal 1 -> 'sens'.
     normal path [2,1,2,2,4,1] -> normal 10, dry 2, oily 1 -> 'normal'.
   - Expiry (opened + PAO months, days left from 29 Nov 2026):
     cetaphil 310, minc 154, dermaco 105, neutrogena 264, cerave 351,
     nivea 184, plum 6 (soon), dotkey -19 (expired). Statuses: 1 soon, 1 expired.
   - Routine: AM 5 + PM 3 = 8 steps, 0 done at boot. Mark-all -> 8/8,
     ring offset 0, streak 4 (26+27+28 Nov seeded + today).
   - Streak at boot: 3 (26,27,28 Nov). Diary streak 7 (23-29 Nov).
   - Diary summary: rough 2, roughLate 2, spots 8, days 7.
     Pattern line: "2 rough days this week — all after late nights".
   - Ingredients: 18 chips; search "retinol" -> 1 chip.
   - Amounts: 6 cards. Guides: 6 cards. Shelf: 8 cards, use-first = Plum.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

let pass = 0, fail = 0;
let document, window;
function ok(cond, label) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + label); }
}
function eq(a, b, label) { ok(a === b, label + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
function txt(id) { const el = document.getElementById(id); return el ? el.textContent.trim() : null; }
function click(el) { if (el) el.click(); }

(async () => {
const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/skinkit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
window = dom.window;
document = window.document;
const SK = window.SkinKit;
SK.NOW = '2026-11-29';
SK.renderAll();
const byId = id => SK.PRODUCTS.find(p => p.id === id) || SK.getState().products.find(p => p.id === id);

/* --- structure --- */
ok(!/@@NEXT@@/.test(html), 'no @@NEXT@@ markers');
ok(!/\{\{HERO_IMG\}\}|\{\{FLATLAY_IMG\}\}/.test(html), 'no image placeholders');
eq((html.match(/data:image\/webp;base64/g) || []).length, 2, '2 embedded images');
ok(html.trimEnd().endsWith('</html>'), 'ends with </html>');
eq((html.match(/<style>/g) || []).length, 1, 'one <style>');
eq((html.match(/<script>/g) || []).length, 1, 'one <script>');
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(html), 'no pictographic emoji in source');
ok(!/[✓✕✔⚠♪★☆]/.test(html), 'no dingbat glyphs in source');
ok(html.indexOf('replace(/[&<>"]/g') !== -1, 'esc regex present');
ok(html.indexOf('replace(/[&<>"/]/g') === -1, 'no corrupted esc regex');
ok(!!SK, 'window.SkinKit exposed');
ok(document.body.textContent.indexOf('undefined') === -1, 'no "undefined" in rendered text');
ok(!/lorem ipsum/i.test(document.body.textContent), 'no lorem ipsum');
ok(document.title.indexOf('SkinKit') !== -1, 'title has SkinKit');

/* --- quiz scoring (pure) --- */
let r = SK.quizScore([0,2,0,2,1,2]);
eq(r.type, 'oily', 'quiz oily path type');
eq(r.scores.oily, 11, 'quiz oily path oily=11');
eq(r.scores.normal, 1, 'quiz oily path normal=1');
r = SK.quizScore([1,3,1,1,2,4]);
eq(r.type, 'combo', 'quiz combo path type');
eq(r.scores.combo, 11, 'quiz combo path combo=11');
eq(r.scores.sens, 1, 'quiz combo path sens=1');
r = SK.quizScore([3,0,2,3,0,0]);
eq(r.type, 'dry', 'quiz dry path type');
eq(r.scores.dry, 10, 'quiz dry path dry=10');
r = SK.quizScore([2,0,3,0,3,3]);
eq(r.type, 'sens', 'quiz sens path type');
eq(r.scores.sens, 8, 'quiz sens path sens=8');
r = SK.quizScore([2,1,2,2,4,1]);
eq(r.type, 'normal', 'quiz normal path type');
eq(r.scores.normal, 10, 'quiz normal path normal=10');

/* --- expiry maths (pure) --- */
const expDays = {p1:310,p2:154,p3:105,p4:264,p5:351,p6:184,p7:6,p8:-19};
Object.keys(expDays).forEach(id => {
  const p = byId(id);
  eq(SK.expiryOf(p, '2026-11-29').days, expDays[id], 'expiry days ' + id);
});
eq(SK.expiryStatus(byId('p8'), '2026-11-29'), 'expired', 'dotkey expired');
eq(SK.expiryStatus(byId('p7'), '2026-11-29'), 'soon', 'plum soon');
eq(SK.expiryStatus(byId('p1'), '2026-11-29'), 'fine', 'cetaphil fine');
eq(SK.expiryOf(byId('p7'), '2026-11-29').expiry, '2026-12-05', 'plum expiry date');
eq(SK.expiryOf(byId('p8'), '2026-11-29').expiry, '2026-11-10', 'dotkey expiry date');

/* --- routine at boot --- */
eq(SK.routineTotal(), 8, 'routine total 8');
eq(SK.routineDone(), 0, 'routine done 0 at boot');
eq(txt('amCount'), '0 / 5', 'AM count 0/5');
eq(txt('pmCount'), '0 / 3', 'PM count 0/3');
eq(SK.streakDays(), 3, 'streak 3 at boot');
eq(document.getElementById('routineRing').getAttribute('stroke-dashoffset'), '301.6', 'ring offset 301.6 at boot');
eq(txt('statDone'), '0 / 8', 'stat done 0/8');

/* --- diary at boot --- */
eq(SK.diaryStreak(), 7, 'diary streak 7');
const ds = SK.diarySummary();
eq(ds.rough, 2, 'diary rough 2');
eq(ds.roughLate, 2, 'diary roughLate 2');
eq(ds.spots, 8, 'diary spots 8');
eq(ds.days, 7, 'diary days 7');
ok(txt('diaryPattern').indexOf('2 rough days this week — all after late nights') !== -1, 'pattern line correct');
eq(document.querySelectorAll('#diaryStrip .daybox').length, 7, '7 diary day boxes');
ok(document.querySelector('#diaryStrip .daybox.today') !== null, 'today box marked');

/* --- shelf at boot --- */
eq(document.querySelectorAll('#shelfRail .shelf-card').length, 8, '8 shelf cards');
eq(txt('shelfSummary'), '1 expiring soon · 1 expired', 'shelf summary');
ok(document.body.textContent.indexOf('Use first') !== -1, 'use-first badge present');
ok(txt('profileSoon').indexOf('1 expired') !== -1, 'profile soon shows expired');
ok(txt('profileSoon').indexOf('Plum Green Tea Toner') !== -1, 'use-first is Plum');

/* --- decoder at boot --- */
eq(document.querySelectorAll('#ingChips .chip').length, 18, '18 ingredient chips');
ok(txt('ingCard').indexOf('Niacinamide') !== -1, 'decoder defaults to niacinamide');
ok(txt('ingCard').indexOf('Evens out skin tone') !== -1, 'niacinamide text');
document.getElementById('ingSearch').value = 'retinol';
document.getElementById('ingSearch').dispatchEvent(new window.Event('input', {bubbles:true}));
eq(document.querySelectorAll('#ingChips .chip').length, 1, 'search retinol -> 1 chip');
click(document.querySelector('#ingChips .chip'));
ok(txt('ingCard').indexOf('Speeds up skin renewal') !== -1, 'retinol card text');
ok(txt('ingCard').indexOf('Do not use the same night as vitamin C') !== -1, 'retinol avoid text');
document.getElementById('ingSearch').value = '';
document.getElementById('ingSearch').dispatchEvent(new window.Event('input', {bubbles:true}));
eq(document.querySelectorAll('#ingChips .chip').length, 18, 'search cleared -> 18 chips');

/* --- amounts + guides --- */
eq(document.querySelectorAll('#amountGrid .amount').length, 6, '6 amount cards');
ok(txt('amountGrid').indexOf('Two finger-lengths') !== -1, 'sunscreen amount');
ok(txt('amountGrid').indexOf('A pea-size amount') !== -1, 'retinol amount');
eq(document.querySelectorAll('#guideGrid .guide').length, 6, '6 guide cards');
ok(txt('guideGrid').indexOf('dermatologist') !== -1, 'derm guide present');
ok(txt('guideGrid').indexOf('Purging') !== -1, 'purging guide present');

/* --- quiz UI flow: oily path --- */
const oilyPath = [0,2,0,2,1,2];
for (let qi = 0; qi < 6; qi++) {
  const opts = document.querySelectorAll('#quizBody .opt');
  eq(opts.length, qi < 4 ? 4 : 5, 'quiz Q' + (qi+1) + ' option count');
  click(opts[oilyPath[qi]]);
  click(document.getElementById('quizNext'));
}
ok(txt('quizResult').indexOf('Oily skin') !== -1, 'quiz result shows Oily skin');
ok(txt('quizResult').indexOf('Salicylic acid') !== -1, 'oily starter routine shown');
eq(txt('profileType'), 'Oily skin', 'profile type updated');
click(document.getElementById('useRoutineBtn'));
eq(SK.getState().routine.am.length, 4, 'oily routine AM has 4 steps');
eq(SK.getState().routine.pm.length, 3, 'oily routine PM has 3 steps');
eq(SK.routineTotal(), 7, 'routine total 7 after applying oily routine');
eq(txt('amCount'), '0 / 4', 'AM count 0/4 after routine swap');

/* --- routine: mark all done --- */
click(document.getElementById('markAllBtn'));
eq(SK.routineDone(), 7, 'mark-all -> 7 done');
eq(SK.streakDays(), 4, 'streak 4 after mark-all');
eq(txt('routinePct'), '100%', 'routine 100%');
eq(document.getElementById('routineRing').getAttribute('stroke-dashoffset'), '0.0', 'ring offset 0.0 when done');
ok(txt('routineMsg').indexOf('All done') !== -1, 'all-done message');
click(document.getElementById('resetDayBtn'));
eq(SK.routineDone(), 0, 'reset day -> 0 done');
eq(SK.streakDays(), 3, 'streak back to 3 after reset');

/* --- routine: add + remove a step --- */
document.getElementById('amNew').value = 'Test step';
click(document.querySelector('[data-add="am"]'));
eq(SK.getState().routine.am.length, 5, 'added AM step');
const delBtns = document.querySelectorAll('#amSteps .x');
click(delBtns[delBtns.length - 1]);
eq(SK.getState().routine.am.length, 4, 'removed AM step');

/* --- shelf: add + delete a product --- */
document.getElementById('npName').value = 'Test Cream';
document.getElementById('npPrice').value = '250';
document.getElementById('npSize').value = '50 ml';
document.getElementById('npOpened').value = '2026-11-01';
click(document.getElementById('addProductBtn'));
eq(SK.getState().products.length, 9, 'added product -> 9');
const added = SK.getState().products.find(p => p.name === 'Test Cream');
eq(SK.expiryOf(added, '2026-11-29').days, 153, 'added product expiry 153d (6mo PAO from 1 Nov)');
const delP = document.querySelector('[data-delp="' + added.id + '"]');
click(delP);
eq(SK.getState().products.length, 8, 'deleted product -> 8');

/* --- shelf: mark finished toggles --- */
click(document.querySelector('[data-finish="p8"]'));
eq(SK.getState().products.find(p => p.id === 'p8').finished, true, 'dotkey marked finished');
eq(txt('shelfSummary'), '1 expiring soon · 0 expired', 'summary after finishing expired item');
click(document.querySelector('[data-finish="p8"]'));
eq(SK.getState().products.find(p => p.id === 'p8').finished, false, 'dotkey reopened');

/* --- diary: save a check-in --- */
document.getElementById('diaryBreakouts').value = '1';
document.getElementById('diaryNote').value = 'Late night test note';
click(document.querySelector('#feelBtns [data-feel="rough"]'));
click(document.getElementById('saveDiaryBtn'));
const todayEntry = SK.getState().diary.find(e => e.date === '2026-11-29');
eq(todayEntry.feel, 'rough', 'diary feel saved rough');
eq(todayEntry.breakouts, 1, 'diary breakouts saved 1');
ok(SK.diarySummary().rough >= 2, 'diary summary updates');

/* --- intro + coach --- */
ok(document.getElementById('intro') !== null, 'intro exists');
ok(document.getElementById('introSkip') !== null, 'intro skip exists');
click(document.getElementById('introSkip'));
ok(document.getElementById('intro').classList.contains('hide'), 'intro hides on skip');
ok(!document.getElementById('coach').classList.contains('show'), 'coach hidden at boot');
click(document.getElementById('coachBtn'));
ok(document.getElementById('coach').classList.contains('show'), 'coach shows on replay');
eq(txt('coachStep'), 'Step 1 of 3', 'coach step 1');
click(document.getElementById('coachNext'));
eq(txt('coachStep'), 'Step 2 of 3', 'coach step 2');
click(document.getElementById('coachNext'));
eq(txt('coachStep'), 'Step 3 of 3', 'coach step 3');
click(document.getElementById('coachNext'));
ok(!document.getElementById('coach').classList.contains('show'), 'coach closes on Done');

/* --- settings: remove samples, then erase-all restores defaults --- */
click(document.getElementById('removeSamplesBtn'));
eq(SK.getState().products.length, 0, 'remove samples -> 0 products');
eq(SK.getState().diary.length, 0, 'remove samples -> 0 diary entries');
eq(SK.getState().quiz.done, false, 'remove samples -> quiz reset');
click(document.getElementById('eraseBtn'));
eq(document.getElementById('eraseBtn').textContent, 'Tap again to erase everything', 'erase arms on first tap');
click(document.getElementById('eraseBtn'));
eq(SK.getState().products.length, 8, 'erase-all restores 8 seeded products');
eq(SK.getState().diary.length, 7, 'erase-all restores 7 diary entries');
eq(SK.routineTotal(), 8, 'erase-all restores 8 routine steps');

/* --- zero uncaught errors --- */
eq(errors.length, 0, 'zero uncaught JS errors' + (errors.length ? ' — ' + errors.slice(0,3).join(' | ') : ''));

console.log('PASS ' + pass + ' FAIL ' + fail);
process.exit(fail ? 1 : 0);
})();
