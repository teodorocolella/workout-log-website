// The coach: reads an exercise name and works out which muscles it trains and
// how much of your body weight it moves. It runs in the page, with no outside service.
//
// Regular, knee, incline and decline push-up shares are from Ebben et al. (2011), J Strength Cond Res 25(10).
// The other shares are estimates.
{
const M = { C: 'Chest', S: 'Shoulders', B: 'Biceps', T: 'Triceps', F: 'Forearms', K: 'Core', P: 'Traps', U: 'Upper back', L: 'Lower back', G: 'Glutes', Q: 'Quads', H: 'Hamstrings', V: 'Calves' };
// [name pattern, muscles, share of body weight, how]   First match wins, so specific ones come first.
// how: 'hold' is timed, 'opt' is often done with weights, so a blank weight only means body weight in a Bodyweight workout.
const RULES = [
  ['handstand (hold|walk)|wall walk|wall handstand', 'STK', 0, 'hold'], ['handstand|hspu', 'STPK', .9], ['pike push up|pike press', 'STC', .5],
  ['(knee|kneeling|modified|girl) push up|push up (on|from) (the |my )?knees?', 'CTS', .49], ['wall push up', 'CTS', .2], ['(incline|elevated|bench|box) push up', 'CTS', .55], ['(decline|feet elevated) push up', 'CST', .7],
  ['(diamond|close grip|tricep|narrow) push up', 'TCS', .64], ['(one|single) arm push up', 'CTSK', .72], ['(archer|clap|plyo|plyometric|wide|spiderman|hindu|dive bomber|pseudo planche) push up', 'CTSK', .66], ['push up', 'CTSK', .64],
  ['scap(ular)? pull up|scap(ular)? shrug', 'UP', .95], ['(assisted|band(ed)?|jumping) (pull|chin) up', 'UB', .6], ['muscle up', 'UBTC', 1], ['chin up', 'UBF', 1], ['pull up', 'UBF', 1],
  ['dead ?hang|bar hang|^hang$|flexed arm hang|active hang', 'FU', 0, 'hold'], ['bench dip|chair dip', 'TSC', .5], ['assisted dip', 'CTS', .6], ['dip', 'CTS', .95],
  ['inverted row|australian|body ?weight row|trx row|ring row|table row', 'UBF', .6],
  ['side plank|copenhagen', 'KG', 0, 'hold'], ['plank (jack|tap|row|up|down)|shoulder tap|up down', 'KSC', .4], ['plank|hollow|dead bug hold|l sit|boat pose|v sit hold', 'K', 0, 'hold'], ['wall sit|chair pose|horse stance', 'QG', 0, 'hold'], ['front lever|back lever|planche|human flag', 'KUS', 0, 'hold'],
  ['burpee', 'CQKS', .7], ['mountain climber', 'KSQ', .35], ['bear crawl|crab walk|inchworm', 'KSQ', .4], ['jumping jack|star jump', 'VSQ', .6], ['high knee|butt kick', 'QVK', .5], ['jump rope|skipping|double under', 'VS', .7],
  ['v up|jackknife', 'K', .5], ['toes? to bar', 'KF', .45], ['hanging (leg|knee)|captains? chair', 'KF', .35], ['(leg|knee) (raise|lift|tuck)|flutter|scissor|leg lower|reverse crunch', 'K', .3], ['cable crunch|weighted crunch|ab machine|pallof', 'K'], ['wood ?chop', 'KS'],
  ['bicycle|crunch|toe touch|heel tap', 'K', .25], ['sit up', 'K', .4], ['russian twist', 'K', .3, 'opt'], ['dead bug|bird dog', 'KL', .2], ['ab (wheel|roll)|roll ?out', 'KUS', .55], ['dragon flag', 'K', .7],
  ['superman|cobra', 'LG', .3], ['back extension|hyper ?extension', 'LGH', .5, 'opt'], ['good morning', 'HGL'],
  ['leg press calf|calf press', 'V'], ['nordic|glute ham', 'HG', .7], ['(leg|hamstring) curl', 'H'], ['leg extension', 'Q'], ['sissy squat', 'Q', .7, 'opt'],
  ['pistol|shrimp squat|(one|single) leg squat', 'QG', .88, 'opt'], ['(jump|plyo) squat|squat jump|box jump|broad jump|tuck jump|frog jump', 'QGV', .88], ['jumping lunge|lunge jump|split jump', 'QGH', .85],
  ['split squat', 'QGH', .75, 'opt'], ['step ?up', 'QGH', .88, 'opt'], ['lunge|curtsy', 'QGH', .75, 'opt'], ['hack squat', 'QG'], ['front squat', 'QKG'], ['sumo squat|plie', 'GQ', .7, 'opt'],
  ['thruster|wall ball', 'QGST'], ['squat', 'QGK', .7, 'opt'], ['leg press', 'QG'],
  ['calf|calves|heel raise|toe raise', 'V', .97, 'opt'], ['tibialis', 'V'],
  ['(one|single) leg (glute )?(bridge|hip thrust)', 'GH', .55, 'opt'], ['glute bridge|hip (thrust|bridge|raise)|^bridge$', 'GH', .45, 'opt'], ['donkey kick|fire hydrant|clamshell|glute kick|kickback(?=.*glute)|glute kickback|cable pull through', 'GH', .15, 'opt'], ['hip abduct|abductor', 'G'], ['adductor|hip adduct', 'Q'],
  ['(one|single) leg (romanian |stiff leg )?deadlift', 'HGL', .6, 'opt'], ['romanian|stiff leg', 'HGL'], ['sumo deadlift', 'GQLP'], ['rack pull', 'LPU'], ['deadlift', 'LGHP'],
  ['kettlebell swing|swing', 'GHL'], ['clean and jerk|clean and press', 'QGSP'], ['power clean|hang clean|clean', 'QGPL'], ['snatch', 'GSPL'], ['farmer|suitcase carry|carry', 'FPK'], ['sled|prowler', 'QGV'], ['turkish', 'KSG'], ['battle rope', 'SKF'], ['tire flip', 'GLQU'],
  ['tricep|skull ?crusher|push ?down|jm press|french press', 'T'], ['close grip bench', 'TCS'], ['kick ?back', 'T'],
  ['face pull|rear delt|reverse fly|band pull apart', 'SPU'], ['upright row', 'SP'], ['shrug', 'P'], ['(lateral|side|front|y|t) raise|raise', 'S'], ['shoulder|overhead press|military|arnold|push press|strict press|landmine press|z press|jerk', 'STK'],
  ['pull ?over', 'UC'], ['pull ?down|lat prayer', 'UB'], ['row', 'UBL'],
  ['fly|flye|pec|cross ?over', 'CS'], ['incline', 'CST'], ['(chest|bench|dumbbell|floor|machine|decline) press|bench', 'CTS'],
  ['wrist|grip|gripper|reverse curl', 'F'], ['hammer', 'BF'], ['curl|preacher', 'BF'], ['neck', 'P'],
].map(([p, m, b, how]) => [new RegExp('(^| )(' + p + ')', ''), [...m].map(c => M[c]), b || 0, how || '']);
const SHORT = { db: 'dumbbell', dbs: 'dumbbell', bb: 'barbell', kb: 'kettlebell', ohp: 'overhead press', rdl: 'romanian deadlift', rdls: 'romanian deadlift', sldl: 'stiff leg deadlift', dl: 'deadlift', bss: 'bulgarian split squat', cgbp: 'close grip bench press', bp: 'bench press', bw: 'bodyweight', pushup: 'push up', pressup: 'push up', pullup: 'pull up', chinup: 'chin up', situp: 'sit up', stepup: 'step up', muscleup: 'muscle up', vup: 'v up', lsit: 'l sit', flys: 'fly', flies: 'fly', abs: 'ab', calves: 'calf', '1': 'one', legged: 'leg', armed: 'arm', ez: '' };
const WORDS = [...new Set([...RULES.flatMap(r => r[0].source.match(/[a-z]{4,}/g) || []), ...Object.keys(SHORT).filter(w => w.length > 4), 'dumbbell', 'barbell', 'kettlebell', 'bulgarian', 'machine', 'cable', 'weighted', 'standing', 'seated', 'reverse', 'press', 'walking', 'alternating'])];
const far = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
const fix = w => {
  if (w in SHORT) return SHORT[w];
  if (/[^s]s$/.test(w) && !WORDS.includes(w)) { w = w.slice(0, -1); if (w in SHORT) return SHORT[w]; }
  if (w.length < 5 || WORDS.includes(w)) return w;
  const max = w.length > 7 ? 2 : 1; let best = w, d = max + 1;
  for (const x of WORDS) if (Math.abs(x.length - w.length) < d && x[0] === w[0]) { const n = far(w, x); if (n < d) { d = n; best = x; } }
  return SHORT[best] ?? best;
};
const tidy = s => s.replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(fix).filter(Boolean).join(' ').replace(/press up/g, 'push up');
const memo = new Map();
window.brain = name => {
  const key = String(name).toLowerCase().trim();
  if (!memo.has(key)) {
    const t = tidy(key);
    const r = RULES.find(r => r[0].test(t));
    memo.set(key, r ? { m: r[1], b: r[2], hold: r[3] === 'hold', opt: r[3] === 'opt' } : null);
  }
  return memo.get(key);
};

// The body map is finer than the 13 groups saved with a workout. This says which muscles inside a group
// an exercise or sport reaches, and how much. The entry with no pattern is the usual split.
const SPLIT = {
  Chest: [['(incline|low to high|reverse grip).*(press|fly|bench)|decline push up|pike|handstand', 'Upper chest', 1, 'Lower chest', .5], ['dip|decline|high to low|incline push up', 'Lower chest', 1, 'Upper chest', .35], ['', 'Lower chest', 1, 'Upper chest', .7]],
  Shoulders: [['face pull|rear|reverse fly|pull apart|front lever', 'Rear delts', 1, 'Side delts', .3], ['(lateral|side|y) raise|upright row|jumping jack|jump rope|battle', 'Side delts', 1, 'Front delts', .35], ['swim|surf|paddl|tennis|badminton|baseball|softball|cricket|volleyball|lacrosse', 'Front delts', .8, 'Side delts', .6, 'Rear delts', .9], ['bench|chest|push up|dip|front raise|fly', 'Front delts', 1, 'Side delts', .15], ['', 'Front delts', 1, 'Side delts', .6, 'Rear delts', .15]],
  Core: [['twist|side|chop|pallof|bicycle|carry|copenhagen|heel tap|spiderman|golf|baseball|softball|cricket|boxing|martial|tennis|surf|paddl|lacrosse', 'Obliques', 1, 'Abs', .6], ['raise|knee|v up|l sit|jackknife|toe|flutter|scissor|leg lower|reverse crunch|climber|hanging|captain|soccer', 'Abs', 1, 'Hip flexors', .8, 'Obliques', .35], ['', 'Abs', 1, 'Obliques', .45]],
  'Upper back': [['pull ?down|pull ?over|pull up|chin up|muscle up|lat|swim|climb|front lever', 'Lats', 1, 'Mid back', .5, 'Rear delts', .25], ['face pull|rear|reverse fly|pull apart|shrug|scap', 'Mid back', 1, 'Lats', .2], ['', 'Mid back', 1, 'Lats', .85, 'Rear delts', .45]],
  Glutes: [['abduct|clam|hydrant|side|copenhagen', 'Side glutes', 1, 'Glutes', .4], ['one leg|single leg|split|lunge|curtsy|step|pistol|shrimp|skat|ski|run|hik', 'Glutes', 1, 'Side glutes', .65], ['', 'Glutes', 1, 'Side glutes', .3]],
  Quads: [['adduct', 'Inner thighs', 1], ['sumo|plie|curtsy|skat|hockey|soccer|martial', 'Quads', 1, 'Inner thighs', .75], ['extension|wall sit|sissy|ride', 'Quads', 1, 'Hip flexors', .1], ['run|knee|climber|stair', 'Quads', 1, 'Hip flexors', .6, 'Inner thighs', .2], ['', 'Quads', 1, 'Inner thighs', .35]],
  Calves: [['tibialis', 'Shins', 1], ['run|walk|hik|jump|basketball|soccer|tennis|dance|volleyball|football|squash|ultimate', 'Calves', 1, 'Shins', .4], ['', 'Calves', 1, 'Shins', .1]],
};
for (const g in SPLIT) SPLIT[g] = SPLIT[g].map(([p, ...m]) => [new RegExp('(^| )(' + p + ')'), m.reduce((o, x, i) => (i % 2 || (o[x] = m[i + 1]), o), {})]);
const done = new Map();
window.brain.split = (name, group) => {
  const k = group + '|' + String(name).toLowerCase().trim();
  if (!done.has(k)) { const t = tidy(k.slice(group.length + 1)); done.set(k, SPLIT[group] ? SPLIT[group].find(r => r[0].test(t))[1] : { [group]: 1 }); }
  return done.get(k);
};
}
