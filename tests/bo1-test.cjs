const assert=require('node:assert/strict')
const {fresh,restore,prospect,start,ban,pick,round,settleWeek,next}=require('node:vm').runInThisContext(
 require('node:fs').readFileSync('src/career.js','utf8')+';({fresh,restore,prospect,start,ban,pick,round,settleWeek,next})')
const reload=s=>restore(JSON.parse(JSON.stringify(s)))
function draft(map=0,h=0){
 const s=fresh()
 s.roster=Array.from({length:5},(_,i)=>prospect(s,i,0))
 start(s);s.map=map;s.phase='英雄禁用';ban(s,14)
 for(const v of [h,2,0,1,1])pick(s,v)
 return s
}
const outcomes=new Set()
for(let m=0;m<4;m++)for(let h of [0,2])for(let i=0;i<27;i++){
 let s=draft(m,h)
 const before=JSON.stringify([s.cash,s.roster,s.wins,s.log])
 for(let j=0;s.phase==='指挥';j++){
  assert(j<5)
  assert.deepEqual(s.score,[0,0])
  assert.equal(JSON.stringify([s.cash,s.roster,s.wins,s.log]),before)
  round(s,s.auto??Math.floor(i/3**(j/2))%3)
  s=reload(s)
 }
 const win=Number(!s.core[1])
 assert.deepEqual(s.score,[win,1-win])
 assert.equal(s.wins,win)
 assert.equal(s.log.length,1)
 assert.equal(s.cash,2200+560-275+(win?850:240))
 assert(s.log[0].growth.every(g=>g===2-win))
 const saved=reload(s)
 round(s,1);settleWeek(s)
 assert.deepEqual(s,saved)
 outcomes.add(win)
 next(s);next(s)
 assert.equal(s.week,2)
}
assert.equal(outcomes.size,2)
function trace(m,h,t){
 const s=draft(m,h)
 round(s,t);round(s,t)
 return s.rounds.map(a=>[a.fit,a.objective,a.damage])
}
const baseline=trace(0,0,2)
console.log('base',baseline)
for(const trial of [trace(2,0,2),trace(0,2,2),trace(0,0,1)]){
 console.log(trial)
 assert.notDeepEqual(trial.map(a=>a[2]),baseline.map(a=>a[2]))
}
const old=draft()
delete old.core;delete old.auto
assert.deepEqual(reload({...old,phase:'英雄选择'}).core,[100,100])
round(old,2)
let resumed=reload(old)
while(resumed.phase==='指挥')round(resumed,2)
assert.equal(Math.max(...resumed.score),3)
assert.deepEqual(reload(resumed),resumed)
next(resumed);start(resumed)
assert.deepEqual(resumed.core,[100,100])
console.log('216 maps and legacy saves passed')
