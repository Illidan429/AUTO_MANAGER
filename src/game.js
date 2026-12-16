const gold='#ffcf82',mint='#64e8da',white='#edf5ff',muted='#9bb3cd',red='#ff9484'
const key='dawn.career.v1'
const guideKey=key+'.guide'
let guideSetting=localStorage.getItem(guideKey)
const guided=()=>!confirming&&(guideSetting===null?s.week===1:guideSetting==='on')
function advice(){
 const phase=s.phase,i=s.roster.length
 if(phase==='组队'){
  const reserve=(4-i)*180
  return [0,'签下'+roles[i]+'  ·  第 '+(i+1)+' 个位置，共 5 个',
   i===fighterSlot?'两名老手都擅长正面争夺。签齐五人后，清线型新人会加入。':'实力决定当前表现，潜力是训练上限。左边的新人更适合长期培养。',
   s.cash<650+reserve?'要留 ¥'+reserve+' 补齐后面的席位，这次只能签新人。':
   '右边的主力现在强 6 点。'+(i===0?'先签新人，留 ¥700 升级训练室。':'签约费只付一次，周薪每场赛后扣除。')]
 }
 if(phase==='总部'){
  if(tab===1)return [1,'换人前，先比较实力和上限','左边是现役选手，右边是候选人。斗士转会保留逐溪。','每周名单在比赛日确认。']
  if(tab===2)return [1,'升级会立即生效，之后每周都能受益','训练室提高单次收益，教练组增加次数，直播间增加收入。','想培养新人，可以先升级训练室，再回「阵容训练」练人。']
  if(tab===3)return [1,'每周打一场，累计两胜晋级','失利不会扣掉已经拿到的胜场。每次晋级还能拿到 ¥1,200。','回「阵容训练」备战，或直接进入比赛。']
  return [1,'安排本周训练','所有签约队员都能使用本周的训练机会。','周六查看对手情报，再定五人名单。']
 }
 if(phase==='比赛日')return [1,'选定本场的五名队员','默认沿用上一次。先取消一名，再选择其他队员。','名单锁定至整场结束，每张地图可以重新部署。']
 if(phase==='地图禁用')return [2,'先禁掉对手擅长的地图','禁用后双方都不能选。'+rival()+'偏好'+tactics[style(s)]+'，可以禁掉金色标记的地图。',mapInstructions(true)]
 if(phase==='地图选择')return [2,s.series?'选一张适合队员的首图':'选一张适合队员的地图','争夺地图目标和决战时，优先考虑队员擅长的打法。',mapInstructions(false)]
 if(s.prepVersion&&phase.startsWith('英雄'))return [3,'为全队争抢英雄','同一英雄只能被禁选一次，角色标签供参考。','先抢英雄，再逐一分给选手。']
 if(phase==='本图部署')return [4,'安排本图的阵容和开局','同一列先点一个对象，再点另一个交换。','点分路切换路线；比赛开场执行所选战术。']
 if(phase==='英雄禁用'){
  const lineup=starters(s),j=style(s),i=lineup.findIndex(p=>p.style!==j)
  return [3,i<0?'点一个英雄，禁止双方使用':'建议禁用'+heroes[i][j]+'，限制对手的'+tactics[j],
   i<0?'双方都偏好同一种战术，可以保留红色列的英雄，选人时先抢。':'红色列是对手强项。我方'+roles[i]+lineup[i].name+'擅长'+tactics[lineup[i].style]+'，禁掉它影响小。',
   '对手也会禁一名英雄，接下来每个位置各选一人。']
 }
 if(phase==='英雄选择')return [3,'为'+starters(s)[s.picks.length].name+'选英雄  ·  '+(s.picks.length+1)+' / 5',
  '选手用拿手英雄更有优势。斗士还可以更快赶到争夺地点。','专长被禁时，可以围绕地图优势「'+tactics[s.map%3]+'」选人。对手会跟选同位置。']
 if(phase==='指挥'&&s.core)return [4,leagues[s.tier]+' '+matchFormat(s),s.series?'击破对方核心拿下一图，先赢 '+matchTarget(s)+' 图赢下整场。':'击破对方核心即获胜。','前两次指挥各覆盖两次交锋。']
 if(phase==='指挥')return [4,'第 '+(s.rounds.length+1)+' 局  ·  先赢 3 局拿下本场',
  '金色表示适合当前目标的打法，选定后自动播报。',
  '对手偏好'+tactics[style(s)]+'，也可能变招。']
 if(phase==='冠军')return [5,'你带领破晓赢得了全球冠军','下方是最近五场的战绩。','想尝试另一套阵容，可点击「重开」开启新生涯。']
 return [5,s.wins===2?(s.tier===4?'全球赛两胜，去捧杯吧！':'已拿到两胜，点击右下角晋级'):'还差 '+(2-s.wins)+' 场胜利'+(s.tier===4?'就能夺冠':'即可晋级'),
  '复盘可查看双方战术、队员行动和核心损伤。',
  (victory(s)?'赢球首发实力 +1。':'输球首发实力 +2，已有胜场保留。')+'达到潜力上限后停止成长。']
}
function guidePanel(){
 const [step,title,one,two]=advice()
 rect(625,73,605,164,'#071524ed');rect(625,73,3,164,gold)
 ;['组队','备战','地图','英雄','指挥','战报'].forEach((v,i)=>{
  label(650+i*95,98,(i<step?'✓ ':i+1+' ')+v,16,i===step?gold:i<step?mint:muted)
  if(i<5)label(720+i*95,98,'›',17,muted)
 })
 label(650,137,title,21,white,'left',true)
 label(650,174,one,16,white)
 label(650,206,two,16,muted)
}
let s=restore(JSON.parse(localStorage.getItem(key)||'null')||fresh()),c,tex,buttons=[],hover,tab=0,msg='',confirming=false
let boardView='',assignment=null
if(s.auto!=null)reveal=1600
const rival=()=>rivals[s.tier*2+Math.min(1,matchWins(s))]
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function label(x,y,str,n=20,color=white,align='left',bold=false){
 c.font=(bold?'bold ':'')+n+'px "Microsoft YaHei",sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function poly(color,...points){
 c.fillStyle=color;c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.closePath();c.fill()
}
function button(x,y,w,h,title,fn,primary=false,enabled=true){
 const hot=enabled&&hover===x+','+y
 rect(x,y,w,h,!enabled?'#192938':primary?hot?'#ffe0a6':gold:hot?'#27516a':'#1a344b')
 rect(x,y,w,1,primary&&enabled?'#ffeacd':'#38536b')
 label(x+w/2,y+h/2,title,18,!enabled?'#668097':primary?'#192333':white,'center',true)
 if(enabled){
  const entry={x,y,w,h,title,fn}
  buttons.push(entry)
  return entry
 }
}
function landscape(){
 const sky=c.createLinearGradient(0,0,1200,250)
 ;['#101a33','#1b3658','#485780','#ce7863'].forEach((v,i)=>sky.addColorStop(i/3,v))
 rect(0,0,1280,250,sky)
 let glow=c.createRadialGradient(1010,124,10,1010,124,230)
 glow.addColorStop(0,'#ffdb8e');glow.addColorStop(1,'#fca57500');rect(770,0,480,250,glow)
 c.beginPath();c.arc(1010,127,66,0,7);c.fillStyle='#ffe0a3';c.fill()
 for(let i=0;i<105;i++)rect(i*173%1280,i*77%200,2,2,'#fff6d588')
 for(let j=0;j<3;j++){
  for(let i=-1;i<15;i++){
   let x=i*105+j*57,y=80+Math.sin(i*8+j)*43+j*54
   poly(['#535574','#333e60','#16283e'][j],x-130,252,x,y,x+140,252)
   poly('#ffc99032',x,y,x+140,252,x+43,y+61,x+25,y+50)
  }
 }
 for(const [x,y,w] of [[898,139,28],[932,100,38],[981,148,22],[862,177,20],[1030,178,20],[914,162,35]]){
  poly('#142039',x,250,x,y,x-5,y,x+w/2,y-44,x+w+5,y,x+w,y,x+w,250)
  rect(x+w/2,y-60,1,22,gold);poly('#cc624b',x+w/2,y-59,x+w/2+32,y-53,x+w/2,y-48)
  for(let i=0;i<3;i++)rect(x+w/2-2,y+8+16*i,4,9,gold)
 }
 poly('#0c182a',660,250,847,203,954,182,1080,220,1280,164,1280,255)
 const shade=c.createLinearGradient(0,0,780,0);shade.addColorStop(0,'#071427fa');shade.addColorStop(1,'#07142700');rect(0,0,800,250,shade)
}
function crest(x,y,i){
 const color=[mint,gold,'#95bbff','#be9eff',red][i]
 c.save();c.translate(x,y);c.rotate(Math.PI/4);rect(-16,-16,32,32,color);rect(-14,-14,28,28,'#12243a');c.restore()
 label(x,y,['◆','✦','➶','✧','✚'][i],21,color,'center')
}
function draw(){
 buttons=[]
 if(!confirming&&!rollover&&(boardView||s.phase==='比赛日'||s.prepVersion&&!showdown()&&s.phase!=='冠军')){
  if(boardView)reviewPreparation()
  else if(s.phase==='比赛日')matchDayScreen()
  else newPreparation()
  tex.refresh();return
 }
 rect(0,0,1280,720,'#091424');landscape()
 rect(0,252,1280,468,"#091424");rect(0,0,1280,58,'#081321ed')
 crest(49,29,1);label(83,29,'破 晓 战 队',22,white,'left',true)
 label(245,30,'第 '+s.week+' 周    /    '+weekDay(),17,muted)
 label(720,30,'综合实力   '+(s.roster.length===5?avg(s):'—'),18,mint)
 label(884,30,'资金   ¥ '+s.cash.toLocaleString(),19,gold)
 button(1095,10,74,38,'全屏',fullscreen)
 button(1179,10,76,38,'重开',()=>confirming=true)
 if(!confirming&&(!showdown()||s.phase==='指挥'))button(490,10,144,38,guided()?'收起引导':'教练引导',()=>{
  guideSetting=guided()?'off':'on';localStorage.setItem(guideKey,guideSetting)
 })
 if(rollover){weekIntro();tex.refresh();return}
 if(showdown()&&!confirming){
  arena()
  if(!reveal){
   const hints=[]
   if(s.phase==='指挥'){
    if(guided())hints.push('如果对方选择'+tactics[style(s)]+'，可以用'+tactics[(style(s)+1)%3]+'应对。')
   }
   label(48,695,hints.join('   ')||'自动保存开启',16,muted)
  }
  tex.refresh();return
 }
 if(guided())guidePanel()
 label(50,99,(s.phase==='总部'?fixture():'第 '+(s.tier+1)+' 级')+'    /    '+leagues[s.tier]+'     ·     '+s.wins+' / 2 胜',18,gold)
 label(48,152,s.phase==='组队'?'组建你的网吧队':s.phase==='冠军'?'世界之巅':(s.phase==='总部'?'周六迎战   ':'破晓   VS   ')+rival(),40,white,'left',true)
 const subtitle=s.phase==='组队'?'你是破晓的教练。签齐五人，赢两场网吧赛，向全球冠军进发。':
  s.phase==='冠军'?'从网吧到全球冠军，破晓捧起了奖杯。':'对手实力  '+enemy(s)+'      偏好  '+tactics[style(s)]+'      周薪  ¥ '+wage(s)+'      赞助  ¥ '+(560+s.base[1]*180)
 label(50,208,subtitle,18)
 if(!guided()&&!confirming&&s.phase!=='组队'){
  badge(1080,153,rival(),1.22)
  center(885,158,s.phase==='总部'?fixture():s.phase,26,white,true)
 }
 if(confirming){
  label(640,360,'确定清除当前生涯？',30,white,'center')
  button(405,440,220,58,'保留存档',()=>confirming=false)
  button(655,440,220,58,'重新组队',()=>{s=fresh();detail=false;confirming=false;tab=0;boardView='';assignment=null},true)
 }else if(s.phase==='组队')recruit()
 else if(s.phase==='总部')home()
 else if(s.phase==='冠军')history()
 else match()
 label(48,697,msg||'自动保存开启     /     F 全屏',16,msg?gold:muted)
 tex.refresh()
}
function recruit(){
 const i=s.roster.length
 label(50,284,'首发席位     '+(i+1)+' / 5      ·      '+roles[i],23,gold)
 for(let b=0;b<2;b++){
  const p=prospect(s,i,b),x=50+600*b
  rect(x,318,578,244,'#12263c');rect(x,318,578,3,b?gold:mint)
  crest(x+45,374,i);label(x+90,374,p.name,30,white,'left',true)
  const profile=i===fighterSlot?['本地老手','联赛老手'][b]:['潜力新人','即战主力'][b]
  label(x+540,374,profile,19,b?gold:mint,'right')
  label(x+30,428,'实力  '+p.skill+'    潜力  '+p.cap+'    周薪  ¥'+p.wage+'    擅长  '+tactics[p.style],19)
  button(x+30,477,518,55,'签约   ¥ '+p.fee,()=>{
   s.cash-=p.fee;s.roster.push(p);if(i===4)enterClub(s)
  },!guided()||!b,s.cash-p.fee>=(4-i)*180)
 }
 label(50,618,'已签约     '+(s.roster.map(p=>p.name).join('     /     ')||'等待第一名队员加入'),20,muted)
}
function home(){
 ;['阵容训练','转会市场','基地建设','赛程战绩'].forEach((v,i)=>button(50+i*169,261,160,46,v,()=>tab=i,i===tab))
 label(1228,285,'本周训练次数    '+s.energy,19,mint,'right')
 if(tab===0)lineup()
 if(tab===1)s.roster.forEach((starter,i)=>{
  const y=322+i*55
  const replacingReserve=i===fighterSlot&&starter.quickClear
  const p=replacingReserve?s.reserve:starter
  rect(50,y,1178,51,i%2?'#101f33':'#13263c');crest(86,y+25,i)
  label(125,y+26,roles[i]+(replacingReserve?'替补':''),18,muted);label(211,y+26,p.name,20,white,'left',true)
  label(320,y+26,'实力  '+p.skill+' / '+p.cap,18,mint)
   const q=prospect(s,i,1)
   label(480,y+26,'→   '+q.name+'    '+q.skill+' / '+q.cap+'    '+tactics[q.style]+'    周薪 ¥'+q.wage,18)
   button(978,y+5,232,41,'替换签约  ¥'+q.fee,()=>{
    s.cash-=q.fee
    if(replacingReserve)s.reserve=q
    else s.roster[i]=q
    msg=p.name+' 离队，'+q.name+' 加入'
   },false,s.cash>=q.fee&&!clubPlayers(s).some(a=>a.name===q.name))
 })
 if(tab===2)['训练室','直播间','教练组'].forEach((v,i)=>{
  const x=50+398*i,n=s.base[i],cost=(n+1)*700
  rect(x,330,380,246,'#12263c');label(x+28,380,v+'    Lv.'+n,26,gold)
  label(x+28,438,['每次专项训练额外 +1','每周赞助增加 ¥180','每周增加 1 次训练'][i],19)
  button(x+25,495,330,55,n===3?'已满级':'升级   ¥'+cost,()=>{s.cash-=cost;s.base[i]++;if(i===2)s.energy++},false,n<3&&s.cash>=cost)
 })
 if(tab===3)history()
 calendar()
 button(885,610,343,58,'进入周六比赛  ·  '+rival()+'  BO'+leagueBestOf[s.tier],()=>matchDay(s),true)
}
function history(){
 label(50,342,leagues.join('    ›    '),21,gold)
 if(!s.log.length)label(50,405,'首战尚未开始。每级累计两胜即可晋级，晋级奖金 ¥1,200。')
 s.log.slice(0,5).forEach((a,i)=>{
  const format=a.mapsPlayed?'BO'+(a.bestOf??3):a.core?'BO1 '+maps[a.map]:'旧赛制'
  label(50,391+43*i,'第 '+a.week+' 周      '+leagues[a.tier]+'    对阵 '+opponent(a)+'    '+format+'    '+a.score.join(' : ')+'      净收入 ¥'+a.income+'      全队成长 +'+a.growth.reduce((x,y)=>x+y),20,victory(a)?mint:red)
 })
}
function mapInstructions(first){
 if(!s.series)return first?'双方各禁一张地图，你先禁。':'对手禁用了'+maps[s.aiBan]+'，从剩余两张中选出战场。'
 if(seriesBestOf(s)===3)return first?'从四张图中禁用一张，留下 BO3 的三张地图。':'你选首图，对手选第二图，余下一张留作决胜图。'
 return first?'七张图中双方各禁一张，留下 BO5 的五张地图。':'你选首图，对手选第二图，其余三图按图池顺序出战。'
}
const playerSpecial=(p,role)=>role===fighterSlot?(p.quickClear?'清线支援':'正面先手'):tactics[p.style]
function match(){
 const phase=s.phase
 const lineup=starters(s)
 const hero=id=>heroes[Math.floor(id/3)][id%3]
 const mapPhase=phase.startsWith('地图')
 const long=s.series&&seriesBestOf(s)===5
 label(50,284,phase+' · '+matchFormat(s)+(mapPhase||s.series?'':'    /    '+maps[s.map]),24,gold)
 if(s.series&&!mapPhase)seriesStrip(251)
 if(mapPhase){
  const first=phase==='地图禁用'
  label(340,285,mapInstructions(first),18,muted)
  s.pool.forEach((m,i)=>{
   const x=50+298*(i%4), y=long?318+176*Math.floor(i/4):333
   const fit=lineup.filter(p=>p.style===m%3).length
   const action=first?'禁用':s.series?'选定首图':'选定'
   rect(x,y,282,long?162:280,'#12263c')
   label(x+24,y+(long?26:45),maps[m],long?23:26,white,'left',true)
   label(x+24,y+(long?56:100),objectives[m],18,muted)
   label(x+24,y+(long?87:147),'优势战术   '+tactics[m%3]+(long&&!first?'  ·  '+fit+' 人擅长':''),long?16:19,mint)
   if(!long&&!first)label(x+24,y+177,fit+' 名队员擅长',16,muted)
   button(x+20,y+(long?110:200),242,long?36:55,action,()=>first?veto(s,m):chooseMap(s,m),!first||guided()&&m%3===style(s))
  })
 }else if(phase==='英雄禁用'){
  label(340,285,'双方各禁一名英雄。优先限制对手偏好的战术。',18,muted)
  if(long)button(931,267,294,40,'按推荐完成本图禁选',()=>quickDraft(s))
  tactics.forEach((v,j)=>label(385+j*325,341,v,19,j===style(s)?red:mint,'center'))
  heroes.forEach((row,i)=>{
   label(50,394+i*58,roles[i],19)
   row.forEach((v,j)=>button(235+j*325,369+i*58,300,49,v,()=>ban(s,i*3+j),guided()&&j===style(s)&&i===lineup.findIndex(p=>p.style!==j)))
  })
 }else if(phase==='英雄选择'){
  const i=s.picks.length,p=lineup[i]
  label(390,284,'我方禁用 '+hero(s.ban)+'     /     对手禁用 '+hero(s.aiBanHero),18,red)
  button(913,327,312,53,'按专长补齐剩余阵容',()=>autoPick(s))
  label(50,356,roles[i]+'    '+p.name+'     ·     擅长 '+tactics[p.style],24)
  heroes[i].forEach((v,j)=>{
   const x=50+j*398,ok=![s.ban,s.aiBanHero].includes(i*3+j)
   label(x+185,424,tactics[j],19,p.style===j?mint:muted,'center')
   button(x,463,370,68,v+(ok?'':'   已禁用'),()=>pick(s,j),j===p.style,ok)
  })
  label(50,578,'我方    '+s.picks.map((v,i)=>heroes[i][v]).join('    '),18,mint)
  label(50,622,'敌方    '+s.foes.map((v,i)=>heroes[i][v]).join('    '),18,red)
 }
}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}
function hit(p){return buttons.find(b=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h)}
function saveAndDraw(){
 localStorage.setItem(key,JSON.stringify(s))
 draw()
}
window.render_game_to_text=()=>JSON.stringify({...s,tab,msg,reveal,rollover,detail,reviewMap,day:weekDay(),opponent:rival(),guide:guided()?advice():null,origin:'top left, x right y down',buttons:buttons.map(({title,x,y,w,h})=>[title,x+w/2,y+h/2])})
window.advanceTime=ms=>{if(tex)tick(ms)}
new Phaser.Game({type:Phaser.CANVAS,width:1280,height:720,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{update(time,delta){tick(delta)},create(){
 tex=this.textures.createCanvas('board',1280,720);c=tex.context
 this.add.image(0,0,'board').setOrigin(0)
 this.input.keyboard.on('keydown-F',fullscreen)
 this.input.on('pointermove',p=>{
  const b=hit(p),k=b?b.x+','+b.y:''
  if(hover!==k){hover=k;this.input.setDefaultCursor(b?'pointer':'default');draw()}
 })
 let lastPress,dragSource
 this.input.on('pointerdown',p=>{
  dragSource=null
  const b=hit(p);if(!b||!p.leftButtonDown())return
  if(b.swap){dragSource=b.swap;return}
  const now=performance.now()
  const surface=s.phase+boardView
  if(lastPress&&surface!==lastPress.surface&&now-lastPress.time<350&&Math.hypot(p.x-lastPress.x,p.y-lastPress.y)<8)return
  lastPress={surface,time:now,x:p.x,y:p.y}

  msg='';b.fn();saveAndDraw()
 })
 this.input.on('pointerup',p=>{
  const source=dragSource
  dragSource=null
  const b=hit(p)
  if(!source||b?.swap?.field!==source.field)return
  if(source.index===b.swap.index)b.fn()
  else{
   swapAssignment(s,source.field,source.index,b.swap.index)
   assignment=null
  }
  saveAndDraw()
 })
 draw()
}}})
