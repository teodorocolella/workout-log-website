// What each activity can record beyond minutes and effort, and what can be learned from it.
//
// t: kinds of session, as Name:class (g match or full game, u casual play, p practice, s solo, i intervals).
// f: fields, as key|Label|type|options|classes. No classes means the field is always offered.
//    n count   lo count where lower is better   m measure with a unit (never added up)   min minutes
//    el height gained   alt altitude or height   sp speed   wt weight   pair two counts, as good|of
//    pick one of a list   text free text
// main: the count to headline.   rate: how distance over time is shown.
// Values are saved in metric. Keys and names are saved with workouts, so never rename one.
{
const RES = 'result|Result|pick|Won,Lost,Drew|g', SCORE = 'us|Your score|n||g;them|Their score|n||g', WATCH = 'hr|Average heart rate|m|bpm;maxhr|Highest heart rate|m|bpm;cal|Calories|n';
const SNOW = 'runs|Runs|n;moving|Time skiing|min;vert|Vertical drop|el;top|Top speed|sp;peak|Highest point|alt;longest|Longest run|km;hardest|Hardest run|pick|Green,Blue,Red,Black,Double black;hard|Black runs|n;falls|Falls|lo;snow|Snow|pick|Powder,Packed powder,Groomed,Icy,Slushy;sky|Weather|pick|Sunny,Cloudy,Snowing,Windy';
const BALL = 'ab|At bats|pair|hits,at bats|g;runs|Runs|n||g;hr4|Home runs|n||g;rbi|RBIs|n||g;bb|Walks|n||g;sb|Stolen bases|n||g;k|Times struck out|lo||g;swings|Swings|n||p;ip|Innings pitched|n;pitches|Pitches|n;ks|Strikeouts thrown|n||g;er|Earned runs allowed|lo||g;errors|Fielding errors|lo||g;pos|Position|pick|Pitcher,Catcher,Infield,Outfield,DH';
const NET = 'games|Games|pair|won,played|gu;' + RES + ';set|Format|pick|Singles,Doubles,Mixed doubles;opp|Opponent or partner|text';
const S = {
Run: { t: 'Easy,Long run,Tempo,Intervals:i,Race,Trail,Treadmill', f: 'moving|Moving time|min;elev|Climbed|el;reps|Intervals|n||i;repm|Metres each|m|m|i;rest|Rest between|m|s|i;cad|Cadence|m|steps/min;surface|Surface|pick|Road,Track,Trail,Treadmill;sky|Weather|pick|Cool,Mild,Hot,Rain,Wind;shoes|Shoes|text', main: 'elev', rate: 'pace' },
Ride: { t: 'Road,Mountain,Gravel,Indoor,Commute,Race', f: 'moving|Moving time|min;elev|Climbed|el;top|Top speed|sp;watts|Average power|m|W;cad|Cadence|m|rpm;bike|Bike|text', main: 'elev', rate: 'speed' },
Swim: { t: 'Laps,Drills:p,Intervals:i,Open water,Race', f: 'laps|Lengths|n;pool|Pool length|pick|25 m,50 m,25 yd;stroke|Main stroke|pick|Freestyle,Backstroke,Breaststroke,Butterfly,Mixed;moving|Time swimming|min;reps|Intervals|n||i;rest|Rest between|m|s|i;strokes|Strokes per length|lo', main: 'laps', rate: 'swim' },
Walk: { t: 'Casual,Brisk,Dog walk,Commute,Treadmill', f: 'steps|Steps|n;elev|Climbed|el', main: 'steps', rate: 'pace' },
Hike: { t: 'Day hike,Summit,Backpacking,Short walk', f: 'moving|Moving time|min;elev|Climbed|el;peak|Highest point|alt;level|Difficulty|pick|Easy,Moderate,Hard,Very hard;pack|Pack weight|wt;ground|Trail|pick|Dry,Muddy,Rocky,Snow;sky|Weather|pick|Sunny,Cloudy,Rain,Wind', main: 'elev', rate: 'pace' },
Row: { t: 'Machine,On water,Intervals:i', f: 'cad|Stroke rate|m|strokes/min;watts|Average power|m|W;reps|Intervals|n||i;rest|Rest between|m|s|i', rate: 'pace' },
Elliptical: { t: 'Steady,Intervals:i', f: 'level|Resistance level|m|;cad|Cadence|m|steps/min;reps|Intervals|n||i', rate: 'speed' },
Stairs: { t: 'Machine,Real stairs', f: 'floors|Floors|n;steps|Steps|n;level|Machine level|m|', main: 'floors' },
'Jump rope': { t: 'Steady,Intervals:i,Tricks', f: 'jumps|Jumps|n;streak|Longest streak|n;du|Double unders|n;reps|Rounds|n;trips|Trips|lo', main: 'jumps' },
HIIT: { t: 'Circuit,Tabata,EMOM,AMRAP,Class', f: 'reps|Rounds|n;moves|Exercises per round|n;work|Work|m|s;rest|Rest|m|s', main: 'reps' },
'Nordic ski': { t: 'Classic,Skate,Backcountry,Race', f: 'moving|Moving time|min;elev|Climbed|el;top|Top speed|sp;snow|Snow|pick|Fresh,Groomed,Icy,Slushy', main: 'elev', rate: 'speed' },
Basketball: { t: 'Pickup:u,Full game:g,Practice:p,Shooting around:s,Drills:p,1 on 1:u,3 on 3:u', f: RES + ';' + SCORE + ';games|Games|pair|won,played|u;pts|Points|n||gu;reb|Rebounds|n||gu;ast|Assists|n||gu;stl|Steals|n||gu;blk|Blocks|n||gu;tov|Turnovers|lo||gu;fg|All shots|pair|made,tried;three|Threes|pair|made,tried;ft|Free throws|pair|made,tried;pos|Position|pick|Guard,Forward,Center|gu;court|Court|pick|Indoor,Outdoor', main: 'pts' },
Soccer: { t: 'Match:g,Pickup:u,Five-a-side:u,Practice:p,Shooting around:s,Futsal:u', f: RES + ';' + SCORE + ';games|Games|pair|won,played|u;goals|Goals|n;ast|Assists|n||gu;shots|Shots|pair|on target,taken;tackles|Tackles|n||gu;saves|Saves|n||gu;cards|Cards|lo||g;pos|Position|pick|Goalkeeper,Defender,Midfielder,Forward|gu;pitch|Pitch|pick|Grass,Turf,Indoor;sprints|Sprints|n;top|Top speed|sp', main: 'goals' },
Tennis: { t: 'Match:g,Hitting:u,Lesson:p,Drills:p,Serving:s', f: RES + ';score|Score|text||g;sets|Sets|pair|won,played|gu;gms|Games|pair|won,played|gu;aces|Aces|n||gus;df|Double faults|lo||gus;serve|First serves|pair|in,hit;winners|Winners|n||gu;ue|Unforced errors|lo||gu;set|Format|pick|Singles,Doubles,Mixed doubles;court|Surface|pick|Hard,Clay,Grass,Indoor;opp|Opponent or partner|text', main: 'aces' },
Skiing: { t: 'Resort day,Powder day,Park,Backcountry,Lesson:p,Race training:p,Race:g', f: SNOW + ';airs|Jumps|n', main: 'runs', rate: 'speed' },
Snowboarding: { t: 'Resort day,Powder day,Park,Backcountry,Lesson:p,Race:g', f: SNOW.replace('Time skiing', 'Time riding') + ';tricks|Tricks|pair|landed,tried', main: 'runs', rate: 'speed' },
Volleyball: { t: 'Match:g,Pickup:u,Practice:p,Beach:u', f: RES + ';sets|Sets|pair|won,played|gu;kills|Kills|n||gu;ast|Assists|n||gu;aces|Aces|n||gu;blk|Blocks|n||gu;digs|Digs|n||gu;serve|Serves|pair|in,hit;err|Errors|lo||gu;pos|Position|pick|Setter,Outside,Opposite,Middle,Libero', main: 'kills' },
Baseball: { t: 'Game:g,Batting practice:p,Fielding practice:p,Pitching:s,Catch:s', f: RES + ';' + SCORE + ';' + BALL, main: 'ab' },
Softball: { t: 'Game:g,Batting practice:p,Fielding practice:p,Pitching:s,Catch:s', f: RES + ';' + SCORE + ';' + BALL, main: 'ab' },
Football: { t: 'Game:g,Scrimmage:u,Practice:p,Throwing around:s', f: RES + ';' + SCORE + ';td|Touchdowns|n||gu;pass|Passes|pair|completed,thrown;pyd|Passing yards|n||gu;rush|Carries|n||gu;ryd|Rushing yards|n||gu;rec|Catches|n;recyd|Receiving yards|n||gu;tackles|Tackles|n||gu;sacks|Sacks|n||gu;picks|Interceptions made|n||gu;tov|Turnovers|lo||gu;pos|Position|pick|Quarterback,Running back,Receiver,Line,Linebacker,Defensive back,Kicker', main: 'td' },
'Flag football': { t: 'Game:g,Pickup:u,Practice:p', f: RES + ';' + SCORE + ';games|Games|pair|won,played|u;td|Touchdowns|n||gu;pass|Passes|pair|completed,thrown;rec|Catches|n;yds|Yards|n||gu;flags|Flags pulled|n||gu;picks|Interceptions made|n||gu', main: 'td' },
Hockey: { t: 'Game:g,Pickup:u,Practice:p,Stick and puck:s', f: RES + ';' + SCORE + ';goals|Goals|n;ast|Assists|n||gu;shots|Shots|n;hits|Hits|n||gu;blk|Blocked shots|n||gu;fo|Faceoffs|pair|won,taken|gu;pim|Penalty minutes|lo||g;saves|Saves|pair|saved,faced|gu;pos|Position|pick|Forward,Defense,Goalie', main: 'goals' },
'Field hockey': { t: 'Match:g,Pickup:u,Practice:p', f: RES + ';' + SCORE + ';goals|Goals|n;ast|Assists|n||gu;shots|Shots|pair|on target,taken;corners|Penalty corners|n||gu;tackles|Tackles|n||gu;saves|Saves|n||gu;pos|Position|pick|Goalkeeper,Defender,Midfielder,Forward', main: 'goals' },
Lacrosse: { t: 'Game:g,Pickup:u,Practice:p,Wall ball:s', f: RES + ';' + SCORE + ';goals|Goals|n;ast|Assists|n||gu;shots|Shots|pair|on goal,taken;gb|Ground balls|n||gu;fo|Faceoffs|pair|won,taken|gu;ct|Turnovers caused|n||gu;tov|Turnovers|lo||gu;saves|Saves|n||gu;pos|Position|pick|Attack,Midfield,Defense,Goalie', main: 'goals' },
Rugby: { t: 'Match:g,Touch:u,Sevens:g,Practice:p', f: RES + ';' + SCORE + ';tries|Tries|n||gu;ast|Assists|n||gu;kicks|Kicks at goal|pair|made,tried;tackles|Tackles|pair|made,tried|gu;carries|Carries|n||gu;metres|Metres carried|n||gu;tov|Turnovers won|n||gu;cards|Cards|lo||g;pos|Position|pick|Forward,Back', main: 'tries' },
Golf: { t: '18 holes:g,9 holes:g,Par 3 course:g,Driving range:s,Short game:s,Simulator:u,Lesson:p', f: 'strokes|Strokes|lo||g;par|Course par|m||g;putts|Putts|lo||g;fw|Fairways|pair|hit,possible|g;gir|Greens in regulation|pair|hit,possible|g;birdies|Birdies or better|n||g;pen|Penalty strokes|lo||g;balls|Balls hit|n||spu;drive|Longest drive|m|yd;cart|Getting around|pick|Walked,Cart|g;tees|Tees|pick|Forward,Middle,Back|g;sky|Weather|pick|Sunny,Cloudy,Rain,Wind', main: 'birdies' },
Pickleball: { t: 'Open play:u,Match:g,Drills:p,Lesson:p', f: NET + ';aces|Aces|n||gu;ue|Unforced errors|lo||gu;court|Court|pick|Indoor,Outdoor' },
Badminton: { t: 'Match:g,Casual:u,Drills:p,Lesson:p', f: NET + ';smashes|Winning smashes|n||gu;ue|Unforced errors|lo||gu' },
'Table tennis': { t: 'Match:g,Casual:u,Drills:p,Lesson:p', f: NET + ';ue|Unforced errors|lo||gu' },
Squash: { t: 'Match:g,Casual:u,Drills:p,Solo hitting:s,Lesson:p', f: NET + ';winners|Winners|n||gu;ue|Unforced errors|lo||gu' },
Cricket: { t: 'Match:g,Nets:p,Fielding:p,Casual:u', f: RES + ';format|Format|pick|T20,One day,Multi-day,Other|g;runs|Runs|n||gu;balls|Balls faced|n;fours|Fours|n||gu;sixes|Sixes|n||gu;overs|Overs bowled|n;wickets|Wickets|n||gu;conceded|Runs conceded|lo||gu;catches|Catches|n||gu;pos|Role|pick|Batter,Bowler,All-rounder,Keeper', main: 'runs' },
Ultimate: { t: 'Game:g,Pickup:u,Practice:p,Throwing:s', f: RES + ';' + SCORE + ';games|Games|pair|won,played|u;goals|Goals|n||gu;ast|Assists|n||gu;blk|Blocks|n||gu;tov|Turnovers|lo||gu;points|Points played|n||gu', main: 'goals' },
Boxing: { t: 'Bag work,Pads,Sparring:u,Shadow boxing,Class:p,Fight:g', f: RES + ';reps|Rounds|n;len|Round length|m|min;rest|Rest|m|s;punches|Punches|n;kd|Knockdowns|n||gu;hand|Focus|pick|Speed,Power,Defense,Footwork,Conditioning', main: 'reps' },
'Martial arts': { t: 'Class:p,Sparring:u,Drilling:p,Open mat:u,Forms,Competition:g', f: 'style|Style|text;' + RES + ';reps|Rounds|n;len|Round length|m|min;subs|Submissions|n||gu;tapped|Times tapped|lo||gu;td|Takedowns|n||gu;bouts|Matches|pair|won,fought|g', main: 'reps' },
Wrestling: { t: 'Match:g,Practice:p,Live wrestling:u,Drilling:p', f: 'bouts|Matches|pair|won,wrestled|g;' + RES + ';td|Takedowns|n||gu;esc|Escapes|n||gu;nf|Near falls|n||gu;pins|Pins|n||gu;reps|Rounds|n', main: 'td' },
Climb: { t: 'Bouldering,Top rope,Lead,Outdoor,Board training:p', f: 'climbs|Climbs|pair|sent,tried;grade|Hardest grade|text;flash|First-try sends|n;falls|Falls|n;elev|Total height|el;style|Style|pick|Slab,Vertical,Overhang,Mixed', main: 'climbs' },
Skating: { t: 'Ice,Inline,Roller,Figure practice:p,Speed training:p', f: 'moving|Moving time|min;laps|Laps|n;jumps|Jumps|pair|landed,tried;spins|Spins|n;falls|Falls|lo;top|Top speed|sp', main: 'laps', rate: 'speed' },
Skateboarding: { t: 'Street,Park,Cruising,Learning tricks:p', f: 'tricks|Tricks|pair|landed,tried;trick|New trick landed|text;falls|Falls|lo;top|Top speed|sp', main: 'tricks', rate: 'speed' },
Surfing: { t: 'Free surf,Lesson:p,Competition:g', f: 'waves|Waves|pair|ridden,tried;height|Wave height|alt;moving|Longest ride|m|s;board|Board|pick|Longboard,Funboard,Shortboard,Foam;water|Conditions|pick|Clean,Choppy,Glassy,Messy;falls|Wipeouts|lo', main: 'waves' },
Paddling: { t: 'Kayak,Canoe,Paddleboard,Race:g', f: 'moving|Moving time|min;top|Top speed|sp;water|Water|pick|Lake,River,Sea,Whitewater;wind|Conditions|pick|Calm,Breezy,Rough;flips|Capsizes|lo', rate: 'speed' },
Gymnastics: { t: 'Practice:p,Open gym:u,Conditioning,Meet:g', f: 'skills|Skills|pair|landed,tried;routines|Routines|n;skill|New skill|text;app|Main event|pick|Floor,Bars,Beam,Vault,Rings,Tumbling;score|Best score|m||g;falls|Falls|lo', main: 'routines' },
Dance: { t: 'Class:p,Rehearsal:p,Performance:g,Social:u,Freestyle:s', f: 'style|Style|text;songs|Songs or routines|n;learned|New moves|n;skill|Worked on|pick|Technique,Choreography,Flexibility,Stamina', main: 'songs' },
Sport: { t: 'Match:g,Casual:u,Practice:p,Lesson:p', f: 'name|Which sport?|text;' + RES + ';' + SCORE + ';games|Games|pair|won,played|u;pts|Points or goals|n', main: 'pts' },
Other: { t: '', f: 'name|What was it?|text;reps|Rounds or sets|n' },
Yoga: { t: 'Vinyasa,Hatha,Yin,Hot,Power,Restorative', f: 'sun|Sun salutations|n;focus|Focus|pick|Flexibility,Strength,Balance,Relaxing;skill|Pose worked on|text;lead|Led by|pick|Class,Video,Myself', main: 'sun' },
Pilates: { t: 'Mat,Reformer', f: 'moves|Exercises|n;focus|Focus|pick|Core,Lower body,Upper body,Full body;lead|Led by|pick|Class,Video,Myself', main: 'moves' },
Stretch: { t: 'Full body,Upper body,Lower body,Foam rolling', f: 'moves|Stretches|n;hold|Seconds each|m|s;when|When|pick|Before training,After training,Rest day', main: 'moves' },
};
const parse = s => s.split(';').filter(Boolean).map(x => { const [k, l, t, o = '', c = ''] = x.split('|'); return { k, l, t, o: t === 'pick' || t === 'pair' ? o.split(',') : o, c }; });
const watch = parse(WATCH).map(f => ({ ...f, w: true })), place = parse('place|Where|text');
for (const a in S) { S[a].t = S[a].t.split(',').filter(Boolean).map(x => { const [n, c = ''] = x.split(':'); return [n, c]; }); S[a].f = parse(S[a].f); if (a !== 'Other') S[a].f.push(...place); S[a].f.push(...watch); }
const spec = a => S[a] || { t: [], f: watch }, cls = (a, type) => spec(a).t.find(t => t[0] === type)?.[1] || '';
const all = a => spec(a).f, fields = (a, type) => all(a).filter(f => !f.c || (cls(a, type) && f.c.includes(cls(a, type))));
const isText = f => f.t === 'pick' || f.t === 'text', pos = v => { v = +v; return Number.isFinite(v) && v >= 0 ? Math.min(v, 1e6) : null; };
const has = v => v !== undefined && v !== null && v !== '';
// Keeps only what the activity knows about, so odd data can't reach the page.
function clean(a, x, only) {
  const o = {}; if (!x || typeof x !== 'object') return o;
  if (spec(a).t.some(t => t[0] === x.type)) o.type = x.type;
  for (const f of only ? fields(a, o.type) : all(a)) {
    const v = x[f.k];
    if (f.t === 'pair') { const n = has(v) ? pos(v) : null, d = has(x[f.k + 'A']) ? pos(x[f.k + 'A']) : null; if (n !== null) o[f.k] = n; if (d !== null) o[f.k + 'A'] = d; }
    else if (!has(v)) continue;
    else if (f.t === 'pick') { if (f.o.includes(v)) o[f.k] = v; }
    else if (f.t === 'text') { const s = String(v).trim().slice(0, 60); if (s) o[f.k] = s; }
    else if (pos(v) !== null) o[f.k] = pos(v);
  }
  return o;
}
function check(a, x, mins) {
  for (const f of fields(a, x.type)) {
    const v = x[f.k], d = x[f.k + 'A'];
    if (!isText(f) && ((has(v) && !(+v >= 0)) || (has(d) && !(+d >= 0)))) return `${f.l} can’t be negative.`;
    if (f.t === 'pair' && has(v) && has(d) && +v > +d) return `${f.l}: “${f.o[0]}” can’t be more than “${f.o[1]}”.`;
    if (f.t === 'min' && has(v) && mins > 0 && +v > mins) return `${f.l} can’t be longer than the whole session.`;
  }
  return '';
}
// When repeating a session, keep the setting but not the result or the numbers.
const carry = (a, x = {}) => { const o = { type: x.type }; for (const f of all(a)) if (f.k === 'par' || (isText(f) && !['result', 'score', 'trick', 'skill', 'snow', 'sky', 'hardest', 'grade'].includes(f.k))) o[f.k] = x[f.k]; return clean(a, o); };
const base = w => w.x?.moving > 0 && all(w.act).some(f => f.k === 'moving' && f.t === 'min') ? Math.min(w.x.moving, w.mins) : w.mins;

// ---- formatting. F carries the page's number and unit helpers.
const show = (f, v, F) => f.t === 'el' || f.t === 'alt' ? `${F.n1(F.el(v), v < 10 ? 1 : 0)} ${F.eu()}` : f.t === 'sp' ? `${F.n1(F.di(v))} ${F.su()}` : f.t === 'km' ? `${F.n1(F.di(v), 2)} ${F.dun()}` : f.t === 'wt' ? `${F.n1(F.wt(v))} ${F.wu()}` : f.t === 'min' ? F.dur(v) : f.t === 'm' ? `${F.n1(v)}${f.o ? ' ' + f.o : ''}` : F.n1(v);
const conv = (f, v, F) => f.t === 'el' || f.t === 'alt' ? F.el(v) : f.t === 'sp' || f.t === 'km' ? F.di(v) : f.t === 'wt' ? F.wt(v) : v;
const pct = (a, b) => Math.round(a / b * 100) + '%', one = l => l.toLowerCase().replace('rbis', 'RBIs');
function line(w, F) {
  const x = w.x || {}, o = []; if (x.result) o.push(x.result + (has(x.us) && has(x.them) ? ` ${x.us}–${x.them}` : '')); else if (has(x.us) && has(x.them)) o.push(`Score ${x.us}–${x.them}`);
  if (has(x.strokes) && has(x.par)) { const d = x.strokes - x.par; o.push(d ? `${Math.abs(d)} ${d > 0 ? 'over' : 'under'} par` : 'Level par'); }
  for (const f of all(w.act)) { const v = x[f.k], d = x[f.k + 'A'];
    if (['result', 'us', 'them', 'par'].includes(f.k)) continue;
    if (f.t === 'pair') { if (has(v) && d > 0) o.push(`${one(f.l)} ${F.n1(v)}/${F.n1(d)} (${pct(v, d)})`); else if (has(v)) o.push(`${F.n1(v)} ${one(f.l)} ${f.o[0]}`); else if (has(d)) o.push(`${F.n1(d)} ${one(f.l)} ${f.o[1]}`); continue; }
    if (!has(v)) continue; if (isText(f)) { o.push(f.k === 'place' ? 'at ' + v : f.t === 'text' ? `${one(f.l).replace('?', '')}: ${v}` : ['pos', 'court', 'set', 'style', 'pool', 'stroke'].includes(f.k) ? v : `${one(f.l)}: ${v}`); continue; }
    o.push(f.t === 'n' || f.t === 'lo' ? `${F.n1(v)} ${v === 1 ? one(f.l).replace(/(ss)?es$|s$/, m => m === 's' ? '' : m === 'sses' ? 'ss' : m === 'es' ? 'e' : m) : one(f.l)}` : `${one(f.l)} ${show(f, v, F)}`); }
  return o.map((s, i) => i ? s : s[0].toUpperCase() + s.slice(1)).join(' · ');
}
// ---- metrics: everything about an activity that can be charted, averaged or ranked
function metrics(a, F) {
  const M = [], s = spec(a), add = (id, l, get, fmt, e = {}) => M.push({ id, l, get, fmt, ...e }), n = v => F.n1(v);
  for (const f of all(a)) {
    if (isText(f) || f.k === 'par') continue;
    if (f.t === 'pair') { const lab = f.o[0] === 'won' ? f.l + ' won' : `${f.l} ${f.o[0]}`; add(f.k, lab, w => has(w.x?.[f.k]) ? w.x[f.k] : null, n, { sum: true });
      add(f.k + '%', lab + ', %', w => w.x?.[f.k + 'A'] > 0 && has(w.x[f.k]) ? w.x[f.k] / w.x[f.k + 'A'] * 100 : null, v => Math.round(v) + '%', { ratio: w => [w.x[f.k], w.x[f.k + 'A']], pct: true, won: f.o[0] === 'won' }); }
    else add(f.k, f.l, w => has(w.x?.[f.k]) ? conv(f, w.x[f.k], F) : null, v => f.t === 'el' || f.t === 'alt' ? `${F.n1(v, 0)} ${F.eu()}` : f.t === 'sp' ? `${F.n1(v)} ${F.su()}` : f.t === 'km' ? `${F.n1(v, 2)} ${F.dun()}` : f.t === 'wt' ? `${F.n1(v)} ${F.wu()}` : f.t === 'min' ? F.dur(v) : f.t === 'm' ? `${n(v)}${f.o ? ' ' + f.o : ''}` : n(v), { sum: ['n', 'lo', 'el', 'min'].includes(f.t), low: f.t === 'lo', w: f.w, flat: f.t === 'm' && !f.w });
  }
  const k = x => all(a).some(f => f.k === x), per = (id, l, x, y, fmt, e) => add(id, l, w => { const p = x(w), q = y(w); return p === null || !(q > 0) ? null : p / q; }, fmt, { der: true, ratio: w => [x(w), y(w)], ...e }), g = (x, c = v => v) => w => has(w.x?.[x]) ? c(w.x[x]) : null;
  if (k('par')) add('vspar', 'Against par', w => has(w.x?.strokes) && w.x.par > 0 ? w.x.strokes - w.x.par : null, v => v > 0 ? '+' + n(v) : n(v), { low: true, der: true });
  if (k('us')) add('margin', 'Winning margin', w => has(w.x?.us) && has(w.x.them) ? w.x.us - w.x.them : null, v => v > 0 ? '+' + n(v) : n(v), { der: true });
  if (k('tov') && k('ast')) per('at', 'Assists per turnover', g('ast'), g('tov'), n);
  if (k('pts') && k('games')) per('ppg', 'Points per game', g('pts'), w => w.x?.gamesA || (cls(a, w.x?.type) === 'g' ? 1 : 0), n);
  if (k('runs') && k('vert')) { per('vpr', 'Drop per run', g('vert', F.el), g('runs'), v => `${F.n1(v, 0)} ${F.eu()}`); per('rph', 'Runs per hour', g('runs'), w => w.mins / 60, n); }
  if (k('runs') && k('balls')) per('sr', 'Strike rate', g('runs', v => v * 100), g('balls'), n);
  if (k('jumps') && a === 'Jump rope') per('jpm', 'Jumps per minute', g('jumps'), w => w.mins, v => F.n1(v, 0));
  if (k('floors')) per('fpm', 'Floors per minute', g('floors'), w => w.mins, n);
  if (all(a).some(f => f.k === 'moving' && f.t === 'min')) add('mv%', 'Share of time moving', w => w.x?.moving > 0 ? Math.min(100, w.x.moving / w.mins * 100) : null, v => Math.round(v) + '%', { ratio: w => [Math.min(w.x.moving, w.mins), w.mins], pct: true, der: true });
  add('dist', 'Distance', w => w.dist ? F.di(w.dist) : null, v => `${F.n1(v, 2)} ${F.dun()}`, { sum: true });
  if (s.rate) add('rate', s.rate === 'speed' ? 'Average speed' : 'Average pace', w => w.dist ? F.rate(w) : null, v => F.rateText(a, v), { low: s.rate !== 'speed', der: true, tick: s.rate === 'speed' ? null : F.pace });
  if (k('elev')) per('epk', 'Climb per ' + F.dun(), g('elev', F.el), w => F.di(w.dist), v => `${F.n1(v, 0)} ${F.eu()}`);
  add('mins', 'Minutes', w => w.mins, F.dur, { sum: true, std: true }); add('effort', 'Effort', w => w.effort, v => n(v) + '/10', { std: true, flat: true }); add('feel', 'How it felt', w => w.feel + 1, v => n(v) + '/5', { std: true, flat: true });
  return M;
}
// Pools made and tried across sessions, so one short session can't swing a percentage.
const avg = (m, l) => { const r = l.filter(w => m.get(w) !== null); if (!r.length) return null; if (m.ratio) { let a = 0, b = 0; for (const w of r) { const [p, q] = m.ratio(w); a += p; b += q; } return b ? a / b * (m.pct ? 100 : 1) : null; } return r.reduce((t, w) => t + m.get(w), 0) / r.length; };
function record(l) { const r = { w: 0, l: 0, d: 0 }; for (const w of l) { const x = w.x || {}, A = ['games', 'bouts'].find(k => x[k + 'A'] > 0 && has(x[k]) && all(w.act).some(f => f.k === k && f.o[0] === 'won')); if (x.result) r[x.result === 'Won' ? 'w' : x.result === 'Lost' ? 'l' : 'd']++; else if (A) { r.w += x[A]; r.l += x[A + 'A'] - x[A]; } } r.n = r.w + r.l + r.d; return r; }
// ---- insights. l is one activity's sessions, oldest first. Each needs enough sessions before it speaks.
function insights(l, a, F) {
  const out = [], n = l.length, M = metrics(a, F), low = F.low(a), say = (p, t, d) => out.push({ p, t, d }), T = F.today, days = (x, y) => F.days(x, y); if (!n) return out;
  // recent form
  const form = []; for (const m of M) { if (m.w || m.flat || m.id === 'mins' || m.id === 'effort' || m.id === 'dist') continue; let r = l.filter(w => m.get(w) !== null), kind = ''; if (!m.pct) { const by = {}; r.forEach(w => (by[w.x?.type || ''] ??= []).push(w)); [kind, r] = Object.entries(by).sort((x, y) => y[1].length - x[1].length)[0] || ['', []]; if (Object.keys(by).length < 2) kind = ''; } if (r.length < 6) continue; const c = Math.min(5, Math.floor(r.length / 2)), x = avg(m, r.slice(-c)), y = avg(m, r.slice(0, -c)), diff = m.pct ? Math.abs(x - y) / 40 : Math.abs(x - y) / (Math.abs(y) || 1); if (m.pct ? Math.abs(x - y) >= 4 : diff >= .1) form.push({ kind, diff, m, x, y, c, good: x > y !== !!m.low }); }
  form.sort((x, y) => y.diff - x.diff).slice(0, 3).forEach(({ kind, m, x, y, c, good }) => say(good ? 8 : 6, `${m.l.replace(', %', '')} ${x > y ? 'up' : 'down'}`, `${m.fmt(x)} on average in your last ${c}${kind ? ' ' + kind.toLowerCase() + ' sessions' : ''}, ${x > y ? 'up' : 'down'} from ${m.fmt(y)} before that.${m.low ? ' Lower is better here.' : ''}`));
  // new bests
  let bestN = 0; for (const m of M) { if (bestN > 1 || m.w || m.flat || m.std || m.pct || m.id === 'at') continue; const r = l.filter(w => m.get(w) !== null); if (r.length < 4) continue; const v = r.map(m.get), z = m.low ? Math.min(...v) : Math.max(...v), i = v.indexOf(z), rest = v.filter((_, j) => j !== i); if (days(r[i].date, T) < 14 && i > 1 && z > 0 && z !== (m.low ? Math.min(...rest) : Math.max(...rest)) && ++bestN) say(9, `New best: ${m.l.toLowerCase()}`, `${m.fmt(z)}, ${F.when(r[i].date)}.`); }
  // what goes with winning, or with a better headline number
  const won = l.filter(w => record([w]).n), cuts = [['kind of session', w => w.x?.type]]; for (const f of all(a)) if (f.t === 'pick' && f.k !== 'result') cuts.push([f.l.toLowerCase(), w => w.x?.[f.k]]); cuts.push(['place', w => w.x?.place], ['time of day', w => F.tod[w.tod]]);
  const split = []; for (const [name, get] of cuts) for (const o of new Set(l.map(get).filter(Boolean))) {
    const A = won.filter(w => get(w) === o), B = won.filter(w => get(w) && get(w) !== o); if (A.length >= 3 && B.length >= 3) { const p = record(A), q = record(B), d = p.w / p.n - q.w / q.n; if (d >= .2) split.push({ d: d + .3, t: `You win more: ${o}`, x: `${pct(p.w, p.n)} of ${p.n} won, against ${pct(q.w, q.n)} of ${q.n} for any other ${name}.` }); }
    for (const m of M.filter(m => m.pct && !m.der && !m.won || m.id === spec(a).main || m.id === 'vspar' || m.id === 'rate')) { const P = l.filter(w => get(w) === o && m.get(w) !== null), Q = l.filter(w => get(w) && get(w) !== o && m.get(w) !== null); if (P.length < 3 || Q.length < 3) continue; const x = avg(m, P), y = avg(m, Q), d = m.pct ? (x - y) / 40 : (x - y) / (Math.abs(y) || 1), g = m.low ? -d : d; if (g >= .15) split.push({ d: g, t: `Better ${m.l.replace(', %', '').toLowerCase()}: ${o}`, x: `${m.fmt(x)} on average, against ${m.fmt(y)} for any other ${name}.` }); } }
  const used = new Set(); split.sort((x, y) => y.d - x.d).filter(s => { const k = s.t.split(': ')[0]; return !used.has(k) && used.add(k); }).slice(0, 3).forEach(s => say(7, s.t, s.x));
  // practice before playing
  const prac = l.filter(w => 'ps'.includes(cls(a, w.x?.type) || '-')), W = won.map(w => [w, prac.some(p => { const d = days(p.date, w.date); return d > 0 && d <= 7; })]), Y = W.filter(x => x[1]).map(x => x[0]), N = W.filter(x => !x[1]).map(x => x[0]);
  if (Y.length >= 3 && N.length >= 3) { const y = record(Y), z = record(N); if (Math.abs(y.w / y.n - z.w / z.n) >= .15) say(8, y.w / y.n > z.w / z.n ? 'Practice goes with winning' : 'Fresh legs go with winning', `You won ${pct(y.w, y.n)} when you’d practiced in the week before, and ${pct(z.w, z.n)} when you hadn’t.`); }
  // streak
  const rs = l.filter(w => w.x?.result); if (rs.length >= 3) { const z = rs.at(-1).x.result; let c = 0; for (let i = rs.length - 1; i >= 0 && rs[i].x.result === z; i--) c++; if (c >= 3 && z !== 'Drew') say(z === 'Won' ? 9 : 4, z === 'Won' ? `${c} wins in a row` : `${c} losses in a row`, z === 'Won' ? 'Keep it going.' : 'The next one can end it.'); }
  // hardest kind of session
  const by = {}; for (const w of l) if (w.x?.type) (by[w.x.type] ??= []).push(w); const E = Object.entries(by).filter(e => e[1].length >= 2).map(([t, r]) => [t, r.reduce((s, w) => s + w.effort, 0) / r.length]).sort((x, y) => y[1] - x[1]);
  if (E.length > 1 && E[0][1] - E.at(-1)[1] >= 1) say(5, `Hardest on you: ${E[0][0]}`, `Effort ${F.n1(E[0][1])}/10 on average, against ${F.n1(E.at(-1)[1])}/10 for ${E.at(-1)[0]}.`);
  // big totals in plain terms
  const tot = k => l.reduce((s, w) => s + (+w.x?.[k] || 0), 0), V = tot('vert') || tot('elev'); if (V >= 1000 && n > 1) say(5, V >= 8849 ? `${F.n1(V / 8849)} Everests ${tot('vert') ? 'of vertical' : 'climbed'}` : `${F.n1(V / 330)} Eiffel Towers ${tot('vert') ? 'of vertical' : 'climbed'}`, `${F.n1(F.el(V), 0)} ${F.eu()} in total across ${n} sessions.`);
  const mv = M.find(m => m.id === 'mv%'), mz = mv && avg(mv, l); if (mz && l.filter(w => mv.get(w) !== null).length > 1) say(4, `Moving ${Math.round(mz)}% of the time`, a === 'Skiing' || a === 'Snowboarding' ? 'The rest is lifts, lines and breaks.' : 'The rest is breaks and waiting.');
  // rhythm
  if (n >= 4) { const span = days(l[0].date, l.at(-1).date); if (span > 0) { const gap = span / (n - 1); say(3, gap < 1.5 ? 'Nearly every day' : `About every ${F.n1(gap, 0)} days`, `That’s how often you’ve logged ${low}, over ${F.n1(n, 0)} sessions.`); } const wd = Array(7).fill(0); l.forEach(w => wd[F.weekday(w.date)]++); const z = Math.max(...wd); if (n >= 6 && z / n >= .4) say(3, `Mostly on ${F.dayName(wd.indexOf(z))}s`, `${z} of your ${n} sessions.`); }
  const since = days(l.at(-1).date, T); if (since >= 21 && n >= 3) say(2, `${since} days since the last one`, `You last logged ${low} ${F.when(l.at(-1).date)}.`);
  return out.sort((x, y) => y.p - x.p).slice(0, 8);
}
// Distance from lengths and pool size, when no distance was typed.
const poolKm = x => { const m = /^(\d+) (m|yd)$/.exec(x?.pool || ''); return m && x.laps > 0 ? x.laps * m[1] * (m[2] === 'yd' ? .0009144 : .001) : 0; };
window.sports = { S, spec, cls, all, fields, clean, check, carry, base, line, metrics, avg, record, insights, poolKm, main: a => spec(a).main, rate: a => spec(a).rate || '' };
}
