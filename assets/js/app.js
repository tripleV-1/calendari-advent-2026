(function () {
  'use strict';
  var rewards = window.ADVENT_REWARDS || [];
  var storageKey = 'calendari-advent-2026-visited';
  var calendar = document.getElementById('calendar');
  var modal = document.getElementById('reward-modal');
  var dialog = modal.querySelector('.modal-dialog');
  var closeButton = document.getElementById('close-modal');
  var opener = null;

  function isSafeUrl(value) { try { var url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:'; } catch (_) { return false; } }
  function visitedDays() { try { return JSON.parse(localStorage.getItem(storageKey) || '[]').filter(Number.isInteger); } catch (_) { return []; } }
  function remember(day) { try { var days = visitedDays(); if (!days.includes(day)) localStorage.setItem(storageKey, JSON.stringify(days.concat(day))); } catch (_) { /* El calendari continua funcionant sense emmagatzematge. */ } }
  function formattedDate(day) { return day + ' de desembre de 2026'; }
  function labelFor(reward, state, visited) { var status = state === 'locked' ? 'bloquejat' : visited ? 'disponible i visitat' : 'disponible i no visitat'; return 'Dia ' + reward.day + ', ' + status + (state === 'locked' ? '.' : '. ' + reward.title); }
  function render() {
    var days = visitedDays(); calendar.textContent = '';
    rewards.forEach(function (reward) {
      var state = window.AdventDates.dayState(reward.day), seen = days.includes(reward.day);
      var button = document.createElement('button'); button.type = 'button';
      button.className = 'book book--' + ((reward.day - 1) % 6) + ' ' + (state === 'locked' ? 'is-locked' : seen ? 'is-visited' : 'is-available');
      button.dataset.day = reward.day; button.setAttribute('aria-label', labelFor(reward, state, seen));
      var number = document.createElement('span'); number.className = 'book-number'; number.textContent = reward.day;
      var mark = document.createElement('span'); mark.className = 'book-mark'; mark.setAttribute('aria-hidden', 'true'); mark.textContent = state === 'locked' ? '🔒' : seen ? '✦' : '✧';
      button.append(number, mark);
      button.addEventListener('click', function () { openReward(reward, button); }); calendar.appendChild(button);
    });
    var today = window.AdventDates.madridDate();
    document.getElementById('calendar-status').textContent = today < '2026-12-01' ? 'Les sorpreses s’obriran l’1 de desembre.' : today > '2026-12-24' ? 'Totes les sorpreses ja estan disponibles.' : 'Avui pots descobrir les sorpreses que ja han arribat.';
  }
  function openReward(reward, button) {
    if (window.AdventDates.dayState(reward.day) === 'locked') { announce('Aquesta sorpresa encara no es pot descobrir. Torna el dia ' + reward.day + ' de desembre!'); return; }
    button.classList.add('is-opening'); window.setTimeout(function () { button.classList.remove('is-opening'); }, 550);
    remember(reward.day); opener = button;
    document.getElementById('modal-date').textContent = 'Dia ' + formattedDate(reward.day);
    document.getElementById('modal-type').textContent = reward.type === 'digital' ? 'Regal digital' : 'Regal físic';
    document.getElementById('modal-title').textContent = reward.title;
    document.getElementById('modal-message').textContent = reward.message;
    var extra = document.getElementById('reward-extra'); extra.textContent = '';
    if (reward.type === 'physical') { var hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = 'Pista: ' + reward.hint; extra.appendChild(hint); }
    else if (isSafeUrl(reward.url)) { var wrap = document.createElement('div'); wrap.className = 'digital-gift'; var link = document.createElement('a'); link.className = 'gift-link'; link.href = reward.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Obre enllaç'; try { var qr = document.createElement('div'); qr.className = 'qr'; qr.innerHTML = window.LocalQR.svg(reward.url); wrap.appendChild(qr); } catch (_) { var qrError = document.createElement('p'); qrError.className = 'pending'; qrError.textContent = 'No s’ha pogut generar el codi QR. Pots obrir el llibre amb l’enllaç.'; wrap.appendChild(qrError); } wrap.appendChild(link); extra.appendChild(wrap); }
    else { var pending = document.createElement('p'); pending.className = 'pending'; pending.textContent = 'Aquesta sorpresa s’està preparant'; extra.appendChild(pending); }
    modal.hidden = false; document.body.classList.add('modal-open'); dialog.focus(); render();
  }
  function announce(message) { var status = document.getElementById('calendar-status'); status.textContent = message; }
  function closeModal() { if (modal.hidden) return; modal.hidden = true; document.body.classList.remove('modal-open'); if (opener) opener.focus(); }
  closeButton.addEventListener('click', closeModal); modal.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.addEventListener('keydown', function (event) { if (modal.hidden) return; if (event.key === 'Escape') closeModal(); if (event.key === 'Tab') { var focusable = modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])'); var list = Array.from(focusable); if (!list.length) return; var first = list[0], last = list[list.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } });
  window.AdventCalendar = { madridDate: window.AdventDates.madridDate, dayState: window.AdventDates.dayState, isSafeUrl: isSafeUrl };
  render();
}());
