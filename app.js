const $=q=>document.querySelector(q), esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const date=s=>new Date(s+'T12:00:00'), shift=(s,n)=>{let d=date(s);d.setDate(d.getDate()+n);return iso(d)}
const today=iso(new Date()), fmt=(s,opt={day:'numeric',month:'long'})=>date(s).toLocaleDateString('ru',opt)
const names=['Сегодня','Циклы','Упражнения','Аналитика','Меню']
const icons=['M3 10 12 3 21 10V21H15V14H9V21H3Z','M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21','M3 9V15M6 6V18M18 6V18M21 9V15M6 12H18','M4 20V13M12 20V4M20 20V9','M4 6H20M4 12H20M4 18H20','M2 20 10 4 15 13 18 9 23 20ZM7 10 10 12 12 8','M3 12 9 18 21 5']
const ic=n=>'<svg viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>'
const specs={
 'Лазание':['routes','grade','attempts','minutes'],'MoonBoard':['grade','attempts','routes'],
 'Висы':['grip','edgeMm','holdSec','kg'],'ОФП':['reps','kg'],'СФП':['reps','kg'],
 'Гимнастика':['variant','holdSec','support','quality'],'Интервалы':['workSec','restSec']}
const labels={routes:'Трассы',grade:'Категория',attempts:'Попытки',minutes:'Минуты',grip:'Хват',edgeMm:'Зацеп, мм',holdSec:'Время, с',kg:'Вес, кг',reps:'Повторы',variant:'Вариант',support:'Опора',quality:'Техника',workSec:'Работа, с',restSec:'Отдых, с',count:'Подходы',rpe:'RPE',notes:'Комментарий'}
const catalog=[['boulder','Боулдеринг','Лазание','Укажи число трасс и попыток отдельно.'],['hang','Висы на фингерборде','Висы','Отмечай тип хвата и глубину зацепа для сравнения.'],['pull','Подтягивания','СФП'],['front-lever','Front lever','Гимнастика'],['moon','MoonBoard','MoonBoard'],['interval','Интервалы','Интервалы'],['push','Отжимания','ОФП']].map(([id,name,type,description])=>({id,name,type,description}))
Object.assign(labels,{sends:'Пролазы',side:'Сторона',restSec:'Отдых, с',grade:'Категория',maxGrade:'Макс. пролаз',load:'Нагрузка'})
for(const k of ['Лазание','MoonBoard']) specs[k].push('sends','maxGrade')
specs.Висы.push('side')
for(const list of Object.values(specs))if(!list.includes('restSec'))list.push('restSec')
const tips={
 boulder:'Перед стартом выбери движение, которое хочешь разобрать. После попытки отметь, где потерял точность.',
 hang:'В пределах подхода сохраняй выбранный хват. Второй хват записывай в отдельной карточке.',
 pull:'Учитывай одинаковую амплитуду во всех повторах. В поле веса записывай только дополнительный груз.',
 interval:'Отдельно фиксируй время работы и паузу между интервалами.',
 moon:'Отмечай попытки отдельно от завершённых трасс. Для сравнения указывай тот же угол доски в варианте.',
 push:'Используй одну и ту же амплитуду для сравнения повторов.',
 'front-lever':'Укажи вариант элемента и опору. Отсчитывай время удержания выбранной позиции.'
}
catalog.forEach(e=>e.technique=tips[e.id])
catalog.push({id:'easy',name:'Разминочное лазание',type:'Лазание',technique:'Отмечай точность постановки ног на простых движениях.'})
function demo(){
 const sessions=[-7,0,2].map((n,i)=>({sessionId:'d'+i,date:shift(today,n),week:i?2:1,blocks:[
 {name:'Разминка',items:[{itemId:'warm',exerciseId:'easy',minutes:10,task:'Спокойное лазание с акцентом на работу ног.'}]},
 {name:'СФП',items:[{itemId:'h',exerciseId:'hang',grips:['Полуоткрытый','Открытый'],edgeMm:20,sets:3,holdSec:7,load:'Доп. вес',restSec:180,rpe:7,task:'Отдельная серия на каждый хват.'}]},
 {name:'Лазание',items:[
 {itemId:'b',exerciseId:'boulder',task:'Динамика, двойные прыжки и координация. Минимум силовой работы.',routes:6,grade:'6C–7B',notes:'Попытки на максимум. Отдых произвольный.'},
 {itemId:'t',exerciseId:'interval',title:'Минутки',sets:3,workSec:60,restSec:60,task:'Удерживать ровный темп.'},
 {itemId:'m',exerciseId:'moon',attempts:5,task:'Отработать отдельные движения проекта.'}]},
 {name:'ОФП',items:[{itemId:'p',exerciseId:'pull',sets:4,reps:4,load:'Доп. вес',task:'Сохранить амплитуду во всех подходах.'},{itemId:'push',exerciseId:'push',sets:2,reps:8}]}]}))
 return {p:{version:1,cycleId:'preview',revision:2,goal:'Сила и техника',exercises:catalog,sessions},logs:[{date:sessions[0].date,sessionId:'d0',status:'completed',results:[
 {itemId:'p',exerciseId:'pull',summary:{count:4,reps:4,kg:10,rpe:7}},
 {itemId:'b',exerciseId:'boulder',summary:{routes:5,sends:4,attempts:12,maxGrade:'6C+',rpe:7}},
 {itemId:'h',exerciseId:'hang',summary:{count:3,grip:'Полуоткрытый',edgeMm:20,holdSec:7,kg:5,rpe:7}}]}]}
}
const warning=$('#msg')
warning.setAttribute('role','alert')
$('main').prepend(warning)
let protectedStorage=false
function loadJournal(){
 try{
  const raw=localStorage.getItem('climblog.v1')
  if(raw!==null){
   const data=JSON.parse(raw)
   if(!Array.isArray(data.cycles)||!data.cycles[data.active]||iso(date(data.day))!==data.day)throw Error()
   for(const cycle of data.cycles){
    if(!Array.isArray(cycle.logs)||!Array.isArray(cycle.p.sessions)||!Array.isArray(cycle.p.exercises))throw Error()
    for(const day of cycle.logs)if(!Array.isArray(day.results))throw Error()
   }
   return data
  }
 }catch{protectJournal()}
 return {cycles:[demo()],active:0,day:today,welcome:true}
}
function protectJournal(){
 protectedStorage=true
 $('#msg').textContent='Не удалось открыть локальный журнал. Исходные данные не перезаписаны. Временный режим — до закрытия страницы экспортируй новые записи.'
}
let db=loadJournal(),tab=0,month=db.day.slice(0,7)+'-01'
const old=db.cycles.find(x=>x.p.cycleId==='preview'&&x.p.revision===1)
if(old){
 old.p.cycleId='preview-old';old.p.goal+=' (старое демо)'
 db.cycles.unshift(demo());db.active=0;db.day=today;month=today.slice(0,7)+'-01'
}
let c,p,session,log,items,lib
function save(){if(protectedStorage)return
 try{localStorage.setItem('climblog.v1',JSON.stringify(db));$('#msg').textContent=''}
 catch{$('#msg').textContent='Не удалось сохранить изменения. Экспортируй журнал перед закрытием страницы.'}}
