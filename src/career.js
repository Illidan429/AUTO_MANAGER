const leagues=['网吧挑战杯','城市公开赛','全国职业联赛','洲际大师赛','全球冠军赛']
const rivals=['蓝鲸','星轨','烬火','极夜','银狐','白塔','北境','裂空','红隼','雷鸣']
const roles=['先锋','斗士','远射','法师','治疗']
const tactics=['抱团强开','分线推进','拉扯消耗']
const maps=['熔岩祭坛','浮空群岛','月影神殿','赤砂古城','白霜矿谷','沉灯水巷','雷鸣观台']
const objectives=['抢占祭坛召唤炎灵','分兵占领两座空港','守住月井持续汲能','争夺古城中央的战旗','分路夺取两座矿井','护送浮灯穿过水道','争夺观台释放雷暴']
const heroes=[['铁卫','岚骑','霜盾'],['狂狮','牧狼','影刃'],['火羽','猎鹰','弦月'],['雷君','星术','雪女'],['晨钟','灵鹿','潮歌']]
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
const wage=s=>s.roster.reduce((a,p)=>a+p.wage,s.reserve?.wage??0)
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
function swapFighter(s){
 if(s.phase!=='总部'||!s.reserve)return
 const previous=s.roster[fighterSlot]
 s.roster[fighterSlot]=s.reserve
 s.reserve=previous
}
function train(s,p){
 if(s.phase!=='总部'||!s.energy||!(s.roster.includes(p)||s.reserve===p))return 0
 const gain=trainingGain(s,p)
 if(gain<=0)return 0
 grow(p,gain)
 if(p===s.roster[fighterSlot]||p===s.reserve)p.drills=Math.min(3,drillLevel(p)+1)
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
function start(s){
 if(s.phase!=='总部'&&s.phase!=='组队')return
 const bestOf=leagueBestOf[s.tier]
 if(s.reserve)s.matchLineup=s.roster.map(p=>({...p}))
 s.series=bestOf>1?{bestOf,maps:[],results:[]}:null
 resetMap(s)
 s.phase='地图禁用'
 s.pool=maps.slice(0,bestOf===5?7:4).map((_,i)=>i)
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
}
function veto(s,m){
 if(s.phase!=='地图禁用'||!s.pool.includes(m))return
 const pool=s.pool.filter(x=>x!==m)
 if(s.series&&seriesBestOf(s)===3){
  s.pool=pool;s.phase='地图选择'
  return
 }
 const target=pool.find(x=>x%3===style(s))??pool[0]
 const lineup=starters(s)
 s.aiBan=pool.filter(x=>x!==target).sort((a,b)=>lineup.filter(p=>p.style===b%3).length-lineup.filter(p=>p.style===a%3).length)[0]
 s.pool=pool.filter(x=>x!==s.aiBan);s.phase='地图选择'
}
function chooseMap(s,m){
 if(s.phase!=='地图选择'||!s.pool.includes(m))return
 if(s.series){
  const remaining=s.pool.filter(x=>x!==m)
  const second=remaining.find(x=>x%3===style(s))??remaining[0]
  s.series.maps=[m,second,...remaining.filter(x=>x!==second)]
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
const contestDeadline=(split,ai)=>(split?11:8)-Number(ai===0)
function fighterAction(s,t,ai){
 const p=s.matchLineup[fighterSlot],hero=s.picks[fighterSlot],matched=hero===p.style
 const split=t===1,drills=drillLevel(p),travel=split?3:0
 const specialty=split===Boolean(p.quickClear)
 const setup=Math.max(2,(split?12:9)+Math.floor((enemy(s)-p.skill)/5)-2*Number(specialty)-Number(matched)-drills)
 const deadline=contestDeadline(split,ai)
 const points=setup+travel>deadline?-2:(split?3:4)
 return {name:p.name,hero,split,setup,travel,deadline,matched,drills,points}
}
function round(s,t){
 if(s.phase!=='指挥')return
 const r=s.rounds.length, focus=focusAt(s,r)
 const ai=(style(s)+(r===2?1:0))%3
 const counter=t===ai?0:(t+2)%3===ai?6:-6
 const lineup=starters(s)
 const fit=s.picks.reduce((a,h,i)=>a+(h===t?1:0)+(h===lineup[i].style?1:0)-(s.foes[i]===ai?1:0)+(s.foes[i]<0?2:0),0)
 s.seed=s.seed*16807%2147483647
 const luck=Math.floor(s.seed/2147483647*19)-9
 const objective=(t===focus?5:0)-(ai===focus?5:0)
 const field=s.matchLineup&&r===1&&t!==2?fighterAction(s,t,ai):null
 const gap=avg(s)-enemy(s)+fit+counter+objective+luck+(field?.points??0)
 const event={t,ai,fit,counter,objective,luck,gap,...(field?{field}:{})}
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
  s.series.results.push({map,ban,aiBanHero,picks,foes,core,rounds})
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
 const growth=s.roster.map(p=>grow(p,won?1:2))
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
 enterClub(s)
}

function matchWins(s){return s.wins-Number(s.phase==="战报"&&victory(s))}

