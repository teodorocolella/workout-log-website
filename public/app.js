{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KIND={strength:'Strength',cardio:'Cardio',sport:'Sport',mobility:'Mobility'};
// Each activity: name|muscles|1 if it has a distance. Names are saved with workouts, so never rename one.
const ACT=Object.fromEntries(Object.entries({
strength:['Weights','Bodyweight|Chest,Triceps,Core,Upper back'],
cardio:['Run|Quads,Hamstrings,Calves,Glutes|1','Ride|Quads,Glutes,Calves|1','Swim|Shoulders,Upper back,Core|1','Walk|Calves,Glutes|1','Hike|Quads,Glutes,Calves|1','Row|Upper back,Quads,Biceps|1','Elliptical|Quads,Glutes|1','Stairs|Quads,Glutes,Calves','Jump rope|Calves,Shoulders','HIIT|Quads,Core,Shoulders','Nordic ski|Quads,Upper back,Triceps,Core|1'],
sport:['Basketball|Quads,Calves,Glutes,Core','Soccer|Quads,Hamstrings,Calves,Core','Tennis|Shoulders,Forearms,Quads,Calves','Skiing|Quads,Glutes,Core','Snowboarding|Quads,Calves,Core','Volleyball|Shoulders,Quads,Calves','Baseball|Shoulders,Forearms,Core','Softball|Shoulders,Forearms,Core','Football|Quads,Glutes,Shoulders,Core','Flag football|Quads,Hamstrings,Calves','Hockey|Quads,Glutes,Core','Field hockey|Quads,Hamstrings,Lower back','Lacrosse|Shoulders,Quads,Calves,Core','Rugby|Quads,Glutes,Shoulders,Traps','Golf|Core,Lower back,Forearms','Pickleball|Quads,Calves,Forearms','Badminton|Shoulders,Forearms,Calves','Table tennis|Forearms,Shoulders','Squash|Quads,Calves,Forearms','Cricket|Shoulders,Forearms,Core','Ultimate|Quads,Hamstrings,Calves','Boxing|Shoulders,Triceps,Core','Martial arts|Core,Quads,Shoulders','Wrestling|Upper back,Core,Forearms,Quads','Climb|Forearms,Upper back,Biceps','Skating|Quads,Glutes,Calves','Skateboarding|Quads,Calves,Core','Surfing|Shoulders,Upper back,Core','Paddling|Shoulders,Upper back,Core|1','Gymnastics|Core,Shoulders,Triceps','Dance|Calves,Quads,Core','Sport|Quads,Calves,Core','Other'],
mobility:['Yoga|Core,Lower back,Hamstrings','Pilates|Core,Glutes','Stretch']}).flatMap(([k,a])=>a.map(s=>{const[n,m,d]=s.split('|');return[n,[k,m?m.split(','):[],+d||0]]})));
const BW='Bodyweight',low=a=>a=='HIIT'?a:a.toLowerCase(),label=a=>a=='Sport'?'Another sport':a;
const MUS=['Chest','Shoulders','Biceps','Triceps','Forearms','Core','Traps','Upper back','Lower back','Glutes','Quads','Hamstrings','Calves'];
const EX={'Bench press':[0,1,3],'Incline bench press':[0,1,3],'Dumbbell press':[0,1,3],'Push-up':[0,3,5],'Chest fly':[0],'Dip':[0,3],'Overhead press':[1,3],'Lateral raise':[1],'Face pull':[1,6],'Pull-up':[7,2,4],'Chin-up':[7,2],'Lat pulldown':[7,2],'Barbell row':[7,2,8],'Dumbbell row':[7,2],'Seated row':[7,2],'Shrug':[6],'Bicep curl':[2],'Hammer curl':[2,4],'Tricep pushdown':[3],'Tricep extension':[3],'Squat':[10,9,5],'Front squat':[10,5],'Goblet squat':[10,9],'Leg press':[10,9],'Leg extension':[10],'Leg curl':[11],'Lunge':[10,9,11],'Bulgarian split squat':[10,9],'Deadlift':[8,9,11,6],'Romanian deadlift':[11,9,8],'Hip thrust':[9,11],'Kettlebell swing':[9,11,8],'Calf raise':[12],'Plank':[5],'Crunch':[5],'Hanging leg raise':[5,4],'Russian twist':[5],'Knee push-up':[0,3,1],'Incline push-up':[0,3,1],'Decline push-up':[0,1,3],'Diamond push-up':[3,0,1],'Pike push-up':[1,3,0],'Handstand push-up':[1,3,6],'Inverted row':[7,2,4],'Sit-up':[5],'Leg raise':[5],'Mountain climber':[5,1,10],'Burpee':[0,10,5,1],'Jump squat':[10,9,12],'Pistol squat':[10,9],'Step-up':[10,9,11],'Glute bridge':[9,11],'Nordic curl':[11,9],'Superman':[8,9],'Side plank':[5,9],'Wall sit':[10,9]};
const EXL=Object.fromEntries(Object.entries(EX).map(([k,v])=>[k.toLowerCase(),v.map(i=>MUS[i])]));
const TOD={am:'Morning',mid:'Midday',pm:'Afternoon',eve:'Evening'},DIST=Object.keys(ACT).filter(a=>ACT[a][2]);
const FEEL=['Rough','Flat','OK','Good','Great'],EFF=['','Very easy','Easy','Light','Comfortable','Moderate','Challenging','Hard','Very hard','Near max','All out'];
// dates
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),pd=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)},
add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),today=()=>iso(new Date()),mon=d=>add(d,-((d.getDay()+6)%7)),ago=s=>Math.round((pd(today())-pd(s))/864e5),
fmt=(s,o={day:'numeric',month:'short'})=>pd(s).toLocaleDateString(undefined,o),long=s=>fmt(s,{weekday:'long',day:'numeric',month:'long'}),when=n=>n<=0?'Today':n==1?'Yesterday':n+' days ago';
const n1=(x,d=1)=>(+x).toLocaleString(undefined,{maximumFractionDigits:d}),pl=(n,w)=>n1(n)+' '+w+(n==1?'':'s'),sum=(a,f)=>a.reduce((t,x)=>t+(f(x)||0),0);
const dur=m=>{m=Math.round(m);return m<60?m+' min':Math.floor(m/60).toLocaleString()+' h'+(m%60?' '+m%60+' min':'')};
// state
let RL={tpl:[],goal:[],body:[]},L=RL,refs={},rm='',ged=null;
const START=[['Push day',['Bench press','Overhead press','Tricep pushdown']],['Pull day',['Pull-up','Barbell row','Bicep curl']],['Leg day',['Squat','Romanian deadlift','Calf raise']]].map(([name,e],i)=>({id:'start'+i,name,act:'Weights',mins:60,mus:[],ex:e.map(n=>({n,s:3,r:10}))}));
let real=[],items=[],demo=false,loaded=false,coll=null,sref=null,setOk=false,cfg={goal:4,units:'m',color:document.documentElement.dataset.color},year=new Date().getFullYear(),sel=today(),shown=30,edit=null,muT=false,saving=false;
const wt=k=>cfg.units=='i'?k*2.20462:k,wu=()=>cfg.units=='i'?'lb':'kg',di=k=>cfg.units=='i'?k/1.609344:k,dun=()=>cfg.units=='i'?'mi':'km',r2=x=>Math.round(x*100)/100;
// Values are stored in kg and km. A field filled in by the page keeps its exact stored value in data-si;
// typing clears that, so switching units converts filled-in values but leaves a typed number alone.
const UN={wt:[['m','kg',1],['i','lb',2.20462]],di:[['m','km',1],['i','mi',1/1.609344]]},segs=()=>document.querySelectorAll('.seg');
const unit=k=>$('u-'+k).dataset.v||cfg.units,fac=k=>UN[$('u-'+k).dataset.t].find(u=>u[0]==unit(k))[2];
const setN=(el,si,k)=>{if(+si>0){el.dataset.si=si;el.value=r2(si*fac(k))}else{delete el.dataset.si;el.value=''}},getN=(el,k)=>el.dataset.si?+el.dataset.si:el.value.trim()===''?'':+el.value/fac(k);
const fieldsOf=k=>k=='ex'?[...$('exs').querySelectorAll('[data-k=w]')]:[$({dist:'dist',bw:'bwv',goal:'gv',body:'wv'}[k])];
function drawU(k){const s=$('u-'+k);s.innerHTML=UN[s.dataset.t].map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${unit(k)==v}">${t}</button>`).join('');if(k=='ex')$('exs').querySelectorAll('.wl').forEach(x=>x.textContent=unit(k)=='i'?'lb':'kg')}
function setU(k,v){const re=k=='bw'&&$('dlg').open;$('u-'+k).dataset.v=v||'';drawU(k);for(const el of fieldsOf(k))if(el.dataset.si)setN(el,el.dataset.si,k);if(re)sync()}
document.addEventListener('input',e=>{if(e.target.dataset?.si)delete e.target.dataset.si},true);
document.addEventListener('click',e=>{const b=e.target.closest('.seg button');if(b)setU(b.parentNode.id.slice(2),b.dataset.v)});
const vol=w=>sum(w.ex,e=>e.s*e.r*load(e,w)),kind=w=>(ACT[w.act]||ACT.Other)[0],col=w=>`var(--${kind(w)})`;
const pace=p=>{let s=Math.round(p*60);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const num=(v,lo=0,hi=1e5)=>{v=+v;return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):0};
const clean=(id,d)=>({id,date:/^\d{4}-\d\d-\d\d$/.test(d.date)?d.date:today(),act:ACT[d.act]?d.act:'Other',mins:num(d.mins,0,1440),effort:num(d.effort,1,10)||5,feel:num(d.feel,0,4)|0,dist:num(d.dist),bw:num(d.bw),ex:(Array.isArray(d.ex)?d.ex:[]).map(e=>({n:String(e.n||''),s:num(e.s),r:num(e.r),w:num(e.w)})),mus:(Array.isArray(d.mus)?d.mus:[]).filter(m=>MUS.includes(m)),tod:TOD[d.tod]?d.tod:'',note:String(d.note||''),at:num(d.at,0,1e15)});
const day=x=>/^\d{4}-\d\d-\d\d$/.test(x)?x:today();
const CL={tpl:(id,d)=>({...clean(id,{...d,ex:d.ex}),name:String(d.name||'Template')}),goal:(id,d)=>({id,k:['lift','dist','count','body'].includes(d.k)?d.k:'count',what:String(d.what||''),target:num(d.target),start:num(d.start),from:day(d.from),by:day(d.by)}),body:(id,d)=>({id,date:day(d.date),kg:num(d.kg)})};
const lsort={tpl:(a,b)=>a.name.localeCompare(b.name),goal:(a,b)=>a.by.localeCompare(b.by),body:(a,b)=>a.date.localeCompare(b.date)};
const sort=a=>a.sort((x,y)=>y.date.localeCompare(x.date)||y.at-x.at);
function sample(){let s=7;const R=()=>(s=s*16807%2147483647)/2147483647,o=[],T=new Date();
 for(let n=200;n>=0;n--){const d=add(T,-n),g=(200-n)/200,k=d.getDay(),p=n<7?1:.8;let w=null;const e=(n,s,r,w)=>({n,s,r,w:Math.round(w/2.5)*2.5});
 if(R()<p){if(k==1)w={act:'Weights',mins:55+R()*15,ex:[e('Bench press',4,8,50+g*22+R()*3),e('Overhead press',3,8,30+g*10+R()*2),e('Tricep pushdown',3,12,20+g*8)]};
 if(k==3)w={act:'Run',mins:0,dist:r2(4+g*4+R())};if(k==5)w={act:'Weights',mins:60+R()*15,ex:[e('Squat',4,6,60+g*38+R()*4),e('Romanian deadlift',3,8,50+g*25),e('Plank',3,45,0)]};
 if(k==6&&R()<.6)w={act:'Sport',mins:75,note:'Five-a-side with friends'};if(k==0&&R()<.55)w={act:'Yoga',mins:30};if(k==2&&n<100&&R()<.6)w={act:'Weights',mins:45,ex:[e('Barbell row',4,8,45+g*20),e('Bicep curl',3,10,10+g*6)]}}
 if(w){if(w.act=='Run')w.mins=w.dist*(6.3-g*.8+R()*.2);w.mins=Math.round(w.mins);w.mus=auto(w.act,w.ex||[]);o.push(clean('s'+n,{date:iso(d),effort:4+Math.floor(R()*5),tod:w.act=='Run'?(R()<.6?'am':'eve'):w.act=='Weights'?(R()<.75?'eve':'mid'):'am',feel:0,at:n,...w}))}}
 o.forEach(w=>w.feel=Math.min(4,Math.floor((w.tod=='am'?2.3:1.4)+R()*2)));return sort(o)}
const sampleL=()=>{const T=new Date(),D=n=>iso(add(T,n));return{tpl:[],goal:[CL.goal('g1',{k:'lift',what:'Bench press',target:85,start:60,from:D(-90),by:D(60)}),CL.goal('g2',{k:'dist',what:'Run',target:10,start:6,from:D(-80),by:D(5)}),CL.goal('g3',{k:'count',target:40,from:D(-60),by:D(20)})],body:[...Array(14)].map((_,i)=>CL.body('b'+i,{date:D((i-13)*8),kg:r2(76.4-i*.13+Math.sin(i*2)*.4)}))}};
// What the site knows about an exercise: what you taught it, then the built-in list, then the coach.
function know(n){const k=n.trim().toLowerCase(),t=cfg.know?.[k];if(t)return{m:t.m,b:t.b,hold:t.h,opt:false,own:true};const b=brain(k),m=EXL[k]||b?.m;return m?{m,b:b?.b||0,hold:!!b?.hold,opt:!!b?.opt}:null}
const share=(n,act)=>{const k=know(n);return k&&!k.hold&&(act==BW||!k.opt)?k.b:0},adds=(n,act)=>share(n,act)>0&&!know(n).opt,load=(e,w)=>e.w+(!e.w||adds(e.n,w.act)?(w.bw||0)*share(e.n,w.act):0),isHold=n=>!!know(n)?.hold;
function auto(act,ex){const m=ex.flatMap(e=>e.n.trim()&&know(e.n)?.m||[]);return [...new Set([...(act==BW&&m.length?[]:(ACT[act]||[,[]])[1]),...m])]}
const key=o=>Object.entries(o).map(([k,v])=>`<span><i class="sw" style="background:var(--${k})"></i>${v}</span>`).join('');
$('key').innerHTML=$('wkey').innerHTML=key(KIND);
$('hk').innerHTML='<span>Minutes a day</span>'+[['mute','None'],['h1','Under 30'],['h2','30–59'],['h3','60–89'],['h4','90+']].map(([k,v])=>`<span><i class="sw" style="background:var(--${k})"></i>${v}</span>`).join('');
// drawing
function hero(){const m=iso(mon(new Date())),wk=items.filter(w=>w.date>=m&&w.date<=today()).reverse(),n=wk.length,g=cfg.goal;
 $('goal').textContent=g;$('less').disabled=g<2||demo||!setOk;$('more').disabled=g>13||demo||!setOk;
 if(loaded||demo){$('head').textContent=!items.length?'Load the bar':n>=g?`Goal hit: ${pl(n,'workout')} this week`:`${n} of ${g} workouts this week`;
 $('sub').textContent=!items.length?'Log a workout after you finish and it goes on as a plate.':n?`${dur(sum(wk,w=>w.mins))} so far. Longer workouts make bigger plates.`:'A fresh bar. Your first workout this week adds a plate.'}
 $('demo').hidden=demo||!loaded||items.length>0;
 const W=$('bar').clientWidth,c=W/2,y=138,gr=Math.min(130,W*.15),N=Math.max(n,g),t=Math.min(46,(W/2-gr-34)/N-4),end=gr+14+N*(t+4)+18;
 let s=`<rect y="286" width="${W}" height="14" fill="var(--floor)"/>`;
 for(const k of[-1,1])s+=`<g fill="var(--floor)"><rect x="${c+k*gr*.62-7}" y="104" width="14" height="184"/><path d="M${c+k*gr*.62-17} 126v22q0 6 6 6h22q6 0 6-6v-22h-6v14h-22v-14z"/><rect x="${c+k*gr*.62-30}" y="278" width="60" height="10" rx="3"/></g>`;
 s+=`<rect x="${c-gr}" y="${y-5}" width="${gr*2}" height="10" fill="var(--steel)"/><rect x="${c-gr}" y="${y-5}" width="${gr*2}" height="3" fill="#fff" opacity=".45"/>`;
 for(const k of[-1,1]){const X=(o,w)=>k>0?c+o:c-o-w;s+=`<rect x="${X(gr,end-gr)}" y="${y-9}" width="${end-gr}" height="18" rx="3" fill="var(--steel)"/><rect x="${X(gr,end-gr)}" y="${y-9}" width="${end-gr}" height="5" rx="2" fill="#fff" opacity=".4"/><rect x="${X(gr,10)}" y="${y-17}" width="10" height="34" rx="3" fill="var(--floor)"/>`;
 for(let i=0;i<N;i++){const w=wk[i],x=X(gr+14+i*(t+4),t),h=w?Math.min(126,58+w.mins*.75):88;
 if(!w){s+=`<rect x="${x+1}" y="${y-h}" width="${t-2}" height="${h*2}" rx="7" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 5" opacity=".45"/>`;continue}
 s+=`<g data-id="${esc(w.id)}" data-tip="${esc(w.act+', '+dur(w.mins)+'\n'+long(w.date))}" ${k>0?`tabindex="0" role="button" aria-label="${esc(w.act+', '+dur(w.mins)+', '+long(w.date))}"`:'aria-hidden="true"'}><rect x="${x}" y="${y-h}" width="${t}" height="${h*2}" rx="7" fill="${col(w)}"/><rect x="${x}" y="${y-h}" width="${t*.28}" height="${h*2}" rx="7" fill="#fff" opacity=".2"/><rect x="${x+t*.72}" y="${y-h}" width="${t*.28}" height="${h*2}" rx="7" fill="#000" opacity=".16"/>${t>21?`<text transform="translate(${x+t/2} ${y}) rotate(${k*90})" text-anchor="middle" dy=".35em" font-weight="700" font-size="${Math.min(17,t*.5,k<0?(h*2-14)/(w.act.length*.58):99)}" fill="${kind(w)=='sport'?'var(--deep)':'#fff'}">${k<0?w.act:w.mins+' min'}</text>`:''}</g>`}}
 $('bar').innerHTML=s}
function heat(){const by={};items.forEach(w=>(by[w.date]??=[]).push(w));const a=new Date(year,0,1),st=mon(a),T=today(),W=$('hs').clientWidth,c=Math.max(13,Math.min(20,(W-34)/54-3)),p=c+3;let s='',n=0,days=0,lm=-1,cols=0;
 for(let d=a;d.getFullYear()==year;d=add(d,1)){const q=Math.round((d-st)/864e5),x=34+Math.floor(q/7)*p,y=22+q%7*p,i=iso(d),l=by[i]||[],m=sum(l,w=>w.mins);cols=x;n+=l.length;days+=l.length>0;
 if(d.getMonth()!=lm){lm=d.getMonth();s+=`<text x="${x}" y="13">${d.toLocaleDateString(undefined,{month:'short'})}</text>`}
 const f=!l.length?'mute':m<30?'h1':m<60?'h2':m<90?'h3':'h4';
 s+=i>T?`<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="3" fill="var(--mute)" opacity=".4"/>`:`<rect data-d="${i}" data-tip="${esc(long(i)+'\n'+(l.length?l.map(w=>w.act).join(', ')+', '+dur(m):'No workout'))}" x="${x}" y="${y}" width="${c}" height="${c}" rx="3" fill="var(--${f})"${i==sel?' stroke="var(--ink)" stroke-width="2.5"':''}/>`}
 [['Mon',0],['Wed',2],['Fri',4]].forEach(([t,r])=>s+=`<text x="0" y="${22+r*p+c*.8}">${t}</text>`);
 const h=$('heat');h.setAttribute('width',cols+p+2);h.setAttribute('height',24+7*p);h.innerHTML=s;$('yy').textContent=year;$('yf').disabled=year>=new Date().getFullYear();
 $('yh').textContent=n?`${pl(n,'workout')} in ${year}`:`Your ${year}`;$('yt').textContent=n?`Active on ${pl(days,'day')}. Pick any day to see it or fill in one you missed.`:'Pick any past day to fill in a workout.';
 const l=by[sel]||[];$('day').innerHTML=`<div class="row apart"><h3>${long(sel)}</h3><button data-add="${sel}">Add for this day</button></div>`+(l.length?'<div style="margin-top:12px">'+l.map(card).join('')+'</div>':'<p class="soft">Nothing logged.</p>')}
function detail(w){return [dur(w.mins),w.dist&&`${n1(di(w.dist),2)} ${dun()} at ${pace(w.mins/di(w.dist))} /${dun()}`,`effort ${w.effort}/10`,'felt '+FEEL[w.feel].toLowerCase()].filter(Boolean).join(', ')}
function card(w){return `<div class="w"><i style="background:${col(w)}"></i><div><h3>${w.act} <span class="soft" style="font-weight:400">${fmt(w.date,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span></h3><p>${detail(w)}</p>${w.ex.length?`<p>${w.ex.map(e=>`${esc(e.n)} ${e.s}×${e.r}${isHold(e.n)?' s':''}${e.w?(adds(e.n,w.act)?' with ':' at ')+n1(wt(e.w))+' '+wu()+(adds(e.n,w.act)?' added':''):load(e,w)?` at about ${n1(wt(load(e,w)),0)} ${wu()}`:''}`).join(' · ')}</p>${w.bw?`<p class="soft">Body weight ${n1(wt(w.bw))} ${wu()}</p>`:''}`:''}${w.note?`<p class="soft">${esc(w.note)}</p>`:''}</div>${demo?'':`<div class="act"><button class="link" data-edit="${esc(w.id)}">Edit</button><button class="link" data-del="${esc(w.id)}">Delete</button></div>`}</div>`}
// The figure is one half, mirrored. Each entry is a muscle and the shapes that draw it.
const SK='M100 48L110 48C110 60 112 64 122 67C139 70 150 77 153 92C156 104 157 112 159 124C164 138 168 152 170 170L173 196C178 206 179 218 175 227C171 232 165 227 164 217L160 198C153 184 148 166 146 148C143 136 141 126 139.5 117C139 130 134 142 130.5 154C129 164 133 176 137 190C142 214 143 244 136 276C133.5 290 135 300 137 312C139 332 134 352 127 378C127 386 133 393 136 400C132 406 115 406 112 400C113 388 114 380 113 370C107 346 106 326 110 306C109 290 104 250 101 212L100 212Z';
const FR=[
['Traps','M111 57C114 63 118 66 127 69L112 72C110 67 110 62 111 57Z'],
['Front delts','M127 71C137 72 143 78 144 88C144 96 141 103 138 107C134 99 128 92 122 84C122 78 123 74 127 71Z'],
['Side delts','M137 72C146 75 151 83 152 94C154 104 154 110 153 116C148 113 143 110 140 108C144 100 147 92 146 86C144 79 141 75 137 72Z'],
['Upper chest','M101.5 76L120 75C122 84 128 94 134 101C124 96 112 91 101.5 90Z'],
['Lower chest','M101.5 92C113 93 125 98 135 104C136 112 130 120 120 121C112 122 105 120 101.5 116Z'],
['Biceps','M141 111C146 113 150 116 154 119C158 130 159 140 158 148C155 152 151 152 149 149C145 138 142 125 141 111Z'],
['Forearms','M160 148C166 158 169 176 170 194L166 194.500C164 178 161 163 158 153Z','M149 153C152 155 154 155 156 154C159 166 162 180 164 195L161 195.500C154 182 150 168 149 153Z'],
['Obliques','M119 124L134 113L133 121L119 132Z','M119 134L133 123L131 133L119 142Z','M119 144L130 135L128 146L119 152Z','M119 154L128 148C127 162 130 173 134 184C127 187 121 192 117 199C119 184 119 168 119 154Z'],
['Abs','M101.5 119Q108 123 115 123Q117 130 116.5 138L101.5 137Z','M101.5 139L116.5 140L116.5 154L101.5 154Z','M101.5 156L116.5 156L116 172L101.5 172Z','M101.5 174L116 174C115 188 109 200 101.5 209Z'],
['Hip flexors','M117 202C122 196 129 190 135 187C137 194 138 200 138 206C131 204 124 204 117 208Z'],
['Quads','M119 210C125 207 130 212 131 222C133 244 130 266 124 282C118 272 115 246 117 222Z','M133 208L139 208C142 236 140 262 134 286C131 290 128 290 126 284C132 264 135 238 133 208Z','M115.5 240C116 258 118 272 122 285C122 295 115 297 112 288C110 274 111 256 115.5 240Z'],
['Inner thighs','M102.5 213C109 210 113 208 116 206C114 222 113 234 112 246C110 254 109 262 108 268C105 250 103 232 102.5 213Z'],
['Shins','M122 312C126 310 130 312 130.5 320C130 340 126 358 121 374C118 356 118 332 122 312Z'],
['Calves','M133 312C138 328 135 346 128 364C131 346 132 328 133 312Z','M113 310C117 318 117.5 336 117.5 356C110 342 108 324 113 310Z']];
const BK=[
['Traps','M101.5 52L109 52C110 62 114 66 128 70L137 73C126 78 116 82 110 90L101.5 96Z'],
['Mid back','M101.5 98L111 92C117 96 120 102 121 110C118 122 110 134 101.5 148Z','M114 88C120 84 126 82 130 82C132 88 133 92 134 95C132 101 129 105 124 108C122 100 119 94 114 88Z'],
['Rear delts','M131 79C138 73 147 77 150 88C151 94 151 99 149 102C143 102 138 98 135 92C134 87 133 83 131 79Z'],
['Side delts','M147 76C153 83 156 98 155 114C153 111 151 107 150.5 103C153 94 151 84 147 76Z'],
['Lats','M124 111C130 107 134 101 136 97C138 104 139 110 139 116C137 132 132 146 129 156C122 158 114 164 110 170C107 160 108 148 112 138C118 128 122 120 124 111Z'],
['Lower back','M101.5 152C104 149 106 146 108 144C105 156 107 166 110 174L116 186C111 184 106 183 101.5 183Z'],
['Obliques','M129.5 158C129 168 132 177 135 185C128 183 120 180 112.5 173C116 166 122 161 129.5 158Z'],
['Side glutes','M118 187C124 183 131 186 136 190C139 197 140 204 140 211C132 205 124 198 118 187Z'],
['Glutes','M101.5 186C108 185 113 187 116 189C121 200 130 206 139 213C139 224 130 232 120 231C110 231 103 226 101.5 218Z'],
['Triceps','M139.5 112C141 105 145 104 147 107C150 122 152 134 151 147C147 142 142 128 139.5 112Z','M149 107C153 112 157 124 160 138C161 144 158 149 155 151C154 136 152 122 149 107Z'],
['Forearms','M149 152C152 154 154 155 156 155C159 168 162 182 163.5 195L161 196C154 183 150 168 149 152Z','M158.5 152C165 160 169 178 170 195L166 195C164 180 161 166 158.5 152Z'],
['Hamstrings','M124.5 234C131 233 136 230 140 224C142 246 140 266 135 288C132 292 129 288 128 282C127 266 125 250 124.5 234Z','M110 232L122.5 234C122.5 252 124 268 126 282C123 290 117 292 114 288C111 270 109 250 110 232Z'],
['Inner thighs','M102.5 225L108 231C108 246 109 258 111 272C106 258 103 242 102.5 225Z'],
['Calves','M112 302C117 296 121 298 122.5 304C123 322 122 336 118 348C111 340 107 322 112 302Z','M124.5 303C128 296 134 299 136 308C138 324 135 338 129 346C125 336 124 320 124.5 303Z','M118.5 350C121 342 122 338 123.5 334C125 340 127 346 128 350C126 362 123 370 121.5 379C117 370 116 360 118.5 350Z']];
const PART={'Upper chest':'Chest','Lower chest':'Chest','Front delts':'Shoulders','Side delts':'Shoulders','Rear delts':'Shoulders',Abs:'Core',Obliques:'Core','Hip flexors':'Core','Mid back':'Upper back',Lats:'Upper back','Side glutes':'Glutes','Inner thighs':'Quads',Shins:'Calves'},PARTS=[...new Set([...FR,...BK].map(x=>x[0]))];
const fig=(n,a,fill,t)=>{const h=`<path class="skin" d="${SK}"/>`+a.map(([m,...d])=>`<path class="mus" d="${d.join('')}" style="${fill(m)}"${t?` data-tip="${esc(t(m))}"`:''}/>`).join('');return `<svg viewBox="20 4 160 ${t?428:404}" role="img" aria-label="${n} of body"><path class="skin" d="M100 6C111 6 117 14 117 26L119 30Q119 36 116 37C114 48 107 54 100 54C93 54 86 48 84 37Q81 36 81 30L83 26C83 14 89 6 100 6Z"/>${h}<g transform="translate(200 0) scale(-1 1)">${h}</g>${t?`<text x="100" y="426" text-anchor="middle" font-size="14">${n}</text>`:''}</svg>`};
// How hard each workout hit each muscle, counted in hard sets. Later muscles in an exercise's list work less.
const POS=[1,.7,.5,.35],pos=i=>POS[i]??.3,hardness=x=>Math.pow(x/7,1.3),est=(e,w)=>load(e,w)*(1+Math.min(e.r,30)/30);
function strainOf(w,top){const out={},seen=new Set(),E=hardness(w.effort),add=(name,g,v)=>{if(!w.mus.includes(g))return;seen.add(g);for(const[p,k]of Object.entries(brain.split(name,g))){const o=out[p]??={v:0,by:{}};o.v+=v*k;o.by[name]=(o.by[name]||0)+v*k}};
 for(const e of w.ex){const k=know(e.n);if(!k)continue;const x=est(e,w),h=k.hold?Math.min(1.2,e.r/45):x&&top[e.n]?Math.max(.3,Math.pow(x/top[e.n],1.5)):.8;k.m.forEach((g,i)=>add(e.n,g,Math.min(e.s,12)*h*E*(k.own?.8:pos(i))))}
 const[kd,am]=ACT[w.act],t=Math.min(w.mins,150);if(kd!='strength')am.forEach((g,i)=>add(w.act,g,t/12*E*pos(i)*(kd=='mobility'?.4:1)));
 w.mus.filter(g=>!seen.has(g)).forEach(g=>add(w.act,g,Math.min(4,t/15)*E*(kd=='mobility'?.4:1)));return out}
// Strain fades evenly to nothing over seven days, and workouts in that week stack up.
const FADE=7,glow=x=>1-Math.exp(-x/3.5);
function strain(){const top={},r=Object.fromEntries(PARTS.map(p=>[p,{s:0,by:{},ago:null}]));items.forEach(w=>w.ex.forEach(e=>top[e.n]=Math.max(top[e.n]||0,est(e,w))));
 for(const w of items){const a=ago(w.date);if(a<0||a>=FADE)continue;const f=1-a/FADE;for(const[p,o]of Object.entries(strainOf(w,top))){const q=r[p];q.s=1-(1-q.s)*(1-glow(o.v)*f);q.ago=Math.min(q.ago??99,a);for(const n in o.by)q.by[n]=(q.by[n]||0)+o.by[n]*f}}
 return r}
function muscles(){const S=strain(),lit=p=>S[p].s>=.04,lev=s=>s<.3?'Light':s<.55?'Medium':s<.8?'High':'Very high',
 say=p=>lit(p)?`${lev(S[p].s)}, ${when(S[p].ago).toLowerCase()}`:'Rested',why=p=>Object.entries(S[p].by).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join(', '),
 fill=p=>{const s=lit(p)?S[p].s:0;return `fill:${s<.55?`color-mix(in oklab,var(--hot) ${Math.round(s/.55*100)}%,var(--off))`:`color-mix(in oklab,var(--glow) ${Math.round((s-.55)/.45*100)}%,var(--hot))`}${s>.55?`;filter:drop-shadow(0 0 ${r2((s-.55)*13)}px var(--glow))`:''}`},tip=p=>`${p}\n${say(p)}${lit(p)?'\n'+why(p):''}`;
 $('figs').innerHTML=fig('Front',FR,fill,tip)+fig('Back',BK,fill,tip);
 const on=PARTS.filter(lit).sort((a,b)=>S[b].s-S[a].s),off=PARTS.filter(p=>!lit(p)),row=p=>`<div class="mrow"><b>${p}</b><div class="track"><div style="width:${S[p].s*100}%;background:var(--accent)"></div></div><span>${say(p)}</span></div>`;
 $('mh').textContent=!on.length?'Every muscle is rested':on.length==1?`${on[0]} worked most`:`${on[0]} and ${on[1].toLowerCase()} worked most`;
 const more=$('ml').querySelector('details')?.open;$('ml').innerHTML=on.slice(0,8).map(row).join('')+(on.length>8?`<details${more?' open':''}><summary>${pl(on.length-8,'more muscle')}</summary>${on.slice(8).map(row).join('')}</details>`:'')+(off.length?`<p class="soft" style="margin-top:12px"><b>${on.length?'Rested and ready':'Ready to train'}:</b> ${off.map((p,i)=>i?p.toLowerCase():p).join(', ')}.</p>`:'')}
function weeks(){const M=mon(new Date()),a=[...Array(12)].map((_,i)=>{const s=add(M,(i-11)*7),l=items.filter(w=>w.date>=iso(s)&&w.date<=iso(add(s,6)));return{s,l,m:sum(l,w=>w.mins)}}),mx=Math.max(60,...a.map(x=>x.m));
 $('wt').textContent=`You hit your goal of ${cfg.goal} in ${a.filter(x=>x.l.length>=cfg.goal).length} of the last 12 weeks.`;
 $('weeks').innerHTML=a.map((x,i)=>{const seg=Object.keys(KIND).map(k=>[k,sum(x.l.filter(w=>kind(w)==k),w=>w.mins)]).filter(z=>z[1]);const best=x.m==mx&&x.m;return `<div class="wk" tabindex="0" data-tip="${esc('Week of '+fmt(iso(x.s))+'\n'+dur(x.m)+' in '+pl(x.l.length,'workout')+seg.map(z=>'\n'+KIND[z[0]]+': '+dur(z[1])).join(''))}">${(best||i==11)&&x.m?`<b>${n1(x.m/60)} h</b>`:''}${seg.map(([k,m])=>`<div style="height:${m/mx*86}%;background:var(--${k})"></div>`).join('')}</div>`}).join('');
 $('wkl').innerHTML=a.map((x,i)=>`<span>${(11-i)%3?'':i==11?'Now':fmt(iso(x.s))}</span>`).join('')}
// progress
let series=[];
const names=()=>{const m={};items.forEach(w=>{new Set(w.ex.map(e=>e.n)).forEach(n=>m[n]=(m[n]||0)+1)});return Object.entries(m).sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
function opts(el,a,keep){const v=keep??el.value;el.innerHTML=a.map(([k,t])=>`<option value="${esc(k)}">${esc(t)}</option>`).join('');if(a.some(x=>x[0]==v))el.value=v}
function chart(el,s,f,tk,C){const W=el.clientWidth,H=260,L=48,R=24,vs=s.map(x=>x[1]);let lo=Math.min(...vs),hi=Math.max(...vs);const raw=(hi-lo||hi*.2||1)/3,e=10**Math.floor(Math.log10(raw)),st=[1,2,2.5,5,10].map(k=>k*e).find(k=>k>=raw);lo=Math.max(0,Math.floor(lo/st)*st);hi=Math.ceil(hi/st)*st;if(hi==lo)hi+=st;
 const t0=+pd(s[0][0]),t1=+pd(s.at(-1)[0]),x=d=>t1==t0?(L+W-R)/2:L+(pd(d)-t0)/(t1-t0)*(W-L-R),y=v=>H-32-(v-lo)/(hi-lo)*(H-62);let g='';
 for(let v=lo;v<=hi+st/9;v+=st)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${tk(v)}</text>`;
 g+=`<text x="${L}" y="${H-6}">${fmt(s[0][0])}</text>`+(t1>t0?`<text x="${W-R}" y="${H-6}" text-anchor="end">${fmt(s.at(-1)[0])}</text>`:'');
 g+=`<path d="M${s.map(q=>x(q[0])+' '+y(q[1])).join('L')}" fill="none" stroke="var(--${C})" stroke-width="2" stroke-linejoin="round"/>`+s.map((q,i)=>`<circle cx="${x(q[0])}" cy="${y(q[1])}" r="${i==s.length-1?6:s.length>40?0:4}" fill="var(--${C})" stroke="var(--bg)" stroke-width="2"/>`).join('');
 g+=s.map((q,i)=>{const l=i?(x(s[i-1][0])+x(q[0]))/2:L-8,r=i<s.length-1?(x(q[0])+x(s[i+1][0]))/2:W;return `<rect x="${l}" y="0" width="${Math.max(1,r-l)}" height="${H-26}" fill="transparent" data-tip="${esc(f(q[1])+'\n'+long(q[0]))}"/>`}).join('');el.innerHTML=g}
function progress(){const ca=[...new Set(items.filter(w=>w.dist).map(w=>w.act))];opts($('pick'),[...names().map(n=>['e'+n,n]),...ca.map(n=>['a'+n,n]),['*','All workouts']]);
 const p=$('pick').value,n=p.slice(1),E=p[0]=='e',hasW=E&&items.some(w=>w.ex.some(e=>e.n==n&&e.w));
 opts($('met'),E?(hasW?[['top','Heaviest weight'],['orm','Estimated one-rep max'],['vol','Total lifted']]:[['reps',isHold(n)?'Total seconds':'Total reps'],...(items.some(w=>w.ex.some(e=>e.n==n&&load(e,w)))?[['vol','Total lifted']]:[])]):p=='*'?[['mins','Minutes'],['effort','Effort']]:[['dist','Distance'],['pace','Pace'],['mins','Minutes']]);
 const m=$('met').value,by={};for(const w of items){let v=null;if(E){const e=w.ex.filter(e=>e.n==n&&(!hasW||e.w));if(!e.length)continue;v=m=='top'?wt(Math.max(...e.map(e=>e.w))):m=='orm'?wt(Math.max(...e.map(e=>e.r>1?e.w*(1+e.r/30):e.w))):m=='vol'?wt(sum(e,e=>e.s*e.r*load(e,w))):sum(e,e=>e.s*e.r)}else{if(p!='*'&&(w.act!=n||(m!='mins'&&!w.dist)))continue;v=m=='dist'?di(w.dist):m=='pace'?w.mins/di(w.dist):w[m]}
  const o=by[w.date];by[w.date]=o==null?v:m=='pace'?Math.min(o,v):['vol','reps','mins','dist'].includes(m)?o+v:Math.max(o,v)}
 const u=m=='pace'?' /'+dun():m=='dist'?' '+dun():m=='mins'?' min':m=='reps'?(isHold(n)?' s':' reps'):m=='effort'?'/10':' '+wu(),f=v=>(m=='pace'?pace(v):n1(v))+u;
 series=Object.entries(by).sort((a,b)=>a[0].localeCompare(b[0]));const s=series;
 if(!s.length){$('pt').textContent='No entries yet.';$('line').innerHTML='';$('ptab').innerHTML='';return}
 const a=s[0][1],z=s.at(-1)[1];$('pt').innerHTML=s.length<2?`<b>${f(z)}</b> so far. Log it again to draw a line.`:`<b>${f(z)}</b> latest, from ${f(a)} on ${fmt(s[0][0])}.${m=='pace'?' Lower is faster.':''}`;
 $('ptab').innerHTML='<table><tr><th>Day</th><th>Value</th></tr>'+[...s].reverse().map(x=>`<tr><td>${fmt(x[0],{day:'numeric',month:'short',year:'numeric'})}</td><td>${f(x[1])}</td></tr>`).join('')+'</table>';
 chart($('line'),s,f,m=='pace'?pace:n1,E||p=='*'?'strength':ACT[n][0])}
function bests(){const b=[];for(const n of names()){let t=null;[...items].reverse().forEach(w=>w.ex.forEach(e=>{if(e.n==n&&e.w&&(!t||e.w>t.v))t={v:e.w,d:w.date,r:e.r}}));if(!t)[...items].reverse().forEach(w=>{if(w.act==BW||share(n,w.act)||isHold(n))w.ex.forEach(e=>{if(e.n==n&&(!t||e.r>t.r))t={d:w.date,r:e.r,s:e.s}})});if(t)b.push(t.v?[n,`${n1(wt(t.v))} ${wu()}`,t.d,pl(t.r,'rep')]:[n,isHold(n)?n1(t.r)+' s':pl(t.r,'rep'),t.d,isHold(n)?'longest hold':'most in a set'])}
 for(const a in ACT){const l=[...items].reverse().filter(w=>w.act==a&&w.dist);if(!l.length)continue;const f=l.reduce((p,w)=>w.dist>p.dist?w:p);b.push(['Longest '+low(a),`${n1(di(f.dist),2)} ${dun()}`,f.date,dur(f.mins)]);const q=l.reduce((p,w)=>w.mins/w.dist<p.mins/p.dist?w:p);b.push(['Fastest '+low(a)+' pace',`${pace(q.mins/di(q.dist))} /${dun()}`,q.date,`${n1(di(q.dist),2)} ${dun()}`])}
 if(items.length){const l=[...items].reverse().reduce((p,w)=>w.mins>p.mins?w:p);b.push(['Longest session',dur(l.mins),l.date,l.act])}
 $('pbs').innerHTML=b.slice(0,10).map(([n,v,d,x])=>`<div><h3>${esc(n)}${ago(d)<14?'<span class="new">New</span>':''}</h3><p class="big">${v}</p><p class="soft">${x}, ${fmt(d,{day:'numeric',month:'short',year:'numeric'})}</p></div>`).join('')}
function compare(){const T=new Date(),now=today(),ms=iso(new Date(T.getFullYear(),T.getMonth(),1)),first=items.at(-1)?.date||now,F=$('vs').value=='first',b=F?pd(first):new Date(T.getFullYear(),T.getMonth()-1,1),bs=new Date(b.getFullYear(),b.getMonth(),1),be=new Date(b.getFullYear(),b.getMonth()+1,0),cut=iso(new Date(Math.min(be,add(bs,T.getDate()-1))));
 const A=items.filter(w=>w.date>=ms&&w.date<=now),B=items.filter(w=>w.date>=iso(bs)&&w.date<=cut),mn=d=>d.toLocaleDateString(undefined,{month:'short',year:d.getFullYear()==T.getFullYear()?undefined:'2-digit'});
 $('cmp').innerHTML=`<p class="soft" style="margin-bottom:12px">The first ${pl(T.getDate(),'day')} of each month.</p>`+[['Workouts',l=>l.length,n1],['Time',l=>sum(l,w=>w.mins),dur],['Weight lifted',l=>wt(sum(l,vol)),v=>n1(v,0)+' '+wu()],['Distance',l=>di(sum(l,w=>w.dist)),v=>n1(v)+' '+dun()]].map(([n,g,f])=>{const a=g(A),c=g(B),m=Math.max(a,c);return m?`<div class="cmp"><h3>${n}</h3>${[[mn(T),a,'--accent'],[mn(bs),c,'--steel']].map(([t,v,k])=>`<span>${t}</span><div class="bar"><div style="width:${v/m*62}%;background:var(${k})"></div><span>${f(v)}</span></div>`).join('')}</div>`:''}).join('')}
function totals(){const v=sum(items,vol),d=sum(items,w=>w.dist),m=sum(items,w=>w.mins);
 $('tots').innerHTML=[[n1(items.length),'workouts logged',items.length?`since ${fmt(items.at(-1).date,{day:'numeric',month:'long',year:'numeric'})}`:''],[n1(m/60,0)+' h','spent training',`about ${n1(m/120)} two-hour films`],v&&[n1(wt(v),0)+' '+wu(),'lifted',v>=6000?`about ${n1(v/6000)} elephants at 6 tonnes each`:`about ${n1(v/70)} people at ${n1(wt(70),0)} ${wu()} each`],d&&[n1(di(d))+' '+dun(),'covered',`${n1(d/42.195)} marathons`]].filter(Boolean).map(x=>`<div><p class="big">${x[0]}</p><p><b>${x[1]}</b></p><p>${x[2]}</p></div>`).join('')}
function list(){opts($('fk'),[['','All activities'],...[...new Set(items.map(w=>w.act))].map(a=>[a,a])]);const q=$('q').value.trim().toLowerCase(),k=$('fk').value,l=items.filter(w=>(!k||w.act==k)&&(!q||(w.act+' '+w.note+' '+w.ex.map(e=>e.n).join(' ')).toLowerCase().includes(q)));
 $('list').innerHTML=l.slice(0,shown).map(card).join('')||'<p>No workouts match.</p>';$('all').hidden=l.length<=shown}
// recap
const mk=d=>iso(d).slice(0,7),mstep=(m,n)=>{const[y,x]=m.split('-');return mk(new Date(y,x-1+n,1))},mname=(m,o={month:'long'})=>pd(m+'-01').toLocaleDateString(undefined,o);
function recap(){const past=items.filter(w=>w.date<=today()),now=mk(new Date());if(!past.length)return;if(!rm)rm=past[0].date.slice(0,7);const first=past.at(-1).date.slice(0,7);
 $('rb').disabled=rm<=first;$('rf').disabled=rm>=now;const l=past.filter(w=>w.date.startsWith(rm)),pv=past.filter(w=>w.date.startsWith(mstep(rm,-1))),N=mname(rm);
 $('rh').textContent=`Your ${mname(rm,{month:'long',year:'numeric'})}`;$('rs').textContent=l.length?(rm==now?'So far. ':'')+'Scroll sideways for the whole story.':`Nothing logged in ${N}.`;
 const c=[],card=(bg,k,a,big,b,pic,sm)=>c.push(`<article class="rc${k?' k':''}" style="background:${bg}"><p>${a}</p><p class="big${sm?' s':''}">${big}</p><p>${b}</p><div class="pic">${pic}</div></article>`);
 if(l.length){const T=sum(l,w=>w.mins),P=sum(pv,w=>w.mins),D=new Set(l.map(w=>w.date)).size,mx=Math.max(...l.map(w=>w.mins));
 card('var(--card)',1,'You trained',pl(l.length,'time'),`on ${pl(D,'day')} in ${N}`,[...l].reverse().map(w=>`<div style="flex:0 1 20px;height:${Math.max(12,w.mins/mx*100)}%;border-radius:4px;background:${{strength:'#d92b3a',cardio:'#1f5fd6',sport:'#b98200',mobility:'#16875a'}[kind(w)]}"></div>`).join(''));
 card('#1f5fd6',0,'Total time',dur(T),rm==now||!P?`${dur(T/l.length)} per workout on average`:T>=P?`${dur(T-P)} more than ${mname(mstep(rm,-1))}`:`${dur(P-T)} less than ${mname(mstep(rm,-1))}`,[[P,mname(mstep(rm,-1),{month:'short'})],[T,mname(rm,{month:'short'})]].filter(x=>x[0]).map(([v,n],i,a)=>`<div style="width:84px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;text-align:center"><div style="height:${v/Math.max(P,T)*80}%;background:#fff;opacity:${i==a.length-1?1:.45};border-radius:4px 4px 0 0"></div><span>${n}</span></div>`).join(''));
 let B=null;l.forEach(w=>w.ex.forEach(e=>{if(e.w&&(!B||e.w>B.w))B={...e,d:w.date}}));
 if(B)card('#c9202f',0,'Biggest lift',n1(wt(B.w))+' '+wu(),`${esc(B.n)}, ${pl(B.r,'rep')} on ${fmt(B.d)}`,`<svg viewBox="0 0 240 130"><rect y="60" width="240" height="9" rx="3" fill="#fff" opacity=".7"/>${[[52,60],[36,48],[20,34]].map(([x,h])=>`<rect x="${x}" y="${64-h}" width="13" height="${h*2}" rx="4" fill="#fff"/><rect x="${227-x}" y="${64-h}" width="13" height="${h*2}" rx="4" fill="#fff"/>`).join('')}</svg>`);
 const mc={};l.forEach(w=>w.mus.forEach(m=>mc[m]=(mc[m]||0)+1));const top=Object.entries(mc).sort((a,b)=>b[1]-a[1])[0];
 if(top){const f=m=>`fill:${(PART[m]||m)==top[0]?'var(--hot)':'#c79a2a'}`,has=a=>a.filter(x=>(PART[x[0]]||x[0])==top[0]).length,a=has(FR)>=has(BK)?FR:BK;card('#f5bd2e',1,'Most-trained muscle',top[0],`worked in ${pl(top[1],'workout')}`,fig(a==FR?'Front':'Back',a,f),1)}
 const wk={};l.forEach(w=>{const k=iso(mon(pd(w.date)));(wk[k]??=[]).push(w)});const bw=Object.entries(wk).sort((a,b)=>sum(b[1],w=>w.mins)-sum(a[1],w=>w.mins))[0],dm=[...Array(7)].map((_,i)=>sum(bw[1].filter(w=>w.date==iso(add(pd(bw[0]),i))),w=>w.mins)),dx=Math.max(...dm);
 card('#16755a',0,'Best week',dur(sum(bw[1],w=>w.mins)),`${pl(bw[1].length,'workout')}, week of ${fmt(bw[0])}`,dm.map((v,i)=>`<div style="flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;text-align:center"><div style="height:${v/dx*78}%;background:#fff;border-radius:4px 4px 0 0"></div><span>${add(pd(bw[0]),i).toLocaleDateString(undefined,{weekday:'narrow'})}</span></div>`).join(''));
 const fs=FEEL.map((_,i)=>l.filter(w=>w.feel==i).length),fb=fs.lastIndexOf(Math.max(...fs)),pbs=new Set();for(const n of names()){const b=ls=>Math.max(0,...ls.flatMap(w=>w.ex.filter(e=>e.n==n).map(e=>e.w))),o=b(past.filter(w=>w.date<rm));if(o&&b(l)>o)pbs.add(n)}
 card('var(--night)',0,'Mostly you felt',FEEL[fb],pbs.size?`and beat your best on ${pl(pbs.size,'lift')}`:`in ${fs[fb]} of ${pl(l.length,'workout')}`,fs.map((v,i)=>`<div style="flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;text-align:center;font-size:14px"><div style="height:${v/Math.max(...fs)*78}%;background:${i==fb?'var(--glow)':'var(--dim)'};border-radius:4px 4px 0 0"></div><span>${FEEL[i]}</span></div>`).join(''))}
 $('rc').innerHTML=c.join('');$('rc').hidden=!c.length}
// goals
const best=(k,n,a=items)=>k=='lift'?Math.max(0,...a.flatMap(w=>w.ex.filter(e=>e.n==n).map(e=>e.w))):k=='dist'?Math.max(0,...a.filter(w=>w.act==n).map(w=>w.dist)):0;
const cur=g=>g.k=='count'?items.filter(w=>w.date>=g.from&&w.date<=today()).length:g.k=='body'?L.body.at(-1)?.kg??g.start:best(g.k,g.what);
const gf=(g,v)=>g.k=='count'?pl(v,'workout'):g.k=='dist'?n1(di(v),2)+' '+dun():n1(wt(v))+' '+wu();
const gname=g=>g.k=='lift'?`${g.what} ${gf(g,g.target)}`:g.k=='dist'?`${g.what} ${gf(g,g.target)}`:g.k=='count'?`Do ${gf(g,g.target)}`:`Weigh ${gf(g,g.target)}`;
const gp=g=>{const d=g.target-g.start;return d?Math.max(0,Math.min(1,(cur(g)-g.start)/d+1e-9)):1};
function goals(){const l=L.goal,T=today();$('gadd').hidden=demo;$('gh').textContent=l.length?(n=>n?`${n} of ${pl(l.length,'goal')} reached`:'Goals')(l.filter(g=>gp(g)>=1).length):'Goals';
 $('gl').innerHTML=l.map(g=>{const p=gp(g),tot=Math.max(1,Math.round((pd(g.by)-pd(g.from))/864e5)),x=Math.max(0,Math.min(1,ago(g.from)/tot)),left=-ago(g.by),st=p>=1?'Reached':left<0?'Date passed':p>=x-.05?'On track':'Behind pace';
 return `<div class="goal"><div class="row apart"><h3>${esc(gname(g))} <span class="soft" style="font-weight:400">by ${fmt(g.by,{day:'numeric',month:'short',year:'numeric'})}</span></h3><span class="st${p>=1||st=='On track'?' ok':''}">${st}</span></div><div class="g" data-tip="${Math.floor(p*100)}% there${p<1&&left>=0?`\nThe line marks an even pace: ${Math.round(x*100)}%`:''}"><div style="width:${p*100}%"></div>${p<1&&left>=0?`<i style="left:${x*100}%"></i>`:''}</div><div class="row apart"><p>${gf(g,cur(g))} now${p<1?`, ${gf(g,Math.abs(g.target-cur(g)))} to go`:''}${p<1&&left>=0?`, ${left?pl(left,'day')+' left':'last day'}`:''}</p>${demo?'':`<span><button class="link" data-ge="${esc(g.id)}">Edit</button><button class="link" data-gd="${esc(g.id)}">Delete</button></span>`}</div></div>`}).join('')||'<p>Set a target and a date, such as benching 80 kg by March, and see whether you’re on pace.</p>'}
// badges
const BF=[['sport',[1,10,25,50,100,200,365,500,1000],(w,s)=>s.n=(s.n||0)+1,v=>[n1(v),v==1?'First workout':n1(v)+' workouts'],v=>n1(v)],
['strength',[1e4,5e4,1e5,25e4,5e5,1e6],(w,s)=>s.n=(s.n||0)+vol(w),v=>[n1(v/1e3)+'t',n1(v/1e3)+' tonnes lifted'],v=>n1(v/1e3)+' t'],
['cardio',[5,10,21.09,42.19],(w,s)=>s.n=Math.max(s.n||0,w.act=='Run'?w.dist:0),v=>v==5?['5K','First 5 km run']:v==10?['10K','First 10 km run']:v<30?['21K','Half marathon']:['42K','Marathon'],v=>n1(v)+' km'],
['mobility',[10,50,100,250,500],(w,s)=>s.n=(s.n||0)+w.mins/60,v=>[v+'h',v+' hours trained'],v=>n1(Math.floor(v))+' h'],
['ink',[4,12,26,52,104],(w,s)=>(s.w??=new Set).add(iso(mon(pd(w.date)))).size,v=>[v+'w',v+' active weeks'],v=>n1(v)],
['ink',[4],(w,s)=>(s.w??=new Set).add(kind(w)).size,()=>['4/4','All four types'],v=>n1(v)]];
function earned(){const a=[...items].filter(w=>w.date<=today()).reverse(),got=[],next=[];for(const[c,ls,f,nm,sh]of BF){const s={};let v=0,i=0;for(const w of a){v=f(w,s);while(i<ls.length&&v>=ls[i])got.push({c,n:nm(ls[i++]),d:w.date})}if(i<ls.length)next.push({c,n:nm(ls[i]),p:v/ls[i],t:`${sh(v)} of ${sh(ls[i])}`})}return{got:got.sort((x,y)=>y.d.localeCompare(x.d)),next:next.sort((x,y)=>y.p-x.p)}}
function badges(){const{got,next}=earned(),C=2*Math.PI*50;$('bh').textContent=`${pl(got.length,'badge')} earned`;
 $('badges').innerHTML=got.map(b=>`<div><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="var(--${b.c})"/><circle cx="60" cy="60" r="47" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/><path d="M60 4a56 56 0 0 1 0 112z" fill="#000" opacity=".1"/><circle cx="60" cy="60" r="31" fill="var(--bg)"/><text x="60" y="68" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="25" fill="var(--ink)">${b.n[0]}</text></svg><b>${b.n[1]}</b><p class="soft">${fmt(b.d,{day:'numeric',month:'short',year:'numeric'})}</p></div>`).join('')+next.map(b=>`<div><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--mute)" stroke-width="10"/><circle cx="60" cy="60" r="50" fill="none" stroke="var(--${b.c})" stroke-width="10" stroke-dasharray="${b.p*C} ${C}" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="25" fill="var(--soft)">${b.n[0]}</text></svg><b>${b.n[1]}</b><p class="soft">Next: ${b.t}</p></div>`).join('')}
const wins=()=>[...earned().got.map(b=>'New badge: '+b.n[1]),...L.goal.filter(g=>gp(g)>=1).map(g=>'Goal reached: '+gname(g))];
// patterns
function patterns(){const l=items.filter(w=>w.date<=today()),av=a=>sum(a,w=>w.feel+1)/a.length,days=new Set(l.map(w=>w.date)),G=[],g=(t,n,f)=>{const a=l.filter(f),b=l.filter(w=>!f(w));if(a.length>=4&&b.length>=4){const d=av(a)-av(b);if(Math.abs(d)>=.3)G.push({t:d>0?`You feel better ${t}`:`You feel worse ${t}`,n,a:av(a),b:av(b),d:Math.abs(d),k:a.length,c:b.length})}};
 for(const a of new Set(l.map(w=>w.act))){g(`in ${low(a)} sessions`,a,w=>w.act==a);for(const t in TOD)g(`in ${TOD[t].toLowerCase()} ${low(a)} sessions`,TOD[t]+' '+low(a),w=>w.act==a&&w.tod==t)}
 for(const t in TOD)g(`training in the ${t=='mid'?'middle of the day':TOD[t].toLowerCase()}`,TOD[t],w=>w.tod==t);
 for(let i=0;i<7;i++){const n=add(new Date(2024,0,1),i).toLocaleDateString(undefined,{weekday:'long'});g(`on ${n}s`,n,w=>(pd(w.date).getDay()+6)%7==i)}
 g('in sessions over an hour','Over 1 h',w=>w.mins>60);g('after a rest day','After rest',w=>!days.has(iso(add(pd(w.date),-1))));
 const s=G.sort((a,b)=>b.d*Math.sqrt(b.k)-a.d*Math.sqrt(a.k)).slice(0,4),need=12-l.length;
 $('pn').textContent=need>0?`Log ${pl(need,'more workout')} to start seeing what makes you feel good. Adding a time of day helps.`:s.length?'How you rated your workouts, from 1 (rough) to 5 (great). These are hints from your own log, not proof.':'No clear patterns yet. You feel about the same whatever you do. Adding a time of day helps.';
 $('pp').innerHTML=need>0?'':s.map(x=>`<div class="pt"><h3>${esc(x.t)}</h3><div class="cmp">${[[x.n,x.a,'--accent',x.k],['The rest',x.b,'--steel',x.c]].map(([n,v,c,k])=>`<span>${esc(n)}</span><div class="bar"><div style="width:${v/5*60}%;background:var(${c})"></div><span>${n1(v)} <span class="soft">(${k})</span></span></div>`).join('')}</div></div>`).join('')}
// body weight
function weight(){const l=L.body,f=v=>n1(v)+' '+wu(),z=l.at(-1);$('wf').hidden=demo;if($('wf').dataset.u!=cfg.units){$('wf').dataset.u=cfg.units;setU('body')}$('wd').max=today();$('wdet').hidden=!l.length;$('wline').style.display=l.length?'':'none';
 if(!l.length){$('wn').textContent='Optional. Add a weigh-in whenever you like and the trend shows up here.';$('wtab').innerHTML='';return}
 $('wn').textContent=l.length<2?`${f(wt(z.kg))} on ${fmt(z.date)}. Add another to draw a line.`:`${f(wt(z.kg))} on ${fmt(z.date)}, ${Math.abs(z.kg-l[0].kg)<.05?'the same as':f(wt(Math.abs(z.kg-l[0].kg)))+(z.kg>l[0].kg?' more than':' less than')} on ${fmt(l[0].date)}.`;
 chart($('wline'),l.map(x=>[x.date,wt(x.kg)]),f,n1,'cardio');
 $('wtab').innerHTML='<table><tr><th>Day</th><th>Weight</th><th></th></tr>'+[...l].reverse().map(x=>`<tr><td>${fmt(x.date,{day:'numeric',month:'short',year:'numeric'})}</td><td>${f(wt(x.kg))}</td><td>${demo?'':`<button class="link" data-wd="${esc(x.id)}">Delete</button>`}</td></tr>`).join('')+'</table>'}
// templates
const tpls=()=>[...RL.tpl,...START.filter(t=>!(cfg.hide||[]).includes(t.id)&&!RL.tpl.some(x=>x.name.toLowerCase()==t.name.toLowerCase()))];
const tsum=t=>t.ex.length?t.ex.map(e=>e.n+(e.s&&e.r?` ${e.s}×${e.r}`:'')).join(', '):'No exercises';
function drawT(){const l=tpls(),ed=$('tpls').classList.contains('ed')&&l.length;$('tpls').innerHTML=l.map(t=>`<button type="button" data-t="${esc(t.id)}">${ed?'Edit ':''}${esc(t.name)}</button>`).join('')+'<button type="button" class="link" data-tn="1">New template</button>'+(l.length?`<button type="button" class="link" data-te="1">${ed?'Done editing':'Edit templates'}</button>`:'')}
function templates(){const l=tpls();$('templates').hidden=demo;$('tl').innerHTML=l.map(t=>`<div class="tc"><h3>${esc(t.name)}</h3><p class="soft">${esc(label(t.act))}${t.mins?', '+dur(t.mins):''}</p><p>${esc(tsum(t))}</p><div class="row"><button data-use="${esc(t.id)}">Log this</button><button class="link" data-tedit="${esc(t.id)}">Edit</button></div></div>`).join('')||'<p>No templates yet. Make one for any workout you repeat.</p>';$('tback').hidden=!(cfg.hide||[]).length||l.some(t=>t.id.startsWith('start'))}
const lastEx=n=>{for(const w of real){const e=w.ex.filter(e=>e.n.toLowerCase()==n.toLowerCase());if(e.length)return e.reduce((a,b)=>b.w>a.w?b:a)}};
function render(){document.body.classList.toggle('empty',!items.length);$('units').value=cfg.units;$('units').disabled=!setOk&&!demo;setColor(cfg.color);document.querySelectorAll('[name=color]').forEach(x=>{x.checked=x.value==cfg.color;x.disabled=!setOk&&!demo});hero();heat();goals();templates();weight();if(items.length){recap();patterns();badges();muscles();weeks();progress();bests();compare();totals();list()}}
function note(t,b){$('note').hidden=!t;$('note').firstElementChild.textContent=t||'';$('note').lastElementChild.hidden=!b}
function setDemo(on){demo=on;items=on?sample():real;L=on?sampleL():RL;rm='';note(on?'These are sample workouts, so you can see how it looks filled in.':warn,on);sel=today();render();if(on)endScroll()}
let warn='';const endScroll=()=>{if(year==new Date().getFullYear()){const r=$('heat').querySelector(`[data-d="${today()}"]`);if(r)$('hs').scrollLeft=+r.getAttribute('x')-$('hs').clientWidth+60}};
// form
$('acts').innerHTML=Object.keys(KIND).map(k=>`<div class="grp"><p class="soft">${KIND[k]}</p>`+Object.keys(ACT).filter(a=>ACT[a][0]==k).map(a=>`<label data-a="${a}"><input type="radio" name="act" value="${a}"><span><i class="sw" style="background:var(--${k})"></i>${label(a)}</span></label>`).join('')+'</div>').join('')+'<button type="button" id="more-acts"></button>';
function acts(all){const c={};real.forEach(w=>c[w.act]=(c[w.act]||0)+1);const fav=[...new Set([...Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,6),'Weights','Run','Basketball','Soccer','Swim','Ride','Hike','Yoga'])].slice(0,8);
 $('acts').classList.toggle('all',!!all);$('more-acts').textContent=all?'Show fewer':'More sports and activities';$('acts').querySelectorAll('[data-a]').forEach(l=>l.classList.toggle('fav',fav.includes(l.dataset.a)))}
$('more-acts').onclick=()=>{const all=!$('acts').classList.contains('all');acts(all);if(!all)$('acts').scrollIntoView({block:'nearest'})};
$('feels').innerHTML=FEEL.map((a,i)=>`<label><input type="radio" name="feel" value="${i}"><span>${a}</span></label>`).join('');
$('musc').innerHTML=MUS.map(a=>`<label><input type="checkbox" name="mus" value="${a}"><span>${a}</span></label>`).join('');
$('quick').innerHTML=[20,30,45,60,90].map(m=>`<button type="button" data-m="${m}">${m} min</button>`).join('');
$('tods').innerHTML=[['','Skip'],...Object.entries(TOD)].map(([k,t])=>`<label><input type="radio" name="tod" value="${k}"><span>${t}</span></label>`).join('');
const F=$('f'),val=n=>F.querySelector(`[name=${n}]:checked`)?.value;let xid=0;
function exRow(e={},to=$('exs'),plan){const d=document.createElement('div');d.className='ex';const i=++xid;d.innerHTML=[['n','Exercise','list="names" autocomplete="off"'],['s','Sets','type="number" inputmode="numeric" min="0"'],['r','Reps','type="number" inputmode="numeric" min="0"'],['w','<span class="wl"></span>','type="number" inputmode="decimal" min="0" step="any"']].filter(x=>!plan||x[0]!='w').map(([k,t,a])=>`<label>${t}<input id="ex${i}${k}" data-k="${k}" ${a}></label>`).join('')+'<button type="button" class="rmx" aria-label="Remove exercise">×</button><p class="hint" hidden></p>';d.querySelectorAll('input').forEach(x=>x.dataset.k=='w'?setN(x,e.w,'ex'):x.value=e[x.dataset.k]??'');to.append(d);if(!plan)drawU('ex');return d}
const rows=el=>[...el.children].map(r=>Object.fromEntries([...r.querySelectorAll('input[data-k]')].map(x=>[x.dataset.k,x.dataset.k=='w'?getN(x,'ex'):x.value])));
const read=()=>({act:val('act'),date:$('date').value,mins:$('mins').value,dist:getN($('dist'),'dist'),bw:getN($('bwv'),'bw'),effort:$('effort').value,feel:val('feel'),tod:val('tod')||'',note:$('noteI').value,mus:[...F.querySelectorAll('[name=mus]:checked')].map(x=>x.value),ex:rows($('exs'))});
let bwAuto=true;const bwOn=d=>{const l=RL.body;return(l.filter(x=>x.date<=d).at(-1)||l[0])?.kg||0};
function hints(el,act,bw=0){for(const r of el.children){const i=r.querySelector('[data-k=n]'),n=i.value.trim(),p=r.querySelector('.hint'),w=r.querySelector('[data-k=w]'),k=n&&know(n),b=n?share(n,act):0;let t='';if(w)w.placeholder=b&&act!=BW?(adds(n,act)?'+0':'body'):'';
 if(k){t=k.m.length?'Trains '+k.m.join(', ').toLowerCase():'No muscles set';if(k.hold)t+='. Put seconds under Reps';else if(b)t+=`. Moves about ${bw?`${n1(b*bw*fac('bw'),0)} ${unit('bw')=='i'?'lb':'kg'} (${Math.round(b*100)}% of your body weight)`:`${Math.round(b*100)}% of your body weight`}${act==BW?'':adds(n,act)?', plus any weight you add':' if you leave the weight blank'}`;t+='.'}
 else if(n.length>2&&document.activeElement!=i)t='I don’t know this one yet.';
 p.hidden=!t;p.textContent=t+' ';if(t){const c=document.createElement('button');c.type='button';c.className='link';c.textContent=k?'Change':'Teach me';c.onclick=()=>teach(n,act);p.append(c)}}}
function sync(a){const act=val('act'),r=read(),bw=act==BW;$('bwf').hidden=!bw;$('u-ex').hidden=bw;$('exs').classList.toggle('bw',bw);if(bw&&bwAuto)setN($('bwv'),bwOn(r.date||today()),'bw');$('dw').hidden=!ACT[act][2];$('eo').textContent=`${r.effort}, ${EFF[r.effort].toLowerCase()}`;
 if(a&&!muT){const m=auto(act,r.ex);F.querySelectorAll('[name=mus]').forEach(x=>x.checked=m.includes(x.value))}hints($('exs'),act,bw?+read().bw:bwOn(r.date||today()));$('ms').textContent=read().mus.join(', ')||'none picked';
 const l=!edit&&real.find(w=>w.act==act);$('same').hidden=!l;if(l)$('same').textContent=`Copy last ${act} (${fmt(l.date)})`}
function fill(v){F.querySelector(`[name=act][value="${v.act}"]`).checked=true;$('date').value=v.date;$('mins').value=v.mins;setN($('dist'),v.dist,'dist');bwAuto=!(edit&&v.bw);setN($('bwv'),v.bw,'bw');$('effort').value=v.effort;F.querySelector(`[name=feel][value="${v.feel}"]`).checked=true;$('noteI').value=v.note||'';F.querySelector(`[name=tod][value="${v.tod||''}"]`).checked=true;$('exs').innerHTML='';v.ex.forEach(e=>exRow(e));F.querySelectorAll('[name=mus]').forEach(x=>x.checked=v.mus.includes(x.value));sync()}
function open(v,id){edit=id||null;$('ft').textContent=id?'Edit workout':'Log a workout';['ex','dist','bw'].forEach(k=>setU(k));$('err').textContent='';$('date').max=today();$('names').innerHTML=[...new Set([...names(),...Object.keys(EX)])].map(n=>`<option value="${esc(n)}">`).join('');$('tpls').classList.remove('ed');drawT();acts();$('td').open=false;$('tn').value='';$('tm').textContent='';fill(v);if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
function fresh(date){if(demo)setDemo(false);muT=false;const act=real[0]?.act||'Weights';open({act,date:date||today(),mins:'',effort:6,feel:3,ex:ACT[act][0]=='strength'?[{}]:[],mus:[]});sync(1)}
const editW=id=>{const w=real.find(w=>w.id==id);if(w&&!demo){muT=true;open(w,id)}};
const retry=async f=>{try{return await f()}catch(e){if(e?.code!='unavailable')throw e;await new Promise(r=>setTimeout(r,600+Math.random()*600));return f()}};
const why=e=>e?.code=='signed_out'?'You’ve been signed out. Sign in again in another tab, then come back and save.':e?.code=='quota_exceeded'?'Storage is full. Delete some old workouts and try again.':'That didn’t save. Check your connection and try again.';
async function put(id,d){await ready;if(coll)await retry(()=>coll.doc(id).set(d));if(!coll||!real.some(w=>w.id==id&&w.at==d.at)){real=sort([...real.filter(w=>w.id!=id),clean(id,d)]);loaded=true;if(!demo){items=real;render()}}}
F.onsubmit=async e=>{e.preventDefault();if(saving)return;const r=read(),bad=t=>$('err').textContent=t;
 if(!r.date||r.date>today())return bad('Pick a day up to today.');if(!(+r.mins>0&&+r.mins<=1440))return bad('Add how many minutes it took.');
 const ex=r.ex.filter(x=>x.n.trim());if(r.ex.some(x=>!x.n.trim()&&(x.s||x.r||x.w)))return bad('Name each exercise, or remove the row.');
 if(ex.some(x=>!(+x.s>0&&+x.r>0)||(r.act!=BW&&+x.w<0)))return bad('Add sets and reps for each exercise.');
 const isBw=r.act==BW,known=Object.fromEntries([...Object.keys(EX),...names()].map(n=>[n.toLowerCase(),n]));
 const d={act:r.act,date:r.date,mins:Math.round(+r.mins)||1,effort:+r.effort,feel:+r.feel,tod:r.tod,note:r.note.trim(),mus:r.mus,dist:ACT[r.act][2]&&+r.dist>0?+r.dist:0,bw:isBw?(+r.bw>0?+r.bw:0):ex.some(x=>share(x.n,r.act)&&(!+x.w||adds(x.n,r.act)))?(edit&&+r.bw)||bwOn(r.date):0,ex:ex.map(x=>({n:known[x.n.trim().toLowerCase()]||x.n.trim().slice(0,60),s:+x.s,r:+x.r,w:isBw?0:+x.w||0})),at:Date.now()};
 saving=true;$('sv').disabled=true;$('sv').textContent='Saving…';bad('');
 try{const had=new Set(wins());const id=edit||'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);if(isBw&&!edit&&!bwAuto&&d.bw)await lput('body',d.date,{date:d.date,kg:d.bw});await put(id,d);sel=d.date;year=pd(d.date).getFullYear();rm='';$('dlg').close();render();toast(wins().filter(x=>!had.has(x)).slice(0,2).join('. ')||(edit?'Workout updated.':'Plate added.'));edit=null}catch(e){bad(why(e))}
 saving=false;$('sv').disabled=false;$('sv').textContent='Save workout'};
F.addEventListener('input',e=>{$('err').textContent='';if(e.target.id=='bwv')bwAuto=false;if(e.target.name=='mus')muT=true;sync(1)});
F.addEventListener('change',e=>{if(e.target.name=='act'&&ACT[e.target.value][0]=='strength'&&!$('exs').children.length)exRow()});
$('exs').onclick=e=>{const b=e.target.closest('.rmx');if(b){b.parentNode.remove();sync(1)}};$('addex').onclick=()=>exRow().querySelector('input').focus();
$('quick').onclick=e=>{if(e.target.dataset.m)$('mins').value=e.target.dataset.m};
$('same').onclick=()=>{const w=real.find(w=>w.act==val('act'));if(w){muT=true;fill({...w,date:$('date').value,note:''})}};
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const lset=(k,id,d)=>{RL[k]=[...RL[k].filter(x=>x.id!=id),...(d?[CL[k](id,d)]:[])].sort(lsort[k]);if(!demo)L=RL;render();if($('dlg').open)drawT()};
async function lput(k,id,d){await ready;if(refs[k])await retry(()=>d?refs[k].doc(id).set(d):refs[k].doc(id).delete());lset(k,id,d)}
const bare=({id,...d})=>d,ldel=(k,id,t)=>{const o=RL[k].find(x=>x.id==id);if(o)lput(k,id).then(()=>toast(t,()=>lput(k,id,bare(o)).catch(e=>toast(why(e))))).catch(e=>toast(why(e)))};
function useT(t){const r=read();muT=t.mus.length>0;fill({...r,act:t.act,mins:t.mins||r.mins,mus:t.mus,ex:t.ex.map(e=>{const l=lastEx(e.n);return{n:e.n,s:e.s||l?.s||'',r:e.r||l?.r||'',w:l?.w||''}})});if(!muT)sync(1);acts()}
$('tpls').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.te){$('tpls').classList.toggle('ed');drawT()}else if(d.tn)topen();else{const t=tpls().find(t=>t.id==d.t);if(t)$('tpls').classList.contains('ed')?topen(t):useT(t)}};
// teaching the coach
let kn='';$('kmus').innerHTML=MUS.map(m=>`<label><input type="checkbox" value="${m}"><span>${m}</span></label>`).join('');
const SHARES=[[0,'None, it uses weights'],[.25,'About a quarter, like a crunch'],[.5,'About half, like a bench dip'],[.65,'About two thirds, like a push-up'],[.85,'Most of it, like a one-leg squat'],[1,'All of it, like a pull-up'],['h','It’s a timed hold, like a plank']];
function teach(n,act){const k=know(n),v=k?.hold?'h':k?SHARES.slice(0,6).reduce((a,b)=>Math.abs(b[0]-k.b)<Math.abs(a[0]-k.b)?b:a)[0]:act==BW?.65:0;kn=n;$('kh').textContent=n;$('kerr').textContent='';$('kb').innerHTML=SHARES.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');$('kb').value=v;$('kb').dataset.was=v;$('kmus').querySelectorAll('input').forEach(x=>x.checked=!!k?.m.includes(x.value));$('kreset').hidden=!k?.own;$('kdlg').showModal()}
const knew=()=>{$('kdlg').close();if($('tdlg').open)hints($('texs'),$('ta').value);if($('dlg').open)sync(1)};
$('kx').onclick=()=>$('kdlg').close();
$('kf').onsubmit=e=>{e.preventDefault();const m=[...$('kmus').querySelectorAll(':checked')].map(x=>x.value),v=$('kb').value,o=know(kn);if(!m.length)return $('kerr').textContent='Pick at least one muscle.';if(!setOk)return $('kerr').textContent='Still loading. Try again in a moment.';
 setCfg({know:{...cfg.know,[kn.toLowerCase()]:{m,b:v=='h'?0:v==$('kb').dataset.was&&o?o.b:+v,h:v=='h'}}});knew();toast('Got it. I’ll remember that.')};
$('kreset').onclick=()=>{const k={...cfg.know};delete k[kn.toLowerCase()];setCfg({know:k});knew()};
$('exs').addEventListener('focusout',()=>setTimeout(()=>{if($('dlg').open)sync()}));$('texs').addEventListener('focusout',()=>setTimeout(()=>hints($('texs'),$('ta').value)));
// template editor
let ted=null;$('ta').innerHTML=Object.keys(KIND).map(k=>`<optgroup label="${KIND[k]}">`+Object.keys(ACT).filter(a=>ACT[a][0]==k).map(a=>`<option value="${a}">${label(a)}</option>`).join('')+'</optgroup>').join('');
function topen(t){ted=t||null;$('th').textContent=t?'Edit template':'New template';$('terr').textContent='';$('names').innerHTML=[...new Set([...names(),...Object.keys(EX)])].map(n=>`<option value="${esc(n)}">`).join('');$('tname').value=t?.name||'';$('ta').value=t?.act||'Weights';$('tmin').value=t?.mins||'';$('texs').innerHTML='';(t?t.ex:[{}]).forEach(e=>exRow({...e,s:e.s||'',r:e.r||''},$('texs'),1));$('tdel').hidden=!t;thint();$('tdlg').showModal();$('tdlg').scrollTop=0}
const thint=()=>{hints($('texs'),$('ta').value);$('tnote').textContent=$('ta').value==BW?'Uses your body weight, so there are no weights to fill in.':'You fill in the weights when you log it.'};$('ta').onchange=thint;
$('tnew').onclick=()=>topen();$('tx').onclick=()=>$('tdlg').close();$('tadd').onclick=()=>exRow({},$('texs'),1).querySelector('input').focus();$('texs').onclick=e=>{const b=e.target.closest('.rmx');if(b)b.parentNode.remove()};$('tf').oninput=()=>{$('terr').textContent='';hints($('texs'),$('ta').value)};
const hide=id=>setCfg({hide:[...new Set([...(cfg.hide||[]),id])]}),redrawT=()=>{if($('dlg').open)drawT()};
$('tf').onsubmit=async e=>{e.preventDefault();const bad=t=>$('terr').textContent=t,name=$('tname').value.trim(),R=rows($('texs')),ex=R.filter(x=>x.n.trim()).map(x=>({n:exn(x.n),s:+x.s||0,r:+x.r||0,w:0})),st=ted?.id.startsWith('start');
 if(!name)return bad('Give the template a name.');if(tpls().some(t=>t.id!=ted?.id&&t.name.toLowerCase()==name.toLowerCase()))return bad('You already have a template with that name.');
 if(R.some(x=>!x.n.trim()&&(x.s||x.r)))return bad('Name each exercise, or remove the row.');if(+$('tmin').value<0||+$('tmin').value>1440)return bad('Minutes should be between 1 and 1440.');if(st&&!setOk)return bad('Still loading. Try again in a moment.');
 const same=ted&&ted.act==$('ta').value&&ted.ex.map(e=>e.n).join('|')==ex.map(e=>e.n).join('|');$('tsave').disabled=true;
 try{await lput('tpl',!ted||st?newId('t'):ted.id,{name,act:$('ta').value,mins:Math.round(+$('tmin').value)||0,mus:same?ted.mus:[],ex});if(st)hide(ted.id);$('tdlg').close();redrawT();toast('Template saved.')}catch(x){bad(why(x))}$('tsave').disabled=false};
$('tdel').onclick=()=>{const t=ted;if(!t)return;if(t.id.startsWith('start')){if(!setOk)return;hide(t.id);toast('Template deleted.',()=>{setCfg({hide:cfg.hide.filter(x=>x!=t.id)});redrawT()})}else ldel('tpl',t.id,'Template deleted.');$('tdlg').close();redrawT()};
$('tback').onclick=()=>setCfg({hide:[]});
$('tl').onclick=e=>{const d=e.target.closest('button')?.dataset,t=d&&tpls().find(t=>t.id==(d.use||d.tedit));if(!t)return;if(d.tedit)topen(t);else{fresh();useT(t)}};
$('ts').onclick=async()=>{const n=$('tn').value.trim(),r=read(),m=$('tm');if(!n){m.textContent='Give the template a name.';return}const o=RL.tpl.find(t=>t.name.toLowerCase()==n.toLowerCase());$('ts').disabled=true;
 try{await lput('tpl',o?.id||newId('t'),{name:n,act:r.act,mins:+r.mins||0,mus:muT?r.mus:[],ex:r.ex.filter(e=>e.n.trim()).map(e=>({n:e.n.trim(),s:+e.s||0,r:+e.r||0,w:0}))});m.textContent=o?`Updated ${n}.`:`Saved. ${n} is now at the top of this form.`;$('tn').value=''}catch(e){m.textContent=why(e)}$('ts').disabled=false};
$('tn').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('ts').click()}};
// goal form
$('ga').innerHTML=DIST.map(a=>`<option>${a}</option>`).join('');
const gread=()=>({k:$('gk').value,ex:$('ge').value,act:$('ga').value,v:$('gk').value=='count'?$('gv').value:getN($('gv'),'goal'),by:$('gb').value}),exn=t=>[...names(),...Object.keys(EX)].find(n=>n.toLowerCase()==t.trim().toLowerCase())||t.trim().slice(0,60);
function gsync(){const r=gread(),k=r.k,b=k=='lift'?best(k,exn(r.ex)):k=='dist'?best(k,r.act):k=='body'?RL.body.at(-1)?.kg:0;$('gel').hidden=k!='lift';$('gal').hidden=k!='dist';{const s=$('u-goal'),t=k=='dist'?'di':'wt';s.hidden=k=='count';if(s.dataset.t!=t){s.dataset.t=t;drawU('goal')}}
 $('gn').textContent=k=='count'?'Counts workouts from the day you set the goal.':k=='body'&&!b?'Add a weigh-in first, so there’s a starting point.':b?`${k=='body'?'Your latest is':'Your best so far is'} ${gf({k},b)}.`:'Nothing logged for this yet, so it starts from zero.'}