function openDay(day){delete db.welcome;db.day=day;month=day.slice(0,7)+'-01';save();go(0)}
function go(n){tab=n;render();scrollTo(0,0)}
function modal(html){$('dialog div').innerHTML=html;$('dialog').showModal()}
const btn=(title,fn,cls='')=>'<button class="'+cls+'" onclick="'+fn+'">'+title+'</button>'
const fields=o=>Object.keys(labels).filter(k=>o?.[k]!==undefined&&o[k]!==''&&o[k]!=null).map(k=>labels[k]+' '+esc([o[k]].flat().join('–'))).join(' · ')
function plan(o){
 const parts=[o.sets?esc(o.sets)+' подх.':'',...fields(o).split(' · ')].filter(Boolean)
 return parts.length?parts.map(t=>'<span>'+t+'</span>').join(''):'Свободный ввод'
}
const measured=o=>['reps','holdSec','workSec','routes','minutes','attempts','sends'].some(k=>o?.[k]>0)
const rows=r=>(r?.sets||[r?.summary]).filter(measured)
const fact=r=>rows(r).map(fields).join(' / ')
const signature=(o,base)=>JSON.stringify(['variant','grip','edgeMm','support','side'].map(k=>String(o?.[k]??base?.[k]??'').trim().toLowerCase()))
function comparable(x){
 const now=rows(find(x)), keys=new Set((now.length?now:[x]).map(o=>signature(o,x)))
 if(keys.size!==1)return []
 return history().filter(a=>a.date<db.day&&a.r.exerciseId===x.exerciseId&&rows(a.r).every(o=>keys.has(signature(o,a.r))))
}
function prior(x){return comparable(x)[0]}

