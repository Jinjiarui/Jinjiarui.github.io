// Use the first submission date for ordering and initial expansion.
const now = Date.now();
for (const list of document.querySelectorAll('.deadline-list')) {
  const entries = Array.from(list.querySelectorAll('details[data-deadline]'), details => {
    const date = Date.parse(details.dataset.deadline);
    const upcoming = date >= now;
    details.open = upcoming;
    details.classList.toggle('upcoming', upcoming);
    details.querySelector('.deadline-status').textContent = upcoming ? 'Upcoming' : 'Passed';
    return { date, upcoming, item: details.closest('li') };
  });
  entries.sort((a, b) => Number(b.upcoming) - Number(a.upcoming) || a.date - b.date);
  list.append(...entries.map(entry => entry.item));
}

const counters = Array.from(document.querySelectorAll('[data-countdown]'), node => ({
  node, date: Date.parse(node.dataset.countdown)
}));
const shanghaiTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', dateStyle: 'medium', timeStyle: 'long'
});
for (const {node, date} of counters) {
  node.title = 'Shanghai · ' + shanghaiTime.format(date);
}
const twoDigits = n => String(n).padStart(2, '0');
function updateCountdowns() {
  const current = Date.now();
  let running = false;
  for (const {node, date} of counters) {
    const seconds = Math.max(0, Math.floor((date - current) / 1000));
    if (!seconds && node.hidden) continue;
    if (seconds > 0) {
      running = true;
      const days = Math.floor(seconds / 86400);
      const hours = twoDigits(Math.floor(seconds / 3600) % 24);
      const minutes = twoDigits(Math.floor(seconds / 60) % 60);
      node.textContent = `${days}d ${hours}:${minutes}:${twoDigits(seconds % 60)}`;
    } else {
      node.hidden = true;
    }
  }
  if (running) setTimeout(updateCountdowns, 1000);
}
updateCountdowns();
