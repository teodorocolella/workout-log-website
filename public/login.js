import { $, post, showCode } from './common.js';
let mode = 'login', needCode = false;
const T = { login: ['Workout log', 'Sign in to see your workouts.', 'Password', 'Sign in', 'Create an account'], signup: ['Create an account', 'Your workouts will be on every device you sign in to.', 'Password (at least 10 characters)', 'Create account', 'I already have an account'], reset: ['Reset your password', 'Use the recovery code you saved when you signed up.', 'New password (at least 10 characters)', 'Reset password', 'Back to sign in'] };
function set(m) { mode = m; const t = T[m]; $('h').textContent = t[0]; $('s').textContent = t[1]; $('pl').textContent = t[2]; $('go').textContent = t[3]; $('swap').textContent = t[4]; $('rl').hidden = m !== 'reset'; $('cl').hidden = m !== 'signup' || !needCode; $('forgot').hidden = m !== 'login'; $('password').autocomplete = m === 'login' ? 'current-password' : 'new-password'; $('err').textContent = ''; }
$('swap').onclick = () => set(mode === 'login' ? 'signup' : 'login'); $('forgot').onclick = () => set('reset');
fetch('/api/config').then(r => r.json()).then(c => { needCode = c.code; set(mode); }).catch(() => {});
$('f').onsubmit = async e => {
  e.preventDefault(); $('go').disabled = true; $('err').textContent = '';
  try {
    const r = await post(mode, { email: $('email').value, password: $('password').value, recovery: $('recovery').value, code: $('invite').value });
    if (r.recovery) { $('f').hidden = true; showCode(r.recovery, () => location.replace('/')); } else location.replace('/');
  } catch (x) { $('err').textContent = x.message; }
  $('go').disabled = false;
};
