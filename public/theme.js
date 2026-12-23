// Runs before the page draws, so the chosen color shows straight away.
window.setColor = c => {
  c = c === 'pink' ? 'pink' : 'blue';
  document.documentElement.dataset.color = c;
  try { localStorage.setItem('wl-color', c); } catch {}
  const m = document.querySelectorAll('meta[data-wall]');
  m.forEach((x, i) => { x.content = { blue: ['#bcd5ff', '#17326e'], pink: ['#ffb8c6', '#4a1a29'] }[c][i]; });
};
{ let c; try { c = localStorage.getItem('wl-color'); } catch {} window.setColor(c); }