function meter(list,full=false){
 if(!list.length)return ''
 const done=list.filter(x=>fact(find(x))).length
 const pct=Math.round(100*done/list.length)
 return '<span class="meter '+(done===list.length?'complete':'')+'">'+
   (full?'Записано ':'')+done+'/'+list.length+(full?' · '+pct+'%':'')+
   '<progress aria-label="Упражнения с результатом" value="'+done+'" max="'+list.length+'"></progress></span>'
}

function trend(x){
 const recent=comparable(x).reverse()
 if(fact(find(x)))recent.push({date:db.day,r:find(x)})
 const series=recent.map(a=>({date:a.date,...metrics(a.r)}))
 const keys=['kg','holdSec','reps','sends','routes','attempts','minutes','workSec','rpe']
 const charts=keys.map(k=>{
   const points=series.filter(o=>Number.isFinite(o[k])).slice(-6)
   if(points.length<2)return ''
   const values=points.map(o=>o[k]),lo=Math.min(...values),hi=Math.max(...values)
   const delta=Math.round((values.at(-1)-values.at(-2))*10)/10
   const coords=values.map((v,i)=>[21+218*i/(values.length-1),hi===lo?35:55-36*(v-lo)/(hi-lo)])
   const dots=coords.map(([u,v],i)=>'<circle cx="'+u+'" cy="'+v+'" r="3"/><text x="'+u+'" y="'+(v-8)+'">'+values[i]+'</text><text x="'+u+'" y="77">'+points[i].date.slice(5).split('-').reverse().join('.')+'</text>').join('')
   return '<div class="spark"><div class="row"><b>'+labels[k]+'</b><small>За последний раз '+(delta>0?'+':'')+delta+'</small></div>'+
    '<svg viewBox="0 0 260 84" role="img" aria-label="'+labels[k]+' '+values.join(', ')+'"><polyline points="'+coords.join(' ')+'"/>'+dots+'</svg></div>'
 }).join('')
 return charts?'<details class="trend"><summary>Динамика</summary>'+charts+'</details>':'<p class="muted">Здесь появится динамика после двух сопоставимых тренировок.</p>'
}
function history(){return db.cycles.filter(x=>(x.p.cycleId.startsWith('preview')||p.cycleId.startsWith('preview')?x===c:true)).flatMap(x=>x.logs.flatMap(l=>l.results.filter(fact).map(r=>({r,date:l.date,name:x.p.exercises.find(e=>e.id===r.exerciseId)?.name||r.name})))).sort((a,b)=>b.date.localeCompare(a.date))}
function metrics(r){
 const a=rows(r),out={}
 if(!a.length)return out
 if(r.sets)out.count=a.length
 for(const k of Object.keys(labels)){
 const v=a.map(o=>o[k]).filter(x=>x!=null&&x!=='')
 if(!v.length)continue
 if(v.every(x=>typeof x==='number')){
 if(['routes','attempts','sends','minutes'].includes(k))out[k]=v.reduce((s,n)=>s+n,0)
 else out[k]=Math.round(v.reduce((s,n)=>s+n,0)/v.length*10)/10
 }else out[k]=[...new Set(v)].join(', ')
 }
 return out
}
function comparison(x){
 const a=prior(x),before=metrics(a?.r),now=metrics(find(x)),target={...x,count:x.sets}
 const txt=v=>v==null?'—':esc([v].flat().join('–'))
 const diff=(v,b)=>{
 if(typeof v!=='number')return ''
 if(Array.isArray(b))b=v<b[0]?b[0]:v>b[1]?b[1]:v
 if(typeof b!=='number')return ''
 const d=Math.round((v-b)*10)/10
 return '<small>'+(d>0?'+':'')+d+'</small>'
 }
 const keys=Object.keys(labels).filter(k=>k!=='notes'&&[before,now,target].some(o=>o[k]!=null))
 return '<div class="line"><small>'+(a?'Ранее · '+esc(a.date):'Нет сопоставимых записей')+'</small><table><thead><tr><th>Метрика</th><th>План</th><th>Факт</th><th>Ранее</th></tr></thead><tbody>'+keys.map(k=>'<tr><td>'+labels[k]+'</td><td>'+txt(target[k])+diff(now[k],target[k])+'</td><td>'+txt(now[k])+'</td><td>'+txt(before[k])+diff(now[k],before[k])+'</td></tr>').join('')+'</tbody></table><small>Под значениями — разница факта с планом и прошлым результатом. По подходам показаны средние, для трасс, пролазов, попыток и минут — суммы.</small></div>'
}
function grouped(){
 return [...new Set(items.map(x=>x.group))].map((g,n)=>{
 const list=items.filter(x=>x.group===g)
 return '<details open class="block"><summary><em>0'+(n+1)+'</em><strong class="grow">'+esc(list[0].block)+'</strong><span class="blockMeter">'+meter(list)+'</span></summary>'+list.map(x=>card(x,items.indexOf(x))).join('')+'</details>'
 }).join('')
}
function expand(b,group){
 return b.items.flatMap(x=>(x.grips||[x.grip]).map((grip,j)=>({...x,grip,group,block:b.name,itemId:j?x.itemId+'::'+grip:x.itemId})))
}