function gopen(v,id){ged=id||null;$('gt').textContent=id?'Edit goal':'Add a goal';$('gerr').textContent='';$('names').innerHTML=[...new Set([...names(),...Object.keys(EX)])].map(n=>`<option value="${esc(n)}">`).join('');$('gk').value=v.k;$('ge').value=v.ex||'';$('ga').value=v.act||'Run';$('u-goal').dataset.t=v.k=='dist'?'di':'wt';setU('goal');if(v.k=='count'){delete $('gv').dataset.si;$('gv').value=v.v||''}else setN($('gv'),v.v,'goal');$('gb').value=v.by;$('gb').min=today();gsync();if(!$('gdlg').open)$('gdlg').showModal()}
$('gadd').onclick=()=>gopen({k:'lift',by:iso(add(new Date(),84))});$('gx').onclick=()=>$('gdlg').close();$('gf').oninput=()=>{$('gerr').textContent='';gsync()};
$('gf').onsubmit=async e=>{e.preventDefault();const r=gread(),bad=t=>$('gerr').textContent=t,k=r.k,o=ged&&RL.goal.find(g=>g.id==ged),what=k=='lift'?exn(r.ex):k=='dist'?r.act:'';
 if(k=='lift'&&!what)return bad('Name the exercise.');if(!(+r.v>0))return bad('Add a target.');if(!r.by||r.by<=today())return bad('Pick a date after today.');
 const t=k=='count'?Math.max(1,Math.round(+r.v)):+r.v,same=o&&o.k==k&&o.what==what,now=k=='body'?RL.body.at(-1)?.kg:best(k,what);if(k=='body'&&!now)return bad('Add a weigh-in first.');
 const start=same?o.start:now||0,from=same?o.from:today();if(k=='body'?Math.abs(t-start)<.05:k!='count'&&t<=start+1e-6)return bad(k=='body'?'That’s where you started. Pick a different target.':'You’ve already done that. Aim higher.');
 $('gs').disabled=true;try{await lput('goal',ged||newId('g'),{k,what,target:t,start,from,by:r.by});$('gdlg').close();toast(ged?'Goal updated.':'Goal added.')}catch(e){bad(why(e))}$('gs').disabled=false};
