const center=(x,y,v,n=20,color=white,bold=false)=>label(x,y,v,n,color,'center',bold)
const showdown=()=>['指挥','局间','战报'].includes(s.phase)
const weekDay=()=>s.phase==='总部'?'周一 · 备战':s.phase==='组队'?'周一 · 招募':!reveal&&['战报','冠军'].includes(s.phase)?'周日 · 结算':'周六 · 比赛日'
const opponent=a=>a.rival||rivals[2*a.tier+Number(s.log.some(b=>b.tier===a.tier&&b.week<a.week&&victory(b)))]
const fixture=()=>!s.log.length?'首场比赛':s.log[0].tier!==s.tier?'晋级首战':opponent(s.log[0])===rival()?'再战':'新对手'
let reveal=0,detail=false,rollover=0,reviewMap=0
function beginWeek(){
 detail=false;next(s);tab=0
 if(s.phase==='总部')rollover=1800
}
function weekIntro(){
 const prev=s.log[0],promoted=prev.tier!==s.tier
 rect(0,58,1280,662,'#071427f7')
 center(640,150,promoted?'晋级成功   ·   奖金 +¥1,200':'第 '+prev.week+' 周结束',32,gold,true)
 center(640,216,leagues[prev.tier]+'     破晓   '+prev.score.join(' : ')+'   '+opponent(prev),22,muted)
 const progress=Math.min(1,(1800-rollover)/850)
 rect(290,285,700,3,'#2a4560');rect(290,285,700*progress,3,gold)
 ;['周六比赛','周日结算','周一备战'].forEach((v,i)=>{
  const x=290+i*350,ink=i/2<=progress?gold:muted
  poly(ink,x-9,286,x,277,x+9,286,x,295);center(x,320,v,17,ink)
 })
 center(640,399,'第 '+s.week+' 周   /   '+leagues[s.tier]+'   /   '+fixture(),25,mint)
 badge(440,507,'破晓');badge(840,507,rival())
 center(640,507,'破晓   VS   '+rival(),32,white,true)
 center(640,620,'周六开赛    ·    BO'+leagueBestOf[s.tier]+'    ·    对手实力 '+enemy(s)+'    ·    擅长'+tactics[style(s)],20,muted)
 buttons=[]
}
function badge(x,y,name,size=1){
 const id=rivals.indexOf(name),tone=['#32beff','#a698ff','#fa8553','#897ddc','#bdd7e3','#d1c090','#568df2','#ed738d','#e25d59','#ffb84c'][id]||mint
 c.save();c.translate(x,y);c.scale(size,size)
 poly(tone,-54,-36,0,-56,54,-36,43,18,0,58,-43,18)
 poly('#0a192c',-48,-32,0,-50,48,-32,38,15,0,51,-38,15)
 poly(tone+'44',0,-50,48,-32,38,15,0,51)
 poly(tone,-68,-17,-35,-6,-21,21,-42,9)
 poly(tone,68,-17,35,-6,21,21,42,9)
 center(0,-4,name[0],40,tone,true)
 c.restore()
}
function calendar(){
 const prev=s.log[0]
 rect(50,604,810,64,'#11253b')
 const slots=[prev?'上周  '+opponent(prev)+'  '+prev.score.join(':'):'生涯起点', '周一  备战','周六  '+rival(),'周日  结算']
 slots.forEach((v,i)=>{
  const x=71+i*204
  label(x,636,v,17,i===1?gold:i===0?muted:white,'left',i===1)
  if(i<3)label(x+165,636,'›',24,muted)
 })
}
function lineup(){
 const starter=s.roster[fighterSlot],reserve=s.reserve
 label(50,335,'斗士  ·  1 个首发席位',21,gold,'left',true)
 label(770,335,'其他四名首发',20,muted,'left',true)
 const pair=starter.quickClear?[reserve,starter]:[starter,reserve]
 pair.forEach((p,i)=>{
  const x=50+i*354,active=p===starter,accent=active?mint:muted
  rect(x,356,338,189,'#12263c');rect(x,356,338,3,accent)
  label(x+17,386,p.name,26,white,'left',true)
  label(x+81,386,p.quickClear?'新人':'老将',16,muted)
  label(x+320,386,active?'首发':'替补',18,accent,'right',true)
  label(x+17,420,p.quickClear?'分线推进 · 清线更快，再赶去支援':'抱团强开 · 更快准备正面先手',17,gold)
  label(x+17,452,'实力 '+p.skill+'/'+p.cap+'    周薪 ¥'+p.wage+'    专长 '+heroes[fighterSlot][p.style],17)
  const forecast=fighterAction(s,p.quickClear?1:0,style(s),p,p.style)
  label(x+17,478,'预计'+timing(forecast)+'   ·   '+arrival(forecast),16,forecast.points<0?red:mint)
  trainButton(p,x+16,499,148)
  if(!active)button(x+173,499,149,34,'改为首发',()=>swapFighter(s),true)
 })
 s.roster.forEach((p,i)=>{
  if(i===fighterSlot)return
  const y=356+(i>fighterSlot?i-1:i)*48
  rect(770,y,458,43,'#11253b')
  label(782,y+22,roles[i]+'  '+p.name,17,white)
  label(908,y+22,p.skill+'/'+p.cap+'  ·  '+heroes[i][p.style],16,muted)
  trainButton(p,1082,y+5,135)
 })
 label(50,563,'按双方惯用打法和专长英雄预估。专项训练能缩短准备时间，首发和替补都能练。',16,muted)
 const last=s.log[0]?.field
 if(last)label(50,588,'上周回顾 · '+maps[last.map]+'    '+fieldText(last),17,last.points>0?mint:red)
}
function trainButton(p,x,y,width){
 const gain=trainingGain(s,p)
 button(x,y,width,34,gain>0?'专项训练 +'+gain:'已达上限',()=>{
  const plan=()=>fighterAction(s,p.quickClear?1:0,style(s),p,p.style)
  const fighter=s.roster[fighterSlot]===p||s.reserve===p
  const before=fighter&&timing(plan())
  const trained=train(s,p)
  msg=p.name+' 实力 +'+trained+(fighter?'    '+before+' → '+timing(plan()):'')+'    剩余训练 '+s.energy+' 次'
 },false,gain>0&&s.energy>0)
}
function timing(a){
 return (a.split?'清线支援 ':'先手准备 ')+(a.setup+a.travel)+' 秒'
}
function arrival(a){
 const diff=a.setup+a.travel-a.deadline
 return diff>0?'晚了 '+diff+' 秒':diff===0?'刚好赶上':'提前 '+(-diff)+' 秒'
}
function fieldText(a){
 return a.name+'（'+heroes[fighterSlot][a.hero]+'）'+timing(a)+'，'+arrival(a)+'    ·    对手 '+a.deadline+' 秒到场'
}
function draftedLine(){
 return starters(s).map((p,i)=>p.name+' / '+heroes[i][s.picks[i]]).join('    ·    ')
}
function play(t){
 round(s,t)
 reveal=1600
 detail=false
}
function tick(ms){
 if(reveal>0||rollover>0){
  reveal=Math.max(0,reveal-ms);rollover=Math.max(0,rollover-ms)
  if(!reveal&&s.auto!=null){
   play(s.auto)
   localStorage.setItem(key,JSON.stringify(s))
  }
  draw()
 }
}
function commentary(a){
 if(a.t===a.ai)return a.gap>=0?'双方采用相同打法，破晓赢下了这次交锋':'双方采用相同打法，'+rival()+'赢下了这次交锋'
 const edge=a.counter>0?'我方打法克制对手':'我方打法被对手克制'
 return edge+(a.objective>0?'，我方更适合争夺当前目标':a.objective<0?'，对方更适合争夺当前目标':'')
}
function reason(a){
 if(a.t===a.ai)return '双方打法相同'
 return a.counter>0?'我方战术占优':'对方战术占优'
}
function arena(){
 if(s.phase==='局间'&&!reveal)return intermission()
 if(s.core)return singleMap()
 const r=s.rounds.length,a=s.rounds.at(-1),end=s.phase!=='指挥',won=victory(s)
 const showing=reveal>0,lastWin=a?.gap>=0
 const tint=(showing?lastWin:end?won:true)?mint:red
 const heroTitle=showing?'第 '+r+' 局  ·  '+(lastWin?'小局胜利':'小局失利'):end?(won?'整场胜利':'整场失利'):
  s.score.every(v=>v===2)?'决胜局':s.score[0]===2?'破晓赛点':s.score[1]===2?'对手赛点':'第 '+(r+1)+' 局'
 rect(0,58,1280,662,'#081322')
 const light=c.createRadialGradient(640,224,5,640,224,560)
 light.addColorStop(0,tint+'38');light.addColorStop(1,'#08132200')
 rect(0,58,1280,570,light)
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(1280,0);c.scale(-1,1)}
  poly(i?'#86354755':'#11778355',0,58,295,58,521,319,0,319)
  poly(i?'#e97d8038':'#4ef4ed38',0,305,445,305,456,319,0,319)
  c.restore()
 }
 center(640,90,leagues[s.tier]+'     /     '+maps[s.map]+'     /     五局三胜',18,muted)
 const pulse=showing?Math.sin(Math.PI*reveal/1600):0
 center(640,146,heroTitle,42+8*pulse,end||showing?tint:gold,true)
 badge(138+20*pulse,213,'破晓');badge(1142-20*pulse,213,rival())
 center(326,206,'破晓',38,mint,true);center(954,206,rival(),38,red,true)
 center(326,254,'我方战队',17,muted);center(954,254,tactics[style(s)],17,muted)
 center(640,230,s.score.join('  :  '),70,white,true)
 for(let i=0;i<5;i++){
  const x=548+46*i
  const color=i<r?s.rounds[i].gap>=0?mint:red:'#354a60'
  poly(color,x-10,298,x,288,x+10,298,x,308)
 }
 if(showing){
  for(let i=0;i<48;i++){
   const rad=(1600-reveal)*(.12+i%7*.04),angle=i*2.4
   const x=640+Math.cos(angle)*rad,y=220+Math.sin(angle)*rad
   if(Math.abs(x-640)>176&&y<310)rect(x,y,4,4,tint)
  }
  center(640,404,tactics[a.t]+'   VS   '+tactics[a.ai],32,white,true)
  center(640,458,commentary(a),21,white)
  center(640,506,reason(a),22,tint)
  center(640,561,end?'本场结束，正在结算':'下一局即将开始',19,muted)
  rect(390,605,500*(1-reveal/1600),3,tint)
  buttons=[]
  return
 }
 if(end)return settlement(won)
 const focus=focusAt(s,r)
 if(a){
  center(640,360,'第 '+r+' 局'+(lastWin?'胜利':'失利')+'     '+tactics[a.t]+'  vs  '+tactics[a.ai]+'      '+reason(a),20,lastWin?mint:red)
  center(640,396,commentary(a),18,muted)
 }else{
  center(640,355,'破晓首发    '+s.picks.map((v,i)=>heroes[i][v]).join('   ·   '),20,mint)
  center(640,390,'对方首发    '+s.foes.map((v,i)=>heroes[i][v]).join('   ·   '),18,muted)
 }
 center(640,451,'第 '+(r+1)+' 局    /    '+['开局抢线',objectives[s.map],'争夺首领','高地对峙','最终决战'][r],27,gold,true)
 center(640,496,'先赢三局拿下本场。金色表示适合当前目标的战术。',17,muted)
 tactics.forEach((v,i)=>{
  const x=50+i*398
  button(x,536,376,72,v+'   ·   '+s.picks.filter(h=>h===i).length+' 名适配',()=>play(i),i===focus)
  center(x+188,639,'克制'+tactics[(i+2)%3],17,muted)
 })
}
function seriesStrip(y){
 const count=seriesBestOf(s),width=951/count
 label(50,y,matchFormat(s)+'   破晓 '+s.score.join(' : ')+' '+rival(),18,white,'left',true)
 s.series.maps.forEach((map,i)=>{
  const result=s.series.results[i]
  const active=s.phase==='局间'?i===s.series.results.length:s.phase!=='战报'&&map===s.map
  const status=result?(result.core[1]===0?'胜':'负'):s.phase==='战报'?'未赛':active?(s.phase==='局间'?'下图':'当前'):'待赛'
  const color=result?(result.core[1]===0?mint:red):active?gold:muted
  const x=279+i*width
  rect(x,y-14,width-8,28,active?'#23394d':'#102033')
  label(x+9,y,(i===count-1?'决胜图':'第'+(i+1)+'图')+'  '+maps[map]+'  '+status,count===5?16:18,color,'left',active)
 })
}
function intermission(){
 const i=s.series.results.length,last=s.series.results[i-1]
 const next=s.series.maps[i],won=last.core[1]===0
 const nextLabel=i===seriesBestOf(s)-1?'决胜图':['','第二图','第三图','第四图'][i]
 rect(0,58,1280,662,'#081322f2')
 center(640,105,leagues[s.tier]+'     /     '+matchFormat(s)+'     /     周六比赛日',19,muted)
 badge(245,223,'破晓');badge(1035,223,rival())
 center(640,174,won?'拿下第 '+i+' 图':'失掉第 '+i+' 图',37,won?mint:red,true)
 center(640,239,'破晓   '+s.score.join('  :  ')+'   '+rival(),42,white,true)
 rect(50,291,1180,2,'#263b51')
 seriesStrip(323)
 center(640,400,maps[last.map]+'    ·    核心 '+last.core.join(' : ')+'    ·    '+reason(last.rounds.at(-1)),21,muted)
 center(640,484,nextLabel+'    /    '+maps[next],32,gold,true)
 center(640,538,'重新禁选英雄，双方核心恢复至 100。',20,muted)
 if(s.matchLineup)center(640,583,'本场首发    '+starters(s).map(p=>p.name).join('   ·   '),19,mint)
 button(402,654,476,38,'进入'+nextLabel+'  ·  英雄禁选',()=>nextMap(s),true)
}
function coreReview(match){
 label(58,348,'交锋',16,muted);label(245,348,'破晓  /  '+rival(),16,muted);label(501,348,'推进结果',16,muted);label(750,348,'双方核心剩余耐久',16,muted)
 match.rounds.forEach((b,i)=>{
  const y=382+i*43,color=b.gap>=0?mint:red
  label(58,y,eventName(match,i),17,color)
  label(245,y,tactics[b.t]+' vs '+tactics[b.ai],17)
  label(501,y,(b.gap>=0?'我方':'对方')+'推进，'+(b.gap>=0?'敌':'我')+'方核心损失 '+b.damage+' 点',17,color)
  for(const side of [0,1]){
   const x=side?866:850-b.core[0]
   rect(side?866:750,y-3,100,6,'#2a405a')
   rect(x,y-3,b.core[side],6,side?red:mint)
  }
  label(1220,y,'破晓  '+b.core[0]+'     /     '+rival()+'  '+b.core[1],17,white,'right')
 })
 const action=match.rounds.find(b=>b.field)?.field
 if(action)center(640,580,fieldText(action)+(action.drills?'    ·    训练节省 '+action.drills+' 秒':'')+(action.matched?'    ·    使用专长英雄':''),17,action.points>0?mint:red)
}
function settlement(won){
 const a=s.log[0],promote=s.wins===2,champ=promote&&s.tier===4
 const nextName=rivals[s.tier*2+s.wins]
 if(detail&&s.core){
  if(s.series){
   const width=1188/seriesBestOf(s)
   s.series.results.forEach((m,i)=>{
    button(50+i*width,292,width-10,39,'第 '+(i+1)+' 图  '+maps[m.map]+'  ·  '+(m.core[1]===0?'胜':'负'),()=>reviewMap=i,i===reviewMap)
   })
  }
  coreReview(s.series?s.series.results[reviewMap]:s)
 }else if(detail){
  center(640,350,'上版赛制   ·   我方战术在前',17,muted)
  s.rounds.forEach((b,i)=>center(640,390+i*38,'第 '+(i+1)+' 局    '+tactics[b.t]+' vs '+tactics[b.ai]+'     '+(b.gap>=0?'胜利':'失利'),18,b.gap>=0?mint:red))
 }else{
  center(640,365,champ?'全球赛两胜，冠军属于破晓！':promote?'晋级 '+leagues[s.tier+1]+'    ·    晋级奖金 ¥1,200':leagues[s.tier]+'   '+s.wins+' / 2 胜    ·    还差 '+(2-s.wins)+' 胜'+(s.tier===4?'夺冠':'晋级'),26,gold,true)
  const action=a.field
  center(640,414,action?'斗士表现    '+maps[action.map]+'    ·    '+fieldText(action):s.core?(s.series?maps[s.map]+'    ·    ':'')+eventName(s,s.rounds.length-1)+'   ·   '+reason(s.rounds.at(-1)):'第 '+s.rounds.length+' 局'+(won?'获胜':'落败')+'    '+reason(s.rounds.at(-1)),18,action?(action.points>0?mint:red):muted)
  center(640,465,'本周净收入  +¥'+a.income+'      奖金 ¥'+a.prize+'  +  赞助 ¥'+(560+s.base[1]*180)+'  −  周薪 ¥'+wage(s),20)
  center(640,511,starters(s).map((p,i)=>p.name+' +'+a.growth[i]).join('       '),21,mint)
  if(!champ)center(640,564,'第 '+s.week+' 周结束    →    第 '+(s.week+1)+' 周六    '+(won?'新对手  ':'再战  ')+nextName,22,white,true)
 }
 button(212,603,240,59,detail?'返回结算':s.series?'逐图复盘':s.core?'攻防复盘':'逐局复盘',()=>{detail=!detail;reviewMap=0})
 button(476,603,592,59,champ?'捧起冠军奖杯':'前往第 '+(s.week+1)+' 周  ·  '+(promote?'晋级迎战':won?'迎战':'再战')+nextName,beginWeek,true)
}