function days(start,n,grid=false){
 const offset=(date(start).getDay()+6)%7
 return '<div class="'+(grid?'month':'week')+'">'+Array.from({length:n},(_,i)=>{
 const d=shift(start,i),scheduled=p.sessions.some(s=>s.date===d),entry=c.logs.find(l=>l.date===d)
 const dot=entry?.status==='completed'?'#45e6ad':scheduled||entry?'#a78bfa':'transparent'
 return '<button '+(!i&&grid?'style="grid-column:'+(offset+1)+'"':'')+' class="day '+(d===db.day?'on':'')+'" onclick="openDay(\''+d+'\')"><small>'+fmt(d,{weekday:'short'})+'</small><b>'+date(d).getDate()+'</b><i style="--dot:'+dot+'"></i></button>'
 }).join('')+'</div>'
}
const find=x=>log.results.find(r=>r.itemId===x.itemId)
const ex=x=>lib.find(e=>e.id===x.exerciseId)
function info(i){const e=lib[i];modal('<h2>'+esc(e.name)+'</h2><p>'+esc(e.technique||'Описание пока не добавлено')+'</p>'+esc(e.description))}
function card(x,i){
 const e=ex(x),r=find(x),done=fact(r)
 return '<details id="card'+i+'"><summary><span class="badge">'+ic(done?6:['Лазание','MoonBoard'].includes(e.type)?5:2)+'</span><div class="grow"><strong>'+esc(x.title||e.name)+(x.grip?' · '+esc(x.grip):'')+'</strong>'+(x.task?'<p>'+esc(x.task)+'</p>':'<br>')+'<div class="chips">'+plan(x)+'</div><div class="ok" id="val'+i+'">'+done+'</div></div><span class="tag">'+esc(x.block)+'</span></summary><div class="row controls"><em>Результат</em>'+btn('Техника','info('+lib.indexOf(e)+')')+'</div><div id="form'+i+'">'+form(x,i)+'</div><details class="fold"><summary>Сравнить результаты</summary><div id="compare'+i+'">'+comparison(x)+'</div></details><div id="trend'+i+'">'+trend(x)+'</div></details>'
}
const integers=['count','sets','routes','attempts','sends','reps']
function limits(k){
 return 'min="'+(['count','sets'].includes(k)?1:0)+'" step="'+(integers.includes(k)?1:'any')+'"'+(k==='rpe'?' max="10"':k==='count'?' max="100"':'')
}
document.addEventListener('click',event=>{
 if(event.target.closest('button')&&!event.target.closest('dialog')&&!checkInputs()){
  event.preventDefault()
  event.stopImmediatePropagation()
 }
},true)
function checkInputs(){
 const bad=$('article input:invalid')
 if(!bad)return true
 for(let d=bad.closest('details');d;d=d.parentElement.closest('details'))d.open=true
 bad.focus()
 bad.reportValidity()
 return false
}
function form(x,i){
 const r=find(x), keys=specs[ex(x).type]||specs.ОФП
 function input(k,j,o){const num=!['maxGrade','side','grade','grip','variant','support','quality','notes'].includes(k)
 return '<label><span>'+labels[k]+'</span><input name="'+k+'" autocomplete="off" '+(num?'type="number" '+limits(k):'')+' value="'+esc(o?.[k]??defaults(x)[k])+'" oninput="record('+i+','+j+',\''+k+'\',this)"></label>'}
 const cols=[...keys,'rpe']
 const quick='<div class="grid">'+['count',...cols].map(k=>input(k,-1,r?.summary)).join('')+'</div>'+btn('По подходам','change('+i+',-1)')
 const table=r?.sets?'<div class="sets" style="--cols:'+cols.length+'">'+
  '<div class="set headings"><span>№</span>'+cols.map(k=>'<span>'+labels[k]+'</span>').join('')+'<span></span></div>'+
  r.sets.map((o,j)=>'<div class="set"><b>'+(j+1)+'</b>'+cols.map(k=>input(k,j,o)).join('')+
   '<button aria-label="Удалить подход '+(j+1)+'" onclick="change('+i+','+j+')">×</button></div>').join('')+'</div>'+btn('+ Подход','change('+i+',-1)'):''
 return (table||quick)+'<details class="fold"><summary>Комментарий</summary>'+input('notes',-2,r)+'</details>'
}
function defaults(x){return Object.fromEntries(['variant','grip','edgeMm','support','side'].filter(k=>x[k]!=null).map(k=>[k,x[k]]))}
function ensure(i){
 if(!c.logs.includes(log))c.logs.push(log)
 const x=items[i];let r=find(x)
 if(!r){r={itemId:x.itemId,exerciseId:x.exerciseId,variant:x.variant,grip:x.grip,edgeMm:x.edgeMm,side:x.side,name:ex(x).name,summary:defaults(x)};log.results.push(r)}
 return r
}
function refresh(i){if(!log.results.some(fact))log.status='draft';save();$('#val'+i).innerHTML=fact(find(items[i]));$('#total').innerHTML=meter(items,true)
 const block=$('#card'+i).closest('.block')
 block.querySelector('.blockMeter').innerHTML=meter(items.filter(x=>x.group===items[i].group))
 const expanded=$('#trend'+i+' details')?.open===true
 $('#trend'+i).innerHTML=trend(items[i])
 if(expanded&&$('#trend'+i+' details'))$('#trend'+i+' details').open=true
  $('#compare'+i).innerHTML=comparison(items[i])
  if($('#report')&&log.status==='draft'){
   $('#report').nextElementSibling?.remove()
   $('#report').outerHTML=finishBar()
  }
  if($('#report'))$('#report').innerHTML=report()}
