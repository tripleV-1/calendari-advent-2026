(function () {
  'use strict';
  var rewards = window.ADVENT_REWARDS || [];
  var visualLayout = window.ADVENT_VISUAL_LAYOUT || [];
  var christmasLetter = window.ADVENT_CHRISTMAS_LETTER;
  var storageKey = 'calendari-advent-2026-visited';
  var calendar = document.getElementById('calendar');
  var modal = document.getElementById('reward-modal');
  var dialog = modal.querySelector('.modal-dialog');
  var closeButton = document.getElementById('close-modal');
  var lockedToast = document.getElementById('locked-day-toast');
  var lockedToastMessage = document.getElementById('locked-day-toast-message');
  var closeLockedToastButton = document.getElementById('close-locked-day-toast');
  var lockedToastTimer = null;
  var lockedToastHideTimer = null;
  var finalDayOpeningTimer = null;
  var opener = null;

  function isSafeUrl(value) { try { var url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:'; } catch (_) { return false; } }
  function visitedDays() { try { return JSON.parse(localStorage.getItem(storageKey) || '[]').filter(Number.isInteger); } catch (_) { return []; } }
  function remember(day) { try { var days = visitedDays(); if (!days.includes(day)) localStorage.setItem(storageKey, JSON.stringify(days.concat(day))); } catch (_) { /* El calendari continua funcionant sense emmagatzematge. */ } }
  function formattedDate(day) { return day + ' de desembre de 2026'; }
  function visibleTitle(reward) { return reward.displayTitle || reward.title; }
  function labelFor(reward, state, visited) { var status = state === 'locked' ? 'bloquejat' : visited ? 'disponible i visitat' : 'disponible i no visitat'; return 'Dia ' + reward.day + ', ' + status + (state === 'locked' ? '.' : '. ' + visibleTitle(reward)); }
  function clearLockedToastTimers() { if (lockedToastTimer) window.clearTimeout(lockedToastTimer); if (lockedToastHideTimer) window.clearTimeout(lockedToastHideTimer); lockedToastTimer = null; lockedToastHideTimer = null; }
  function hideLockedToast() { clearLockedToastTimers(); if (lockedToast.hidden) return; lockedToast.classList.add('is-leaving'); lockedToastHideTimer = window.setTimeout(function () { lockedToast.hidden = true; lockedToast.classList.remove('is-leaving'); lockedToastHideTimer = null; }, 180); }
  function showLockedToast(day) { clearLockedToastTimers(); lockedToast.classList.remove('is-leaving'); lockedToastMessage.textContent = 'Aquesta sorpresa encara no es pot descobrir. Torna el dia ' + day + ' de desembre!'; lockedToast.hidden = false; lockedToastTimer = window.setTimeout(hideLockedToast, 5000); }
  function appendPhysicalGift(container, reward) { var hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = 'Pista: ' + reward.hint; container.appendChild(hint); }
  function appendDigitalGift(container, reward) { if (!isSafeUrl(reward.url)) { var pending = document.createElement('p'); pending.className = 'pending'; pending.textContent = 'Aquesta sorpresa s’està preparant'; container.appendChild(pending); return; } var wrap = document.createElement('div'); wrap.className = 'digital-gift'; var link = document.createElement('a'); link.className = 'gift-link'; link.href = reward.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Obre la sorpresa'; try { var qr = document.createElement('div'); qr.className = 'qr'; qr.innerHTML = window.LocalQR.svg(reward.url); wrap.appendChild(qr); } catch (_) { var qrError = document.createElement('p'); qrError.className = 'pending'; qrError.textContent = 'No s’ha pogut generar el codi QR. Pots obrir la sorpresa amb l’enllaç.'; wrap.appendChild(qrError); } wrap.appendChild(link); container.appendChild(wrap); }
  function appendMixedGift(container, reward) { var physical = document.createElement('section'); physical.className = 'reward-part'; var physicalTitle = document.createElement('h3'); physicalTitle.textContent = 'Primera sorpresa'; var physicalIntro = document.createElement('p'); physicalIntro.textContent = 'Segueix la pista per descobrir una de les sorpreses d’avui.'; physical.append(physicalTitle, physicalIntro); appendPhysicalGift(physical, reward); var digital = document.createElement('section'); digital.className = 'reward-part'; var digitalTitle = document.createElement('h3'); digitalTitle.textContent = 'Segona sorpresa'; var digitalIntro = document.createElement('p'); digitalIntro.textContent = 'Escaneja el codi o obre l’enllaç per descobrir l’altra sorpresa.'; digital.append(digitalTitle, digitalIntro); appendDigitalGift(digital, reward); container.append(physical, digital); }
  function clearFinalDayOpening() { if (finalDayOpeningTimer) window.clearTimeout(finalDayOpeningTimer); finalDayOpeningTimer = null; }
  function setModalHeaderVisible(visible) { ['modal-date', 'modal-type', 'modal-title', 'modal-message'].forEach(function (id) { document.getElementById(id).hidden = !visible; }); dialog.setAttribute('aria-labelledby', visible ? 'modal-title' : 'christmas-letter-title'); dialog.setAttribute('aria-describedby', visible ? 'modal-date modal-message' : ''); }
  function showChristmasLetter(reward) { if (modal.hidden || !christmasLetter) return; clearFinalDayOpening(); setModalHeaderVisible(false); var extra = document.getElementById('reward-extra'); extra.textContent = ''; var letter = document.createElement('article'); letter.className = 'christmas-letter'; var title = document.createElement('h2'); title.id = 'christmas-letter-title'; title.tabIndex = -1; var titleStrong = document.createElement('strong'); titleStrong.textContent = christmasLetter.title; title.appendChild(titleStrong); letter.appendChild(title); christmasLetter.paragraphs.forEach(function (text) { var paragraph = document.createElement('p'); paragraph.textContent = text; letter.appendChild(paragraph); }); var closing = document.createElement('p'); var closingStrong = document.createElement('strong'); closingStrong.textContent = christmasLetter.closing; closing.appendChild(closingStrong); letter.appendChild(closing); var reveal = document.createElement('button'); reveal.type = 'button'; reveal.className = 'gift-link final-reveal-button'; reveal.textContent = "Descobreix l'última sorpresa"; reveal.addEventListener('click', function () { showFinalReveal(reward); }); extra.append(letter, reveal); title.focus(); }
  function showFinalReveal(reward) { clearFinalDayOpening(); setModalHeaderVisible(true); document.getElementById('modal-date').textContent = 'Dia ' + formattedDate(reward.day); document.getElementById('modal-type').textContent = 'Regal digital'; document.getElementById('modal-title').textContent = visibleTitle(reward); document.getElementById('modal-message').textContent = reward.message; var extra = document.getElementById('reward-extra'); extra.textContent = ''; var reveal = document.createElement('div'); reveal.className = 'final-reveal'; appendDigitalGift(reveal, reward); var back = document.createElement('button'); back.type = 'button'; back.className = 'letter-back-button'; back.textContent = 'Torna a llegir la carta'; back.addEventListener('click', function () { showChristmasLetter(reward); }); extra.append(reveal, back); document.getElementById('modal-title').focus(); }
  function openFinalDay(reward, button) { clearFinalDayOpening(); opener = button; setModalHeaderVisible(false); var extra = document.getElementById('reward-extra'); extra.textContent = ''; var opening = document.createElement('div'); opening.className = 'final-day-opening'; opening.setAttribute('role', 'status'); opening.setAttribute('aria-label', 'Obrint la sorpresa final'); var book = document.createElement('span'); book.className = 'final-day-book'; book.setAttribute('aria-hidden', 'true'); book.textContent = '24'; opening.appendChild(book); for (var index = 0; index < 5; index += 1) { var sparkle = document.createElement('span'); sparkle.className = 'final-day-sparkle final-day-sparkle--' + index; sparkle.setAttribute('aria-hidden', 'true'); sparkle.textContent = '✦'; opening.appendChild(sparkle); } extra.appendChild(opening); modal.hidden = false; document.body.classList.add('modal-open'); dialog.focus(); finalDayOpeningTimer = window.setTimeout(function () { showChristmasLetter(reward); }, 2300); }
  function render() {
    var days = visitedDays(); calendar.textContent = '';
    var rewardByDay = rewards.reduce(function (result, reward) { result[reward.day] = reward; return result; }, {});
    var layout = visualLayout.length === rewards.length ? visualLayout : rewards.map(function (reward) { return { day: reward.day, shelf: Math.ceil(reward.day / 6), kind: 'book', palette: 'sage', span: 2 }; });
    [1, 2, 3, 4].forEach(function (shelfNumber) {
      var shelf = document.createElement('div'); shelf.className = 'shelf-row shelf-row--' + shelfNumber;
      layout.filter(function (item) { return item.shelf === shelfNumber; }).forEach(function (item) {
      var reward = rewardByDay[item.day];
      if (!reward) return;
      var state = window.AdventDates.dayState(reward.day), seen = days.includes(reward.day);
      var button = document.createElement('button'); button.type = 'button';
      button.className = 'calendar-item item--' + item.kind + ' item--' + item.palette + (item.featured ? ' item--featured' : '') + ' ' + (state === 'locked' ? 'is-locked' : seen ? 'is-visited' : 'is-available');
      button.style.setProperty('--span', item.span);
      button.dataset.day = reward.day; button.setAttribute('aria-label', labelFor(reward, state, seen));
      var number = document.createElement('span'); number.className = 'book-number'; number.textContent = reward.day;
      var mark = document.createElement('span'); mark.className = 'book-mark'; mark.setAttribute('aria-hidden', 'true'); mark.textContent = state === 'locked' ? '🔒' : seen ? '✦' : '✧';
      button.append(number, mark);
      button.addEventListener('click', function () { openReward(reward, button); }); shelf.appendChild(button);
    });
      calendar.appendChild(shelf);
    });
    var today = window.AdventDates.madridDate();
    document.getElementById('calendar-status').textContent = today < '2026-12-01' ? 'Les sorpreses s’obriran a partir de l’1 de desembre.' : today > '2026-12-24' ? 'Totes les sorpreses ja estan disponibles.' : 'Avui pots descobrir les sorpreses que ja han arribat.';
  }
  function openReward(reward, button) {
    if (window.AdventDates.dayState(reward.day) === 'locked') { showLockedToast(reward.day); return; }
    button.classList.add('is-opening'); window.setTimeout(function () { button.classList.remove('is-opening'); }, 550);
    remember(reward.day); opener = button;
    if (reward.day === 24 && christmasLetter) { openFinalDay(reward, button); return; }
    setModalHeaderVisible(true);
    document.getElementById('modal-date').textContent = 'Dia ' + formattedDate(reward.day);
    document.getElementById('modal-type').textContent = reward.type === 'mixed' ? 'Regal físic i digital' : reward.type === 'digital' ? 'Regal digital' : 'Regal físic';
    document.getElementById('modal-title').textContent = visibleTitle(reward);
    document.getElementById('modal-message').textContent = reward.message;
    var extra = document.getElementById('reward-extra'); extra.textContent = '';
    if (reward.type === 'physical') appendPhysicalGift(extra, reward);
    else if (reward.type === 'mixed') appendMixedGift(extra, reward);
    else appendDigitalGift(extra, reward);
    modal.hidden = false; document.body.classList.add('modal-open'); dialog.focus(); render();
  }
  function closeModal() { if (modal.hidden) return; clearFinalDayOpening(); modal.hidden = true; document.body.classList.remove('modal-open'); if (opener) opener.focus(); }
  closeButton.addEventListener('click', closeModal); modal.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  closeLockedToastButton.addEventListener('click', hideLockedToast);
  document.addEventListener('keydown', function (event) { if (modal.hidden) return; if (event.key === 'Escape') closeModal(); if (event.key === 'Tab') { var focusable = modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])'); var list = Array.from(focusable); if (!list.length) return; var first = list[0], last = list[list.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } });
  window.AdventCalendar = { madridDate: window.AdventDates.madridDate, dayState: window.AdventDates.dayState, isSafeUrl: isSafeUrl };
  render();
}());
