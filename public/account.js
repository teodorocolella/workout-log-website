import { $, post, showCode } from './common.js';
const say = t => { $('msg').textContent = t; $('msg').scrollIntoView({ block: 'center' }); };
const run = f => async e => { e?.preventDefault?.(); try { await f(e); } catch (x) { say(x.message); } };
fetch('/api/me').then(r => r.ok ? r.json() : location.replace('/login')).then(u => { if (u) { $('me').textContent = u.email; $('un').value = u.email; } });
$('exp').onclick = run(async () => {
  const r = await fetch('/api/docs'); if (!r.ok) throw new Error('Couldn’t get your workouts. Try again.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(await r.json(), null, 1)], { type: 'application/json' })); a.download = 'workout-log-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3);
});
$('imp').onchange = run(async e => { const f = e.target.files[0]; if (!f) return; let d; try { d = JSON.parse(await f.text()); } catch { throw new Error('That isn’t a workout log backup.'); } finally { e.target.value = ''; }
  const r = await post('import', { docs: d?.docs }); say(`Added ${r.added} ${r.added === 1 ? 'entry' : 'entries'}. Go back to your log to see them.`); });
$('pf').onsubmit = run(async () => { const r = await post('password', { password: $('p1').value, next: $('p2').value }); $('pf').reset(); say('Password changed.'); showCode(r.recovery, () => $('rec').hidden = true); });
$('out').onclick = run(async () => { await post('logout'); location.replace('/login'); });
$('df').onsubmit = run(async () => { await post('delete-account', { password: $('p3').value }); location.replace('/login'); });