function singleMap(){
 rect(0,58,1280,224,'#081322aa')
 const r=s.rounds.length,a=s.rounds.at(-1),end=s.phase==='战报'
 const done=end&&!reveal,won=victory(s),color=a?.gap>=0?mint:red
 const shown=done&&detail&&s.series?s.series.results[reviewMap]:s
 center(640,94,leagues[s.tier]+'     /     '+matchFormat(s)+(s.series?'  先赢 '+matchTarget(s)+' 图':'  单图定胜负')+'     /     '+maps[shown.map],19,muted)
 badge(130,202,'破晓');badge(1150,202,rival())
 ;[mint,red].forEach((tone,i)=>{
  const x=i?800:220
  label(x,168,i?rival():'破晓',30,tone,'left',true)
  label(x+260,170,'核心  '+shown.core[i]+' / 100',20,white,'right')
  rect(x,202,260,12,'#33465d')
  rect(x,202,2.6*shown.core[i],12,tone)
  label(x,247,i?'偏好  '+tactics[style(s)]:'专长匹配  '+shown.picks.filter((h,j)=>h===starters(s)[j].style).length+' / 5',18,muted)
 })
 if(done){
  center(640,171,(s.series?'系列赛':'单图')+(won?'胜利':'失利'),32,won?mint:red,true)
  center(640,234,s.score.join(' : '),48,white,true)
  if(s.series&&!detail)seriesStrip(291)
  return settlement(won)
 }
 center(640,178,reveal?'第 '+r+' 次交锋':'第 '+(r/2+1)+' 次指挥',30,gold,true)
 center(640,235,'核心归零即告负',19,white)
 if(s.series)seriesStrip(281)
 rect(50,308,1180,2,'#263b51')
 if(reveal){
  center(640,358,eventName(s,r-1)+'    /    '+(a.gap>=0?'敌':'我')+'方核心 −'+a.damage,32,color,true)
  center(640,420,'破晓  '+tactics[a.t]+'      对阵      '+rival()+'  '+tactics[a.ai],21)
  center(640,470,commentary(a),20,muted)
  if(a.field)center(640,510,fieldText(a.field),21,a.field.points>0?mint:red,true)
  center(640,552,end?'核心已摧毁，进入周结算':s.phase==='局间'?'单图结束，准备下一张地图':s.auto!=null?'沿用战术，自动推进至'+eventName(s,r):'准备下一次指挥',22,gold)
  rect(390,600,500*(1-reveal/1600),3,color)
  buttons=[]
  return
 }
 if(a){
  s.rounds.slice(-2).forEach((b,i)=>center(640,342+i*37,eventName(s,r-2+i)+'     '+tactics[b.t]+' vs '+tactics[b.ai]+'     '+reason(b)+'     '+(b.gap>=0?'敌':'我')+'方核心 −'+b.damage,19,b.gap>=0?mint:red))
  if(a.field)center(640,415,fieldText(a.field),18,a.field.points>0?mint:red)
 }else{
  center(640,342,'破晓首发    '+draftedLine(),20,mint)
  center(640,379,'对方首发    '+s.foes.map((h,i)=>heroes[i][h]).join('    ·    '),18,muted)
 }
 const stages=r===4?[r]:[r,r+1]
 const fighter=r===0&&s.matchLineup?s.matchLineup[fighterSlot].name:null
 const orders=[fighter?fighter+'带队先手开团':'全队集合，抢先开团',
  fighter?fighter+'先清兵，再赶去支援':'分头推线，牵制对手','保持距离，边退边打']
 center(640,450,r===4?'最后一次交锋   ·   '+eventName(s,r):'同一战术用于两次交锋     ① '+eventName(s,r)+'     →     ② '+eventName(s,r+1),23,gold,true)
 center(640,486,r===4?'赢下这次交锋就能摧毁敌方核心。':'赢下交锋就能攻击敌方核心。金色标出适合当前任务的打法。',18,white)
 tactics.forEach((v,i)=>{
  const x=50+i*398,bonus=stages.filter(j=>focusAt(s,j)===i)
  const allies=s.picks.flatMap((h,j)=>h===i?[heroes[j][h]]:[])
  const target=bonus.map(j=>eventName(s,j)).join('、')
  rect(x,569,376,97,'#10253a')
  button(x,510,376,59,v+'   ·   '+orders[i],()=>play(i),bonus.length>0)
  buttons.at(-1).h=156
  center(x+188,588,target?'适合'+target:'可应对对手的'+tactics[(i+2)%3],16,target?gold:white)
  center(x+188,617,allies.length?'擅长此打法：'+allies.join('、'):'我方没有擅长此打法的英雄',16,muted)
  const plan=fighter&&i!==2?fighterAction(s,i,style(s)):null
  center(x+188,646,plan?fighter+'预计'+timing(plan)+'，'+arrival(plan):'小心对方'+tactics[(i+1)%3],16,plan?(plan.points<0?red:mint):white)
 })
}
