(function (global) {
  'use strict';
  function madridDate(date) {
    var parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date || new Date());
    var values = {};
    parts.forEach(function (part) { values[part.type] = part.value; });
    return values.year + '-' + values.month + '-' + values.day;
  }
  function dayState(day, date) {
    var now = madridDate(date);
    var target = '2026-12-' + String(day).padStart(2, '0');
    return now < target ? 'locked' : 'available';
  }
  global.AdventDates = { madridDate: madridDate, dayState: dayState };
}(window));
