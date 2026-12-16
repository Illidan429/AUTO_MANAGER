const leagues=['网吧挑战杯','城市公开赛','全国职业联赛','洲际大师赛','全球冠军赛']
const rivals=['蓝鲸','星轨','烬火','极夜','银狐','白塔','北境','裂空','红隼','雷鸣']
const roles=['先锋','斗士','远射','法师','治疗']
const tactics=['抱团强开','分线推进','拉扯消耗']
const maps=['熔岩祭坛','浮空群岛','月影神殿','赤砂古城','白霜矿谷','沉灯水巷','雷鸣观台']
const objectives=['抢占祭坛召唤炎灵','分兵占领两座空港','守住月井持续汲能','争夺古城中央的战旗','分路夺取两座矿井','护送浮灯穿过水道','争夺观台释放雷暴']
const heroes=[['铁卫','岚骑','霜盾'],['狂狮','牧狼','影刃'],['火羽','猎鹰','弦月'],['雷君','星术','雪女'],['晨钟','灵鹿','潮歌']]
const extraHeroes=[['城守','逐风'],['山魁','苇刀'],['绯矢','渡鸦'],['灰烬','镜师'],['拾光','雨铃']]
const heroPool=heroes.flatMap((row,i)=>row.concat(extraHeroes[i]))
const heroRole=h=>Math.floor(h/5)
const heroTactic=h=>h%5%3
const specialty=(p,role)=>role*5+p.style
const clubPlayers=s=>[...s.roster,...(s.reserve?[s.reserve]:[]),...(s.bench??[])]
const playerRole=(s,i)=>i<5?i:i===5?fighterSlot:s.bench[i-6].role
const laneNames=['上路','中路','下路']
const homeLanes=[0,0,2,1,2]
const draftOrder=['蓝禁','红禁','蓝禁','红禁','蓝选','红选','红选','蓝选','蓝选','红禁','蓝禁','红选','红选','蓝选','蓝选','红选']
const names='白昼 北辰 小满 迟雨 松烟 七月 青鹿 星河 牧野 初雪 飞鸟 长风 竹青 眠冬 阿洛 江潮 海盐 远山 橘子 夏末 流萤 微光 凌云 南星 云雀'.split(' ')
function fresh(){
 return {week:1,tier:0,wins:0,cash:2200,base:[0,0,0],roster:[],log:[],phase:'组队',energy:2,seed:37}
}
function prospect(s,i,b){
 const k=(s.week*5+i+b*10+s.tier*5)%25
 const skill=43+s.tier*9+(s.week+i*3)%5+b*6
 return {name:names[k],skill,cap:Math.min(99,skill+(b?10:24)),style:(s.week+i+b)%3,fee:b?650+s.tier*130:180,wage:b?110:55}
}
const fighterSlot=1
const starters=s=>s.matchLineup??s.roster
const avg=s=>Math.floor(starters(s).reduce((a,p)=>a+p.skill,0)/5)
const wage=s=>clubPlayers(s).reduce((a,p)=>a+p.wage,0)
const enemy=s=>49+s.tier*10+matchWins(s)*3
const style=s=>(s.week+s.tier)%3
const drillLevel=p=>p.drills??0
const trainingGain=(s,p)=>Math.min(p.cap-p.skill,3+s.base[0])
function enterClub(s){
 s.phase='总部'
 if(s.reserve)return
 const p=s.roster[fighterSlot],skill=Math.max(1,p.skill-5)
 s.reserve={name:'逐溪',skill,cap:Math.min(99,skill+24),style:1,wage:35,quickClear:true}
}
function train(s,p){
 const slot=clubPlayers(s).indexOf(p)
 if(s.phase!=='总部'||!s.energy||slot<0)return 0
 const gain=trainingGain(s,p)
 if(gain<=0)return 0
 grow(p,gain)
 if(playerRole(s,slot)===fighterSlot)p.drills=Math.min(3,drillLevel(p)+1)
 s.energy--
 return gain
}
function grow(p,n){
 const old=p.skill
 p.skill=Math.min(p.cap,p.skill+n)
 return p.skill-old
}
function restore(s){
 // A 0.2 map already in play keeps its original rules through settlement.
 if(!s.tier && (s.phase.startsWith('地图')||s.phase.startsWith('英雄')))s.core=[100,100]
 if(s.phase==='总部')enterClub(s)
 return s
}
const victory=s=>s.score[0]>s.score[1]
const eventName=(s,i)=>['开局抢线',objectives[s.map],'争夺首领','高地对峙','决战突袭'][i]
const focusAt=(s,i)=>[1,s.map%3,0,2,s.map%3][i]
const impact=[28,40,36,44,100]
const leagueBestOf=[1,3,3,5,5]
const seriesBestOf=s=>s.series.bestOf??3
const matchFormat=s=>s.series?'BO'+seriesBestOf(s):s.core?'BO1':'旧赛制'
const matchTarget=s=>s.series?(seriesBestOf(s)+1)/2:s.core?1:3
function matchDay(s){
 if(s.phase!=='总部')return
 const size=clubPlayers(s).length
 const valid=(s.lastLineup??[]).filter(i=>Number.isInteger(i)&&i>=0&&i<size)
 s.lineupSlots=[...new Set([...valid,0,1,2,3,4])].slice(0,5)
 s.phase='比赛日'
}
function togglePlayer(s,i){
 if(s.phase!=='比赛日'||!clubPlayers(s)[i])return
 if(s.lineupSlots.includes(i))s.lineupSlots=s.lineupSlots.filter(slot=>slot!==i)
 else if(s.lineupSlots.length<5)s.lineupSlots.push(i)
}
function lockLineup(s){
 if(s.phase!=='比赛日'||s.lineupSlots.length!==5)return
 const players=clubPlayers(s)
 if(new Set(s.lineupSlots).size!==5||s.lineupSlots.some(i=>!Number.isInteger(i)||!players[i]))return
 s.matchLineup=s.lineupSlots.map(i=>({...players[i],role:playerRole(s,i)}))
 s.lastLineup=[...s.lineupSlots]
 s.prepVersion=1
 start(s)
}
function start(s){
 if(!['总部','组队','比赛日'].includes(s.phase)||s.phase==='比赛日'&&!s.prepVersion)return
 const bestOf=leagueBestOf[s.tier]
 if(s.reserve&&!s.prepVersion)s.matchLineup=s.roster.map(p=>({...p}))
 s.series=bestOf>1?{bestOf,maps:[],results:[]}:null
 resetMap(s)
 s.phase='地图禁用'
 s.pool=maps.slice(0,bestOf===5?7:4).map((_,i)=>i)
 if(s.prepVersion)s.mapDraft=[]
 s.score=[0,0]
 delete s.aiBan
}
function resetMap(s){
 s.core=s.tier===0||s.series?[100,100]:null
 s.auto=null
 s.rounds=[];s.picks=[];s.foes=[]
 delete s.map
 delete s.ban
 delete s.aiBanHero
 delete s.plan
 delete s.opening
 if(s.prepVersion)s.draft=[]
}
function veto(s,m){
 if(s.phase!=='地图禁用'||!s.pool.includes(m))return
 const pool=s.pool.filter(x=>x!==m)
 if(s.prepVersion)s.mapDraft.push({map:m,side:'蓝',action:'BAN'})
 if(s.series&&seriesBestOf(s)===3){
  s.pool=pool;s.phase='地图选择'
  return
 }
 const target=pool.find(x=>x%3===style(s))??pool[0]
 const lineup=starters(s)
 s.aiBan=pool.filter(x=>x!==target).sort((a,b)=>lineup.filter(p=>p.style===b%3).length-lineup.filter(p=>p.style===a%3).length)[0]
 if(s.prepVersion)s.mapDraft.push({map:s.aiBan,side:'红',action:'BAN'})
 s.pool=pool.filter(x=>x!==s.aiBan);s.phase='地图选择'
}
function chooseMap(s,m){
 if(s.phase!=='地图选择'||!s.pool.includes(m))return
 if(s.series){
  const remaining=s.pool.filter(x=>x!==m)
  const second=remaining.find(x=>x%3===style(s))??remaining[0]
  s.series.maps=[m,second,...remaining.filter(x=>x!==second)]
 }
 if(s.prepVersion){
  const order=s.series?.maps??[m]
  order.forEach((map,i)=>s.mapDraft.push({map,side:i===0?'蓝':i===1?'红':'系统',action:i<2?'PICK':'排定',order:i+1}))
 }
 s.map=m;s.phase='英雄禁用'
}
function nextMap(s){
 if(s.phase!=='局间')return
 resetMap(s)
 s.map=s.series.maps[s.series.results.length]
 s.phase='英雄禁用'
}
function ban(s,i){
 if(s.phase!=='英雄禁用')return
 s.ban=i
 s.aiBanHero=starters(s).map((p,j)=>j*3+p.style).find(x=>Math.floor(x/3)!==Math.floor(i/3))
 s.phase='英雄选择'
}
function pick(s,h){
 const i=s.picks.length
 if(s.phase!=='英雄选择'||[s.ban,s.aiBanHero].includes(i*3+h))return
 const choices=[0,1,2].filter(x=>x!==h&&i*3+x!==s.ban&&i*3+x!==s.aiBanHero)
 // If both bans hit one role, the opponent drafts a reserve specialist.
 s.foes.push(choices.includes(style(s))?style(s):choices[0]??-1)
 s.picks.push(h)
 if(i===4)s.phase='指挥'
}
function autoPick(s){
 while(s.phase==='英雄选择'){
  const i=s.picks.length
  pick(s,[starters(s)[i].style,s.map%3,0,1,2].find(h=>![s.ban,s.aiBanHero].includes(i*3+h)))
 }
}
function quickDraft(s){
 if(s.phase!=='英雄禁用')return
 const preferred=style(s),slot=starters(s).findIndex(p=>p.style!==preferred)
 ban(s,slot<0?(preferred+1)%3:slot*3+preferred)
 autoPick(s)
}
const availableHeroes=s=>heroPool.map((_,h)=>h).filter(h=>!s.draft.some(move=>move.hero===h))
function recommendHero(s,turn){
 const free=availableHeroes(s),blue=turn.startsWith('蓝'),banning=turn.endsWith('禁')
 const lineup=starters(s),preferred=style(s)
 const special=h=>lineup.filter(p=>specialty(p,p.role)===h).length
 const merit=h=>{
  const role=heroRole(h),tactic=heroTactic(h)
  if(banning)return blue?4*Number(tactic===preferred)-4*special(h):4*special(h)+Number(tactic===s.map%3)
  const picks=blue?s.picks:s.foes
  return 9*Number(!picks.some(p=>heroRole(p)===role))+
   (blue?4*special(h)+Number(tactic===s.map%3):4*Number(tactic===preferred))
 }
 return free.sort((a,b)=>merit(b)-merit(a))[0]
}
function appendHeroMove(s,hero){
 const turn=draftOrder[s.draft.length]
 s.draft.push({turn,hero})
 if(turn==='蓝选')s.picks.push(hero)
 if(turn==='红选')s.foes.push(hero)
}
function draftHero(s,hero){
 if(!s.prepVersion||!['英雄禁用','英雄选择'].includes(s.phase)||!availableHeroes(s).includes(hero))return
 const turn=draftOrder[s.draft.length]
 if(!turn?.startsWith('蓝'))return
 appendHeroMove(s,hero)
 while(draftOrder[s.draft.length]?.startsWith('红'))appendHeroMove(s,recommendHero(s,draftOrder[s.draft.length]))
 const nextTurn=draftOrder[s.draft.length]
 if(nextTurn)s.phase=nextTurn.endsWith('禁')?'英雄禁用':'英雄选择'
 else prepareMap(s)
}
function finishDraft(s){
 while(s.prepVersion&&['英雄禁用','英雄选择'].includes(s.phase))draftHero(s,recommendHero(s,draftOrder[s.draft.length]))
}
function prepareMap(s){
 const players=s.matchLineup.map((_,i)=>i),pool=[...s.picks]
 s.plan=roles.map((_,role)=>{
  const i=players.findIndex(j=>s.matchLineup[j].role===role)
  const lane=homeLanes[role]===1?1:s.map%2===0?homeLanes[role]:2-homeLanes[role]
  return {player:i<0?null:players.splice(i,1)[0],hero:null,lane}
 })
 for(const slot of s.plan){
  slot.player??=players.shift()
  const p=s.matchLineup[slot.player]
  const i=pool.indexOf(specialty(p,p.role))
  if(i>=0)slot.hero=pool.splice(i,1)[0]
 }
 s.plan.forEach((slot,role)=>{
  if(slot.hero!==null)return
  const i=pool.findIndex(h=>heroRole(h)===role)
  if(i>=0)slot.hero=pool.splice(i,1)[0]
 })
 for(const slot of s.plan)slot.hero??=pool.shift()
 s.opening=s.map%3
 s.phase='本图部署'
}
function swapAssignment(s,field,a,b){
 if(s.phase!=='本图部署'||!['player','hero'].includes(field)||!s.plan[a]||!s.plan[b])return
 const value=s.plan[a][field]
 s.plan[a][field]=s.plan[b][field]
 s.plan[b][field]=value
}
function setLane(s,i,lane){
 if(s.phase==='本图部署'&&s.plan[i]&&laneNames[lane])s.plan[i].lane=lane
}
function setOpening(s,t){
 if(s.phase==='本图部署'&&tactics[t])s.opening=t
}
function launchMap(s){
 if(s.phase!=='本图部署')return
 s.phase='指挥'
 round(s,s.opening)
}
const planPairs=(s,match=s)=>match.plan?.map(a=>({...a,p:s.matchLineup[a.player]}))
const objectiveLane=s=>s.map%2===0?0:2
function deployedAction(s,t,ai){
 const pairs=planPairs(s)
 const mobile=pairs[fighterSlot],lane=objectiveLane(s)
 const slot=t===1&&mobile.lane!==lane?pairs.find(a=>a.lane===lane)??mobile:mobile
 const matched=slot.hero===specialty(slot.p,slot.p.role)
 const extra=slot.lane===objectiveLane(s)?0:1
 return fighterAction(s,t,ai,slot.p,slot.hero,{matched,extra,lane:slot.lane})
}
const contestDeadline=(split,ai)=>(split?11:8)-Number(ai===0)
function fighterAction(s,t,ai,p=s.matchLineup[fighterSlot],hero=s.picks[fighterSlot],deployment){
 const matched=deployment?.matched??hero===p.style
 const split=t===1,drills=drillLevel(p),travel=(split?3:0)+(deployment?.extra??0)
 const specialty=split===Boolean(p.quickClear)
 const setup=Math.max(2,(split?12:9)+Math.floor((enemy(s)-p.skill)/5)-2*Number(specialty)-Number(matched)-drills)
 const deadline=contestDeadline(split,ai)
 const points=setup+travel>deadline?-2:(split?3:4)
 return {name:p.name,hero,split,setup,travel,deadline,matched,drills,points,...(deployment?{heroName:heroPool[hero],lane:deployment.lane}:{})}
}
function round(s,t){
 if(s.phase!=='指挥')return
 const r=s.rounds.length, focus=focusAt(s,r)
 const ai=(style(s)+(r===2?1:0))%3
 const counter=t===ai?0:(t+2)%3===ai?6:-6
 const lineup=starters(s)
 const pairs=planPairs(s)
 const fit=pairs?pairs.filter(a=>heroTactic(a.hero)===t).length+
  pairs.filter(a=>a.hero===specialty(a.p,a.p.role)).length-s.foes.filter(h=>heroTactic(h)===ai).length:
  s.picks.reduce((a,h,i)=>a+(h===t?1:0)+(h===lineup[i].style?1:0)-(s.foes[i]===ai?1:0)+(s.foes[i]<0?2:0),0)
 s.seed=s.seed*16807%2147483647
 const luck=Math.floor(s.seed/2147483647*19)-9
 const uncovered=pairs&&r===0?laneNames.filter((_,lane)=>!pairs.some(a=>a.lane===lane)):[]
 const objective=(t===focus?5:0)-(ai===focus?5:0)
 const field=s.matchLineup&&r===1&&t!==2?(pairs?deployedAction(s,t,ai):fighterAction(s,t,ai)):null
 const gap=avg(s)-enemy(s)+fit+counter+objective+luck-uncovered.length+(field?.points??0)
 const event={t,ai,fit,counter,objective,luck,gap,...(field?{field}:{}),...(uncovered.length?{uncovered}:{})}
 s.rounds.push(event)
 const winner=gap>=0?0:1
 if(s.core){
  const target=1-winner
  event.damage=Math.min(s.core[target],impact[r]+Math.min(16,Math.abs(gap)))
  s.core[target]-=event.damage
  event.core=[...s.core]
  s.auto=null
  if(s.core[target]>0){
   if(r===0||r===2)s.auto=t
   return
  }
 }
 s.score[winner]++
 if(s.series){
  const {map,ban,aiBanHero,picks,foes,core,rounds}=s
  s.series.results.push({map,...(s.prepVersion?{draft:s.draft,plan:s.plan,opening:s.opening}:{ban,aiBanHero}),picks,foes,core,rounds})
  if(s.score[winner]<matchTarget(s)){
   s.phase='局间'
   return
  }
 }
 settleWeek(s)
}
function settleWeek(s){
 if(s.phase!=='指挥'||Math.max(...s.score)!==matchTarget(s))return
 const won=victory(s)
 const prize=(won?850:240)+s.tier*120
 const income=560+s.base[1]*180+prize-wage(s)
 s.cash+=income
 const played=s.prepVersion?s.lineupSlots.map(i=>clubPlayers(s)[i]):s.roster
 const growth=played.map(p=>grow(p,won?1:2))
 const mapsPlayed=s.series?.results.map(({map,core})=>({map,core}))
 const field=(s.series?.results??[s]).flatMap(m=>m.rounds.filter(r=>r.field).map(r=>({...r.field,map:m.map}))).sort((a,b)=>b.points-a.points)[0]
 s.log.unshift({rival:rivals[s.tier*2+s.wins],week:s.week,tier:s.tier,score:s.score,...(mapsPlayed?{bestOf:seriesBestOf(s),mapsPlayed}:s.core?{map:s.map,core:s.core}:{}),income,growth,prize,...(field?{field}:{})})
 s.log.length=Math.min(20,s.log.length)
 if(won)s.wins++
 s.phase='战报'
}
function next(s){
 if(s.phase!=='战报')return
 if(s.wins>=2){
  if(s.tier===4){s.phase='冠军';return}
  s.tier++;s.wins=0;s.cash+=1200
 }
 s.week++;s.energy=2+s.base[2];delete s.matchLineup
 delete s.prepVersion
 delete s.lineupSlots
 enterClub(s)
}

function matchWins(s){return s.wins-Number(s.phase==="战报"&&victory(s))}
