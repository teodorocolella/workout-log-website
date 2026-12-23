export const $ = i => document.getElementById(i);
export async function post(url, body = {}) {
  let r; try { r = await fetch('/api/' + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch { throw new Error('Can’t reach the site. Check your connection and try again.'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Something went wrong. Try again.'); return d;
}
export function showCode(code, done) {
  $('rec').hidden = false; $('code').textContent = code; $('rec').scrollIntoView();
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(code); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('code')); } };
  $('done').onclick = done;
}
