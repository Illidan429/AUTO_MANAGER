const leagues=['网吧挑战杯','城市公开赛','全国职业联赛','洲际大师赛','全球冠军赛']
const rivals=['蓝鲸','星轨','烬火','极夜','银狐','白塔','北境','裂空','红隼','雷鸣']
const roles=['先锋','斗士','远射','法师','治疗']
const tactics=['抱团强开','分线推进','拉扯消耗']
const maps=['熔岩祭坛','浮空群岛','月影神殿','赤砂古城']
const objectives=['抢占祭坛召唤炎灵','分兵占领两座空港','守住月井持续汲能','争夺古城中央的战旗']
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
const avg=s=>Math.floor(s.roster.reduce((a,p)=>a+p.skill,0)/5)
const wage=s=>s.roster.reduce((a,p)=>a+p.wage,0)
const enemy=s=>49+s.tier*10+matchWins(s)*3
const style=s=>(s.week+s.tier)%3
function grow(p,n){
 const old=p.skill
 p.skill=Math.min(p.cap,p.skill+n)
 return p.skill-old
}
function start(s){
 s.phase='地图禁用'
 s.pool=[0,1,2,3]
 s.score=[0,0];s.rounds=[];s.picks=[];s.foes=[]
}
function veto(s,m){
 const pool=s.pool.filter(x=>x!==m)
 const target=pool.find(x=>x%3===style(s))??pool[0]
 s.aiBan=pool.filter(x=>x!==target).sort((a,b)=>s.roster.filter(p=>p.style===b%3).length-s.roster.filter(p=>p.style===a%3).length)[0]
 s.pool=pool.filter(x=>x!==s.aiBan);s.phase='地图选择'
}
function ban(s,i){
 s.ban=i
 s.aiBanHero=s.roster.map((p,j)=>j*3+p.style).find(x=>Math.floor(x/3)!==Math.floor(i/3))
 s.phase='英雄选择'
}
function pick(s,h){
 const i=s.picks.length
 const choices=[0,1,2].filter(x=>x!==h&&i*3+x!==s.ban&&i*3+x!==s.aiBanHero)
 // If both bans hit one role, the opponent drafts a reserve specialist.
 s.foes.push(choices.includes(style(s))?style(s):choices[0]??-1)
 s.picks.push(h)
 if(i===4)s.phase='指挥'
}
function round(s,t){
 const r=s.rounds.length, focus=[1,s.map%3,0,2,s.map%3][r]
 const ai=(style(s)+(r===2?1:0))%3
 const counter=t===ai?0:(t+2)%3===ai?6:-6
 const fit=s.picks.reduce((a,h,i)=>a+(h===t?1:0)+(h===s.roster[i].style?1:0)-(s.foes[i]===ai?1:0)+(s.foes[i]<0?2:0),0)
 s.seed=s.seed*16807%2147483647
 const luck=Math.floor(s.seed/2147483647*19)-9
 const objective=(t===focus?5:0)-(ai===focus?5:0)
 const gap=avg(s)-enemy(s)+fit+counter+objective+luck
 s.score[gap>=0?0:1]++
 s.rounds.push({t,ai,fit,counter,objective,luck,gap})
 if(Math.max(...s.score)<3)return
 const won=s.score[0]===3
 const prize=(won?850:240)+s.tier*120
 const income=560+s.base[1]*180+prize-wage(s)
 s.cash+=income
 const growth=s.roster.map(p=>grow(p,won?1:2))
 s.log.unshift({rival:rivals[s.tier*2+s.wins],week:s.week,tier:s.tier,score:s.score,income,growth,prize})
 s.log.length=Math.min(20,s.log.length)
 if(won)s.wins++
 s.phase='战报'
}
function next(s){
 if(s.wins>=2){
  if(s.tier===4){s.phase='冠军';return}
  s.tier++;s.wins=0;s.cash+=1200
 }
 s.week++;s.energy=2+s.base[2];s.phase='总部'
}

function matchWins(s){return s.wins-Number(s.phase==="战报"&&s.score[0]===3)}