$('wf').oninput=()=>$('we').textContent='';
$('wf').onsubmit=async e=>{e.preventDefault();const d=$('wd').value||today(),v=getN($('wv'),'body'),b=$('wsave');if(d>today())return $('we').textContent='Pick a day up to today.';if(!(v>0))return $('we').textContent='Add your weight.';
 b.disabled=true;try{await lput('body',d,{date:d,kg:v});setN($('wv'),0,'body');$('wd').value=today();toast('Weight saved.')}catch(e){$('we').textContent=why(e)}b.disabled=false};
$('wd').value=today();
document.addEventListener('click',e=>{const d=e.target.closest('[data-ge],[data-gd],[data-wd]')?.dataset;if(!d)return;if(d.gd)ldel('goal',d.gd,'Goal deleted.');else if(d.wd)ldel('body',d.wd,'Weigh-in deleted.');else{const g=RL.goal.find(g=>g.id==d.ge);if(g)gopen({k:g.k,ex:g.what,act:g.k=='dist'?g.what:'Run',v:g.target,by:g.by},g.id)}});
$('rb').onclick=()=>{rm=mstep(rm,-1);recap();$('rc').scrollLeft=0};$('rf').onclick=()=>{rm=mstep(rm,1);recap();$('rc').scrollLeft=0};
$('x').onclick=()=>$('dlg').close();$('log').onclick=()=>fresh();$('demo').onclick=()=>setDemo(true);$('note').lastElementChild.onclick=()=>setDemo(false);
let tt;function toast(t,undo){clearTimeout(tt);const o=$('toast');o.hidden=false;o.innerHTML='<span></span>';o.firstChild.textContent=t;if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{o.hidden=true;undo()};o.append(b)}tt=setTimeout(()=>o.hidden=true,undo?9000:3500)}
async function del(id){const w=real.find(w=>w.id==id);if(!w)return;try{await ready;if(coll)await retry(()=>coll.doc(id).delete());real=real.filter(x=>x.id!=id);items=real;render();const{id:_,...d}=w;toast('Workout deleted.',()=>put(id,d).catch(e=>toast(why(e))))}catch(e){toast(why(e))}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-edit],[data-del],[data-add],[data-d],[data-id]');if(!t)return;const d=t.dataset;if(d.edit||d.id)editW(d.edit||d.id);else if(d.del)del(d.del);else if(d.add)fresh(d.add);else{sel=d.d;heat()}});
$('bar').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();const g=e.target.closest('[data-id]');if(g)editW(g.dataset.id)}};
$('yb').onclick=()=>{year--;heat()};$('yf').onclick=()=>{year++;heat();endScroll()};
$('pick').onchange=$('met').onchange=progress;$('vs').onchange=compare;$('q').oninput=$('fk').onchange=()=>{shown=30;list()};$('all').onclick=()=>{shown+=60;list()};
segs().forEach(s=>drawU(s.id.slice(2)));
let sq=Promise.resolve(),st2;function setCfg(c){cfg={...cfg,...c};render();if(demo)return;clearTimeout(st2);st2=setTimeout(()=>{const v={...cfg};if(sref)sq=sq.then(()=>retry(()=>sref.set(v))).catch(()=>toast('That setting didn’t save.'))},500)}
$('less').onclick=()=>setCfg({goal:cfg.goal-1});$('more').onclick=()=>setCfg({goal:cfg.goal+1});$('units').onchange=e=>setCfg({units:e.target.value});document.querySelectorAll('[name=color]').forEach(x=>x.onchange=()=>setCfg({color:x.value}));
// tooltip
const tip=e=>{const t=e.target.closest?.('[data-tip]'),o=$('tip');if(!t){o.hidden=true;return}o.textContent=t.dataset.tip;o.hidden=false;const r=t.getBoundingClientRect(),x=e.clientX||r.left+r.width/2,y=e.clientY||r.top;o.style.left=Math.max(8,Math.min(innerWidth-o.offsetWidth-8,x-o.offsetWidth/2))+'px';o.style.top=(y-o.offsetHeight-14<4?y+20:y-o.offsetHeight-14)+'px'};
for(const v of['pointermove','pointerdown','focusin'])document.addEventListener(v,tip);document.addEventListener('scroll',()=>$('tip').hidden=true,true);document.addEventListener('pointerleave',()=>$('tip').hidden=true);
let lw=0;const ro=new ResizeObserver(()=>{if(innerWidth!=lw){lw=innerWidth;hero();heat();weight();if(items.length)progress();endScroll()}});ro.observe(document.body);
// storage
const offline=t=>{warn=t;if(!demo)note(t)};
const ready=(async()=>{let db=null,id=null;try{const u=await window.claude?.use('user');db=await window.claude?.use('db');id=await u?.id()}catch{}
 if(!db||!id){loaded=true;setOk=true;offline('Your log couldn’t open. Reload the page to try again.');render();return}
 coll=db.collection('data/users/'+id);sref=db.doc('data/users/'+id+'/lists/settings/main');
 const T=setTimeout(()=>offline('Your workouts are taking a while to load. Still trying.'),10000);
 coll.onSnapshot(s=>{if(s.metadata.fromCache&&!s.docs.length)return;const f=!loaded;real=sort(s.docs.map(d=>clean(d.id,d.data())));loaded=true;if(!s.metadata.fromCache){clearTimeout(T);offline('')}if(!demo){items=real;render();if(f)endScroll()}},()=>{clearTimeout(T);offline('Lost the connection to your workouts. Reload the page to try again.')});
 for(const k in RL){refs[k]=db.collection('data/users/'+id+'/lists/'+k);refs[k].onSnapshot(s=>{if(s.metadata.fromCache&&!s.docs.length)return;RL[k]=s.docs.map(d=>CL[k](d.id,d.data())).sort(lsort[k]);if(!demo){L=RL;render()}if($('dlg').open)drawT()},()=>offline('Lost the connection to your goals, templates or weigh-ins. Reload the page to try again.'))}
 sref.onSnapshot(s=>{if(s.exists){const d=s.data();cfg={goal:num(d.goal,1,14)||4,units:d.units=='i'?'i':'m',color:d.color=='pink'?'pink':'blue',hide:Array.isArray(d.hide)?d.hide.map(String):[],know:Object.fromEntries(Object.entries(d.know&&typeof d.know=='object'?d.know:{}).map(([k,v])=>[k,{m:(Array.isArray(v?.m)?v.m:[]).filter(x=>MUS.includes(x)),b:num(v?.b,0,1),h:!!v?.h}]))}}if(!s.metadata.fromCache)setOk=true;render()},()=>{})})();
const start=d=>{render();if(d?.demo)setDemo(true);if(d?.form){muT=d.muT;open(d.form,d.edit)}if(d?.w){if(d.w[0])$('wd').value=d.w[0];$('wv').value=d.w[1]}if(d?.goal)gopen(d.goal,d.ged);if(d?.tn)$('tn').value=d.tn;};
window.claude?.hot?.snapshot?.(()=>({demo,form:$('dlg').open?read():null,tn:$('tn').value,goal:$('gdlg').open?gread():null,ged,w:$('wv').value?[$('wd').value,$('wv').value]:null,edit,muT}));
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
}
