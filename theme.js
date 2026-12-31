// ============ Festival themes (auto by date, can be turned on/off) ============
const FESTIVAL_KEY = 'mathwriter.festival';
const FEST_META = {
  auto:     { icon: '🔄', label: 'Auto (by date)' },
  none:     { icon: '🚫', label: 'Off' },
  eid:      { icon: '🌙', label: 'Eid' },
  christmas:{ icon: '🎄', label: 'Christmas' },
  newyear:  { icon: '🎆', label: 'New Year' },
  halloween:{ icon: '🎃', label: 'Halloween' },
  independence:{ icon: '🇧🇩', label: 'Independence Day' },
  victory:  { icon: '🏆', label: 'Victory Day' }
};

// Date ranges are checked with month/day (month is 0-based here).
function festivalForDate(d = new Date()) {
  const m = d.getMonth() + 1, day = d.getDate();
  if ((m === 12 && day >= 15) || (m === 1 && day <= 5)) return 'christmas'; // Dec 15 – Jan 5
  if (m === 12 && day >= 29) return 'newyear';
  if (m === 10 && day >= 20) return 'halloween';
  if (m === 3 && day >= 24 && day <= 27) return 'independence';             // Mar 24–27
  if (m === 12 && day >= 14 && day <= 17) return 'victory';                 // Dec 14–17
  return 'eid'; // Ramadan/Eid is lunar: user can force "Eid" manually
}

function getFestivalPref() {
  try { return localStorage.getItem(FESTIVAL_KEY) || 'auto'; } catch (e) { return 'auto'; }
}
function setFestivalPref(v) {
  try { localStorage.setItem(FESTIVAL_KEY, v); } catch (e) {}
}

function currentFestival() {
  const pref = getFestivalPref();
  if (pref === 'none') return null;
  if (pref === 'auto') return festivalForDate();
  return pref;
}

function applyFestivalTheme() {
  const f = currentFestival();
  document.body.classList.remove(
    'fest-eid', 'fest-christmas', 'fest-newyear', 'fest-halloween',
    'fest-independence', 'fest-victory'
  );
  document.body.dataset.festival = f || 'none';
  if (f) document.body.classList.add('fest-' + f);
  updateFestivalBadge(f);
}

function updateFestivalBadge(f) {
  const badge = document.getElementById('festivalBadge');
  if (!badge) return;
  if (!f) { badge.hidden = true; return; }
  badge.hidden = false;
  badge.textContent = FEST_META[f] ? FEST_META[f].icon : '🎉';
  badge.title = (FEST_META[f] && FEST_META[f].label) || '';
}

function buildFestivalSelect() {
  const sel = document.getElementById('festivalTheme');
  if (!sel) return;
  sel.innerHTML = Object.entries(FEST_META)
    .map(([k, v]) => `<option value="${k}">${v.icon} ${escHTML(v.label)}</option>`)
    .join('');
  sel.value = getFestivalPref();
  sel.addEventListener('change', (e) => {
    setFestivalPref(e.target.value);
    applyFestivalTheme();
  });
}

// Re-check the date every hour so a page left open overnight updates itself.
window.addEventListener('DOMContentLoaded', () => {
  buildFestivalSelect();
  applyFestivalTheme();
  setInterval(() => {
    if (getFestivalPref() === 'auto') applyFestivalTheme();
  }, 60 * 60 * 1000);
});