function record(i,j,k,el){
 el.setCustomValidity('')
 if(!el.validity.valid){
  el.setCustomValidity(k==='rpe'?'RPE от 0 до 10':k==='count'?'Целое число от 1 до 100':integers.includes(k)?'Нужно целое число от 0':'Введи число от 0')
  el.reportValidity();return
 }
 const r=ensure(i),o=j===-2?r:j===-1?r.summary:r.sets[j]
 if(el.value==='')delete o[k];else o[k]=el.type==='number'?+el.value:el.value
 refresh(i)
}
function change(i,j){
 if(!checkInputs())return
 const r=ensure(i)
 if(!r.sets){const {count,...rest}=r.summary;r.sets=Array.from({length:Math.min(100,Math.max(1,count||1))},()=>({...rest}));delete r.summary}
 else if(j<0)r.sets.push(defaults(items[i]))
 else {
  const status=log.status
  const [removed]=r.sets.splice(j,1)
  if(!r.sets.length){delete r.sets;r.summary=defaults(items[i])}
  modal('<h2>Подход № '+(j+1)+' удалён</h2><button class="primary wide" id="undo">Отменить удаление</button>')
  $('#undo').onclick=()=>{
   $('dialog').close()
   if(!r.sets){delete r.summary;r.sets=[]}
   r.sets.splice(j,0,removed)
   log.status=status
   save();render()
   $('#card'+i).open=true
  }
 }
 $('#form'+i).innerHTML=form(items[i],i);refresh(i)
}
function add(){
 modal('<h2>Вне плана</h2><select aria-label="Выбрать упражнение" id="pick">'+lib.map((e,i)=>'<option value="'+i+'">'+esc(e.name)+'</option>').join('')+'</select>'+btn('Добавить','extra()','wide primary')+'<h2 class="line">Новое упражнение</h2><label>Название<input id="newName"></label><label>Тип<select id="newType">'+Object.keys(specs).map(k=>'<option>'+k+'</option>').join('')+'</select></label><label>Техника<input id="newTip"></label>'+btn('Создать и добавить','createExercise()','wide'))
}
function createExercise(){
 const name=$('#newName').value.trim()
 if(!name){$('#newName').setCustomValidity('Введи название упражнения');$('#newName').reportValidity();$('#newName').oninput=e=>e.target.setCustomValidity('');return}
 const e={name,type:$('#newType').value,id:crypto.randomUUID(),technique:$('#newTip').value.trim()}
 p.exercises.push(e);lib.push(e);extra(e)
}
function extra(chosen){
 const e=chosen||lib[$('#pick').value];$('dialog').close()
 if(!c.logs.includes(log))c.logs.push(log)
 ;(log.extra??=[]).push({itemId:'extra-'+crypto.randomUUID(),exerciseId:e.id,block:'Вне плана'})
 save();render();const el=$('#card'+(items.length-1));el.open=true;el.scrollIntoView({block:'center'})
}
function report(){return '<h2>План и факт</h2>'+items.map(x=>'<div class="line"><b>'+esc(x.title||ex(x).name)+'</b> · '+esc(x.block)+'<p class="ok">'+(fact(find(x))||'Нет записи')+'</p>'+comparison(x)+'</div>').join('')}
function finish(){if(!checkInputs())return
 if(!items.some(x=>fact(find(x))))return modal('Сначала запиши результат.')
 log.status='completed';save();render();$('#report').scrollIntoView()}

