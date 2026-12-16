// Match day has its own navigation. Keep the whole pool visible during every turn.
function prepHeader(stage,title,context,guide){
 rect(0,0,1280,720,'#091424')
 const banner=c.createLinearGradient(0,0,1280,0)
 banner.addColorStop(0,'#112c46');banner.addColorStop(.62,'#102139');banner.addColorStop(1,'#201f36')
 rect(0,0,1280,153,banner)
 crest(68,37,1)
 label(107,37,'破晓',21,draftBlue,'left',true)
 label(176,37,'VS',15,muted)
 label(218,37,rival(),21,draftRed,'left',true)
 label(313,37,leagues[s.tier]+'    /    第 '+s.week+' 周    /    BO'+leagueBestOf[s.tier],17,muted)
 if(s.series&&s.prepVersion&&stage>=2)label(709,37,'地图比分   '+s.score.join(' : '),18,white)
 button(970,16,161,42,guided()?'收起引导':'教练引导',()=>{
  guideSetting=guided()?'off':'on';localStorage.setItem(guideKey,guideSetting)
 })
 button(1143,16,85,42,'全屏',fullscreen)
 rect(50,73,1178,1,'#2d4259')
 label(50,114,title,30,white,'left',true)
 ;['名单','地图','选英雄','部署'].forEach((v,i)=>{
  const x=742+i*125
  label(x,114,(stage>i?'✓ ':i+1+' ')+v,17,i===stage?gold:i<stage?mint:muted,'left',i===stage)
  if(i===stage)rect(x,149,90,4,gold)
  if(i<3)label(x+98,114,'›',20,muted)
 })
 label(50,182,context,18,muted)
 if(guided()&&guide)label(50,693,guide,16,muted)
}
function matchDayScreen(){
 const players=clubPlayers(s),selected=s.lineupSlots
 prepHeader(0,'选定随队五人',selected.length===5?'名单已满。想换人，先点一名已入选的队员。':'再选 '+(5-selected.length)+' 人即可出赛。','整场比赛沿用这五人，每张地图可以重新选择英雄和分工。')
 rect(50,221,270,359,'#11243a')
 label(72,253,'对手情报',20,white,'left',true)
 badge(184,335,rival(),.83)
 center(184,409,rival()+'   ·   实力 '+enemy(s),21,white,true)
 center(184,447,'惯用'+tactics[style(s)],18,draftRed)
 const past=s.log.find(a=>opponent(a)===rival())
 center(184,487,past?'上次交手    '+past.score.join(' : '):'首次交手',17,muted)
 rect(72,514,226,1,'#354961')
 center(184,545,'整场锁定   /   五人出赛',16,muted)
 players.forEach((p,i)=>{
  const x=345+i%4*224,y=221+Math.floor(i/4)*186,role=playerRole(s,i),active=selected.includes(i)
  const enabled=active||selected.length<5,hot=enabled&&hover===x+','+y
  rect(x,y,210,173,hot?'#23425a':active?'#142d43':'#101f32')
  rect(x,y,210,3,active?mint:'#314158')
  label(x+16,y+34,p.name,24,white,'left',true)
  label(x+194,y+34,roles[role],17,muted,'right')
  label(x+16,y+74,playerSpecial(p,role),17,active?gold:white)
  label(x+16,y+103,'专长 '+heroPool[specialty(p,role)]+'   ·   实力 '+p.skill,16,muted)
  rect(x+16,y+128,178,1,'#354961')
  center(x+105,y+149,active?hot?'取消出赛':'✓   已入选':enabled?'选择出赛':'未入选',16,active?mint:enabled?gold:muted)
  if(enabled)buttons.push({x,y,w:210,h:173,title:(active?'取消 ':'选择 ')+p.name,fn:()=>togglePlayer(s,i)})
 })
 button(50,609,188,54,'返回总部',()=>{s.phase='总部'})
 label(887,636,'已选   '+selected.length+' / 5',20,selected.length===5?mint:gold,'right',true)
 button(927,609,301,54,'锁定名单 · 选图',()=>lockLineup(s),true,selected.length===5)
}
const draftBlue='#74c9ff',draftRed='#ff8e9d'
const teamTone=side=>side==='蓝'?draftBlue:side==='红'?draftRed:gold
function banSlash(x,y,w,h,tone){
 poly(tone+'60',x+4,y+h-4,x+11,y+h-4,x+w-4,y+4,x+w-11,y+4)
}
const seriesBestOfOrOne=()=>s.series?seriesBestOf(s):1
function mapBoard(readOnly=false){
 const first=s.phase==='地图禁用',count=seriesBestOfOrOne()
 const mapCount=count===5?7:4
 const title=readOnly?'本场地图顺序':first?'禁用一张地图':'选择首张地图'
 prepHeader(1,title,readOnly?'蓝方   破晓       /       红方   '+rival()+'       /       金色   系统排定':mapInstructions(first),
  readOnly?'每图独立禁选英雄。':'禁用的地图本场不会出战。'+rival()+'擅长'+tactics[style(s)]+'。')
 const height=mapCount===4?240:180
 for(let m=0;m<mapCount;m++){
  const x=50+298*(m%4),y=mapCount===4?268:214+190*Math.floor(m/4),move=s.mapDraft.find(a=>a.map===m)
  const tone=move?teamTone(move.side):muted,banned=move?.action==='BAN'
  rect(x,y,282,height,banned?'#101e30':'#13293e')
  rect(x,y,282,3,tone)
  if(banned)banSlash(x,y,282,height,tone)
  label(x+17,y+height*.21,maps[m],24,banned?muted:white,'left',true)
  label(x+17,y+height*.42,objectives[m],17,muted)
  label(x+17,y+height*.59,'适合'+tactics[m%3],17,banned?muted:mint)
  if(move)label(x+17,y+height-31,move.side+' '+move.action+(move.order?'  ·  第 '+move.order+' 图':''),19,tone,'left',true)
  else if(!readOnly&&s.pool.includes(m))button(x+13,y+height-52,256,40,first?'禁用 '+maps[m]:'选定 '+maps[m],()=>{
   if(first)veto(s,m)
   else{chooseMap(s,m);boardView='map-result'}
  })
  else label(x+17,y+height-31,'未排入本场',16,muted)
 }
 if(readOnly){
  const order=s.mapDraft.filter(move=>move.order).map(move=>maps[move.map]).join('   ›   ')
  label(50,635,order,19,white,'left',true)
  button(946,609,282,54,boardView==='map-result'?'进入英雄禁选':'返回',()=>boardView='',true)
 }else label(50,635,'蓝方  破晓     /     红方  '+rival(),17,muted)
}
function heroBoard(match=s,readOnly=false){
 const moves=match.draft,current=draftOrder[moves.length]
 const title=readOnly?'本图禁选记录':current==='蓝禁'?'轮到你禁用英雄':'轮到你选择英雄'
 const last=moves.slice(moves.findLastIndex(m=>m.turn[0]==='蓝')+1)
 const news=last.length?rival()+(last[0].turn==='红禁'?'禁用':'选中')+last.map(m=>heroPool[m.hero]).join('、'):'全队共享英雄池'
 prepHeader(2,title,(s.series?'第 '+(s.series.maps.indexOf(match.map)+1)+' 图  ':'')+maps[match.map]+'    /    '+(readOnly?'共 '+moves.length+' 手':'第 '+(moves.length+1)+' / 16 手')+'       '+(readOnly?'蓝方 破晓     红方 '+rival():news),
  '任选一个位置的英雄。禁选结束后，再把英雄分配给队员。')
 if(!readOnly)button(966,163,262,39,'快捷补齐',()=>finishDraft(s))
 const moveIndex=new Map(moves.map((move,i)=>[move.hero,i]))
 for(let role=0;role<5;role++){
  const y=222+role*77
  label(49,y+34,roles[role],18,muted)
  for(let j=0;j<5;j++){
   const h=role*5+j,x=112+j*138,i=moveIndex.get(h),move=moves[i]
   const hot=hover===x+','+y,ban=move?.turn.endsWith('禁')
   const tone=move?teamTone(move.turn[0]):muted
   rect(x,y,129,68,ban?'#101e31':move?move.turn[0]==='蓝'?'#173857':'#412538':hot&&!readOnly?'#2d5470':'#162e45')
   if(move)rect(x,y,129,2,tone)
   if(ban)banSlash(x,y,129,68,tone)
   center(x+64,y+23,heroPool[h],20,ban?muted:white,true)
   center(x+64,y+49,move?(i+1)+'  '+move.turn[0]+' '+(ban?'BAN':'PICK'):tactics[heroTactic(h)],15,tone)
   if(!move&&!readOnly)buttons.push({x,y,w:129,h:68,title:heroPool[h],fn:()=>draftHero(s,h)})
  }
 }
 ;['蓝','红'].forEach((team,t)=>{
  const x=828+t*203,tone=teamTone(team)
  rect(x,222,197,376,'#102338')
  rect(x,222,197,3,tone)
  center(x+98,255,team+'方  '+(t?rival():'破晓'),19,tone,true)
  const picked=moves.filter(m=>m.turn===team+'选')
  for(let i=0;i<5;i++){
   const y=305+i*59,hero=picked[i]?.hero
   center(x+98,y,hero==null?'—':heroPool[hero],19,hero==null?muted:white,true)
   if(hero!=null)center(x+98,y+21,roles[heroRole(hero)],14,muted)
  }
 })
 label(50,640,readOnly?'格内数字为禁选顺序':'我方专长    '+starters(s).map(p=>heroPool[specialty(p,p.role)]).join('   ·   '),17,muted)
 button(1040,617,188,46,readOnly?'返回':'查看地图顺序',()=>boardView=readOnly?'':'maps')
}
function selectAssignment(field,index){
 if(assignment?.field===field){
  swapAssignment(s,field,assignment.index,index)
  assignment=null
 }else assignment={field,index}
}
function planScreen(){
 const swapHint=assignment?(assignment.field==='player'?'再点一名选手互换，英雄保持原位':'再点一名英雄互换，选手保持原位'):'同列拖动或点两项互换，点击分路切换路线'
 prepHeader(3,(s.series?'第 '+(s.series.results.length+1)+' 图  ':'')+maps[s.map]+'  ·  本图部署',swapHint,'开局按你的部署自动打前两次交锋。局间可换英雄和分工，随队五人保持不变。')
 button(846,163,180,39,'查看地图顺序',()=>boardView='maps')
 button(1038,163,190,39,'查看英雄禁选',()=>boardView='heroes')
 const columns=[49,161,416,646]
 ;['职责','选手','英雄','分路'].forEach((name,i)=>label(columns[i]+10,234,name,16,muted))
 const pairs=planPairs(s)
 pairs.forEach(({p,hero,lane},i)=>{
  const y=254+i*69
  rect(50,y,735,63,'#102337')
  label(63,y+31,['开团','机动','火力','控场','支援'][i],18,white,'left',true)
  const cell=(x,w,field,main,extra,ink)=>{
   const active=assignment?.field===field&&assignment.index===i
   const hot=hover===x+','+(y+3)
   rect(x,y+3,w,57,active?'#403728':hot?'#25465f':'#172e44')
   if(active)rect(x,y+3,3,57,gold)
   label(x+15,y+19,main,19,active?gold:white,'left',true)
   label(x+15,y+43,extra,15,ink)
   buttons.push({x,y:y+3,w,h:57,title:(field==='player'?'选手 ':'英雄 ')+main,fn:()=>selectAssignment(field,i),swap:{field,index:i}})
  }
  const expert=specialty(p,p.role)
  cell(161,244,'player',p.name,roles[p.role]+'  ·  拿手 '+heroPool[expert],muted)
  cell(416,220,'hero',heroPool[hero],(hero===expert?'★ 拿手   ':'')+tactics[heroTactic(hero)],hero===expert?mint:muted)
  button(646,y+3,126,57,laneNames[lane]+'   ›',()=>setLane(s,i,(lane+1)%3))
 })
 const lane=objectiveLane(s)
 rect(812,221,416,368,'#102337')
 label(838,251,'开局战术',22,gold,'left',true)
 label(838,290,laneNames[lane]+'附近  ·  '+objectives[s.map],18)
 tactics.forEach((v,i)=>button(837,319+i*58,366,47,v,()=>setOpening(s,i),s.opening===i))
 const lead=pairs[1],help=lead.lane===lane?lead:pairs.find(a=>a.lane===lane)??lead
 const order=[lead.p.name+'负责正面先手，队伍集中开团。',help.p.name+'先清线，再赶去支援。','全队保持距离，边退边打。'][s.opening]
 label(838,519,order,18,white)
 const empty=laneNames.filter((name,j)=>!pairs.some(a=>a.lane===j))
 label(838,558,empty.length?empty.join('、')+'无人守线，开局可能吃亏。':'三路都有人照应。',16,empty.length?red:mint)
 label(50,637,'五人已就位   ·   '+tactics[s.opening],18,muted)
 button(812,608,416,56,'开始本图',()=>{assignment=null;launchMap(s);reveal=1600},true)
}
function newPreparation(){
 if(s.phase.startsWith('地图'))return mapBoard()
 if(s.phase==='本图部署')return planScreen()
 heroBoard()
}
function reviewPreparation(){
 if(boardView==='heroes')heroBoard(s.phase==='战报'&&s.series?s.series.results[reviewMap]:s,true)
 else mapBoard(true)
}