function finishBar(){return '<div class="finish">'+btn('Завершить тренировку','finish()','primary')+'</div>'}
function dayView(){
 if(db.welcome)return '<section class="panel welcome"><h1>ClimbLog — дневник тренировок скалолаза</h1>'+
 '<p>Следуй программе, записывай результаты и отслеживай прогресс в одном месте.</p>'+
 '<p class="muted">Загрузи тренировочную программу из ChatGPT или познакомься с приложением на примере демонстрационной тренировки.</p>'+
 btn('Загрузить программу','upload.click()','primary wide')+
 btn('Открыть демотренировку','openDay(today)','wide')+'</section>'
 return '<div class="row"><h1>'+fmt(db.day,{month:'long',year:'numeric'}).replace(/^./,s=>s.toUpperCase())+'</h1>'+btn(ic(1)+' Календарь','go(1)')+'</div>'+days(shift(db.day,-((date(db.day).getDay()+6)%7)),7)+
 '<div class="hero"><em>'+(p.cycleId==='preview'?'ДЕМО  /  ':'')+(session?'НЕДЕЛЯ '+esc(session.week):'ОТДЫХ')+'</em><h2>'+esc(session?p.goal:'День отдыха')+'</h2>'+fmt(db.day)+(items.length?' · ':'')+'<span id="total">'+meter(items,true)+'</span></div>'+
 (!session&&!items.length?'<p>Сегодня тренировки по плану нет. Отдыхай или добавь внеплановую активность.</p>':'')+
 '<div class="row"><h2>Упражнения</h2>'+btn('Добавить упражнение','add()')+'</div>'+grouped()+
 (log.status==='completed'?'<div class="panel" id="report">'+report()+'</div>'+assistantTools():items.length?finishBar():'')
}
function move(n){let d=date(month);d.setMonth(d.getMonth()+n);month=iso(d);render()}
function cycles(){return '<h1>Циклы</h1>'+db.cycles.map((x,i)=>btn(esc(x.p.goal)+' · '+(x.p.cycleId==='preview'?'Демонстрация':fmt(x.p.sessions[0].date,{day:'numeric',month:'short',year:'numeric'})),'activate('+i+')','wide '+(c===x?'primary':''))).join('')+'<div class="panel"><div class="row">'+'<button aria-label="Предыдущий месяц" onclick="move(-1)">←</button>'+fmt(month,{month:'long',year:'numeric'})+'<button aria-label="Следующий месяц" onclick="move(1)">→</button>'+'</div>'+days(month,new Date(date(month).getFullYear(),date(month).getMonth()+1,0).getDate(),true)+'<small>Фиолетовый — занятие · Мятный — завершено</small></div>'+btn('Загрузить программу','upload.click()')}
function activate(i){db.active=i;openDay(db.cycles[i].p.sessions[0].date)}
function exportResult(r){
 const actual=rows(r)
 const result=r.sets?{...r,sets:actual}:{...r}
 for(const key of ['variant','grip','edgeMm','side','support']){
   const values=new Set(actual.map(o=>o[key]??r[key]))
   if(values.size===1)result[key]=[...values][0]
   else delete result[key]
 }
 return result
}
function assistantTools(){
 return '<section class="line"><h2>Разбор цикла в ChatGPT</h2><small>Кнопка скачает журнал в JSON и скопирует запрос. Приложи файл к запросу в ChatGPT.</small>'+
 btn('Подготовить анализ в ChatGPT','prepareAnalysis()','primary wide')+
 '<div id="copyState" role="status"></div></section>'
}
async function prepareAnalysis(){
 if(!checkInputs())return
 const state=$('#copyState')
 if(!c.logs.some(l=>l.results.some(fact))){
   state.textContent='Сначала запиши результат в этом цикле.'
   return
 }
 const prompt='Проанализируй приложенный ClimbLog.json за цикл «'+p.goal+'» ('+p.cycleId+'). Сопоставь задания из revisions с результатами sessions по sessionId и itemId. Раздели завершённые занятия, черновики и дни без записей. Не считай пропуски данных нулевым результатом. Подробные подходы учитывай один раз. Покажи таблицу плана, факта и отклонений по блокам. Сравни нагрузку, объём и RPE только при совпадении упражнения, варианта, хвата, стороны, опоры и глубины зацепа. Отметь, где данных недостаточно. Перечисли наблюдения и отдельно гипотезы. Предложи корректировки и черновик следующего цикла в формате программы из revisions, сохраняя ID упражнений. Недостающие цели и даты уточни у меня.'
 exportJournal()
 try{
   await navigator.clipboard.writeText(prompt)
   state.textContent='Запрос скопирован. Приложи скачанный JSON и вставь текст в ChatGPT.'
 }catch{
   state.innerHTML='<label>Скопируй запрос вручную<textarea readonly rows="7"></textarea></label>'
   state.querySelector('textarea').value=prompt
   state.querySelector('textarea').select()
 }
}
function exportJournal(){
 const data={version:1,cycleId:p.cycleId,revisions:[p],sessions:c.logs.map(l=>({...l,results:l.results.map(exportResult)}))}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='ClimbLog.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function render(){
 c=db.cycles[db.active];p=c.p
 lib=[...p.exercises,...catalog.filter(e=>!p.exercises.some(x=>x.id===e.id))].map(e=>({...e,type:e.type||catalog.find(a=>a.id===e.id)?.type||'ОФП'}))
 session=p.sessions.find(s=>s.date===db.day)
 log=c.logs.find(l=>l.date===db.day)||{date:db.day,sessionId:session?.sessionId??null,revision:p.revision,status:'draft',results:[]}
 items=[...(session?.blocks||[]).flatMap(expand),...log.extra||[]]
 $('nav').innerHTML=names.map((n,i)=>btn(ic(i)+n,i?'go('+i+')':'openDay(today)',tab===i?'on':'')).join('')
 $('article').innerHTML=[
 dayView,cycles,
 ()=>'<h1>Упражнения</h1>'+lib.map((e,i)=>btn(esc(e.name)+' · '+esc(e.type),'info('+i+')','wide')).join(''),
 ()=>'<h1>Аналитика</h1><p>История по упражнениям · '+esc(p.goal)+'</p>'+lib.map(e=>{const h=history().filter(a=>a.r.exerciseId===e.id);return h.length?'<div class="panel"><strong>'+esc(e.name)+'</strong>'+h.map(a=>'<div class="line">'+esc(a.date)+' · '+fact(a.r)+'</div>').join('')+'</div>':''}).join('')+(history().length?'':'Запиши первую тренировку, чтобы начать отслеживать прогресс.'),
 ()=>'<h1>Меню</h1><div class="panel"><h2>'+esc(p.goal)+'</h2>Данные хранятся в этом браузере. Экспорт включает только выбранный цикл.'+btn('Загрузить программу','upload.click()','primary wide')+btn('Экспортировать журнал','exportJournal()','wide')+assistantTools()+'</div>'
 ][tab]()
}
function validPlan(x){
 for(const k of [...integers,'holdSec','minutes','kg','workSec','restSec','rpe','edgeMm']){
  if(x[k]==null)continue
  const values=Array.isArray(x[k])?x[k]:[x[k]]
  if(Array.isArray(x[k])&&(values.length!==2||values[0]>values[1]))return false
  if(values.some(v=>!Number.isFinite(v)||v<0||(integers.includes(k)&&!Number.isSafeInteger(v))||
    (k==='rpe'&&v>10)||(['count','sets'].includes(k)&&v<1)))return false
 }
 return true
}
$('#upload').onchange=async function(){
 const f=this.files[0];this.value='';if(!f)return
 try{
 const q=JSON.parse(await f.text())
 const unique=(a,k)=>Array.isArray(a)&&a.length&&a.every(x=>typeof x[k]==='string'&&x[k].trim())&&new Set(a.map(x=>x[k])).size===a.length
 if(q.version!==1||typeof q.cycleId!=='string'||!q.cycleId.trim()||!Number.isInteger(q.revision)||typeof q.goal!=='string'||!unique(q.exercises,'id')||!unique(q.sessions,'sessionId')||!unique(q.sessions,'date'))throw Error()
 if(q.revision<1||!q.goal.trim()||q.exercises.some(e=>typeof e.name!=='string'||!e.name.trim()||(e.type!=null&&(typeof e.type!=='string'||!Object.hasOwn(specs,e.type)))))throw Error()
 for(const s of q.sessions){
 if(iso(date(s.date))!==s.date||!Array.isArray(s.blocks))throw Error()
 const a=s.blocks.flatMap(b=>{if(!Array.isArray(b.items)||b.items.some(x=>x.grips!=null&&(!Array.isArray(x.grips)||!x.grips.length||x.grips.some(g=>typeof g!=='string'||!g.trim()))))throw Error();return b.items})
 if(a.some(x=>!validPlan(x)))return modal('Проверь нагрузку в программе. Значения должны быть неотрицательными, подходы — целыми от 1, RPE — от 0 до 10.')
 if(a.length&&!unique(s.blocks.flatMap(expand),'itemId'))throw Error()
 if(a.length&&(!unique(a,'itemId')||a.some(x=>!q.exercises.some(e=>e.id===x.exerciseId))))throw Error()
 }
 if(db.cycles.some(x=>x.p.cycleId===q.cycleId))return modal('Этот цикл уже загружен. Изменений нет.')
 q.sessions.sort((a,b)=>a.date.localeCompare(b.date));db.cycles.push({p:q,logs:[]});activate(db.cycles.length-1)
 }catch{modal('Не удалось прочитать программу. Проверь формат JSON, даты, ID и ссылки на упражнения.')}
}
try{render()}catch{
 protectJournal()
 db={cycles:[demo()],active:0,day:today};month=today.slice(0,7)+'-01';render()
}
