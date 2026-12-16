const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {fresh,restore,prospect,start,veto,chooseMap,quickDraft,round,settleWeek,nextMap,next,style,maps,wage}=require('node:vm').runInThisContext(
 fs.readFileSync('src/career.js','utf8')+';({fresh,restore,prospect,start,veto,chooseMap,quickDraft,round,settleWeek,nextMap,next,style,maps,wage})')

const reload=s=>restore(JSON.parse(JSON.stringify(s)))
const accounts=s=>({week:s.week,tier:s.tier,energy:s.energy,cash:s.cash,wins:s.wins,log:s.log,roster:s.roster,reserve:s.reserve})
function career(tier){
 const s={...fresh(),tier,week:1+tier*4,phase:'总部'}
 s.roster=Array.from({length:5},(_,i)=>({...prospect(s,i,0),skill:83,cap:99}))
 return s
}
function assertFreshMap(s,i){
 assert.equal(s.phase,'英雄禁用')
 assert.equal(s.map,s.series.maps[i])
 assert.equal(s.series.results.length,i)
 assert.deepEqual(s.core,[100,100])
 for(const field of ['ban','aiBanHero'])assert.equal(s[field],undefined)
 for(const field of ['rounds','picks','foes'])assert.deepEqual(s[field],[])
}
function assertSettlement(s,before){
 const won=Number(s.score[0]>s.score[1]),prize=(won?850:240)+120*s.tier
 const matches=s.series.results
 assert.equal(s.phase,'战报')
 assert.equal(s.week,before.week)
 assert.equal(s.tier,before.tier)
 assert.equal(s.energy,before.energy)
 assert.equal(s.wins,before.wins+won)
 assert.equal(s.cash,before.cash+560-wage(before)+prize)
 assert.equal(s.log.length,before.log.length+1)
 assert.deepEqual(s.log[0].mapsPlayed,matches.map(({map,core})=>({map,core})))
 assert.equal(s.log[0].bestOf,s.series.bestOf)
 assert.deepEqual(s.log[0].score,s.score)
 assert.deepEqual(s.log[0].growth,Array(5).fill(2-won))
 assert(s.roster.every((p,i)=>p.skill===before.roster[i].skill+2-won))
 assert.equal(matches.length,s.score[0]+s.score[1])
 assert.equal(Math.max(...s.score),(s.series.bestOf+1)/2)
 assert.deepEqual(matches.map(m=>m.map),s.series.maps.slice(0,matches.length))
}

for(const tier of [0,1,2,3,4]){
 const bestOf=[1,3,3,5,5][tier],size=bestOf===5?7:4
 for(let banned=0;banned<size;banned++){
  const s=career(tier);start(s)
  assert.deepEqual(s.pool,maps.slice(0,size).map((_,i)=>i))
  veto(s,banned)
  assert.equal(s.pool.length,bestOf===1?2:bestOf)
  assert(!s.pool.includes(banned))
  if(bestOf!==3){assert.notEqual(s.aiBan,banned);assert(!s.pool.includes(s.aiBan))}
  for(const first of s.pool){
   const picked=reload(s);chooseMap(picked,first)
   assert.equal(picked.map,first)
   if(bestOf===1){assert.equal(picked.series,null);continue}
   const remaining=s.pool.filter(m=>m!==first)
   const second=remaining.find(m=>m%3===style(s))??remaining[0]
   assert.equal(picked.series.bestOf,bestOf)
   assert.deepEqual(picked.series.maps,[first,second,...remaining.filter(m=>m!==second)])
   assertFreshMap(picked,0)
  }
 }
}

function simulate(tier,code){
 let s=career(tier)
 const before=structuredClone(accounts(s))
 start(s);veto(s,0);chooseMap(s,s.pool[0])
 for(let i=0;s.phase!=='战报';i++){
  assertFreshMap(s,i)
  const score=[...s.score]
  quickDraft(s)
  assert.equal(new Set([s.ban,s.aiBanHero]).size,2)
  assert.equal(s.picks.length,5)
  assert(s.picks.every((hero,slot)=>![s.ban,s.aiBanHero].includes(slot*3+hero)))
  for(let r=0;s.phase==='指挥';r++){
   assert(r<5)
   assert.deepEqual(accounts(s),before)
   assert.deepEqual(s.score,score)
   round(s,s.auto??Math.floor(code/3**i)%3);s=reload(s)
  }
  const won=s.series.results.at(-1).core[1]===0
  score[won?0:1]++
  assert.deepEqual(s.score,score)
  if(s.phase==='战报')break
  assert.equal(s.phase,'局间')
  assert.deepEqual(accounts(s),before)
  const intermission=structuredClone(s)
  next(s);round(s,1);settleWeek(s);quickDraft(s)
  assert.deepEqual(s,intermission)
  nextMap(s);nextMap(s)
 }
 assertSettlement(s,before)
 const settled=structuredClone(s)
 nextMap(s);round(s,1);settleWeek(s)
 assert.deepEqual(s,settled)
 return s.score.join(':')
}
const totals=new Set()
for(const tier of [2,3,4])for(let code=0;code<(tier===2?27:243);code++){
 const score=simulate(tier,code)
 if(tier>=3)totals.add(score)
}
assert.deepEqual(totals,new Set(['3:0','3:1','3:2','2:3','1:3','0:3']))

for(const tier of [2,3,4]){
 let legacy=career(tier)
 Object.assign(legacy,{phase:'地图禁用',pool:[0,1,2,3],score:[0,0],rounds:[],picks:[],foes:[],core:null,auto:null})
 legacy=reload(legacy);veto(legacy,0);chooseMap(legacy,legacy.pool[0]);quickDraft(legacy)
 round(legacy,2);legacy=reload(legacy)
 assert.equal(legacy.score[0]+legacy.score[1],1)
 assert.equal(legacy.core,null)
 while(legacy.phase==='指挥')round(legacy,2)
 assert.equal(Math.max(...legacy.score),3)
 assert.equal(legacy.log[0].bestOf,undefined)
 const saved=reload(legacy)
 settleWeek(saved);assert.deepEqual(saved,legacy)
 next(saved);start(saved)
 assert.equal(saved.series.bestOf,tier===2?3:5)
}
let city=career(1)
start(city);veto(city,0);chooseMap(city,city.pool[0]);quickDraft(city)
while(city.phase==='指挥')round(city,city.auto??1)
delete city.series.bestOf
city=reload(city);nextMap(city);assertFreshMap(city,1)
while(city.phase!=='战报'){
 quickDraft(city)
 while(city.phase==='指挥')round(city,city.auto??1)
 if(city.phase==='局间')nextMap(city)
}
assert.equal(Math.max(...city.score),2)
assert.equal(city.log[0].bestOf,3)
console.log('513 new series, all format/veto/first-map combinations, and legacy saves passed')

async function playOffline(file){
 const {chromium}=require('playwright-core')
 const browser=await chromium.launch({channel:'msedge'})
 try{
  for(const [tactics,score] of [[[1,1,1],[3,0]],[[1,1,0,0,1],[3,2]],[[0,1,0,0,0],[2,3]]]){
   const p=await browser.newPage({offline:true}),errors=[]
   p.on('pageerror',error=>errors.push(error))
   const state=()=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
   const ready=()=>p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).buttons.length)
   const advance=()=>p.evaluate(()=>window.advanceTime(2000))
   const shot=name=>p.screenshot({path:'output/长系列赛-'+score.join('-')+'-'+name+'.png'})
   const click=async(prefix,index=0,twice=false)=>{
    await ready()
    const button=(await state()).buttons.filter(b=>b[0].startsWith(prefix))[index]
    assert(button,prefix)
    const [,x,y]=button
    await p.mouse.click(x,y)
    if(twice)await p.mouse.click(x,y)
   }
   const seed=restore(career(4)),before=accounts(seed)
   await p.goto(pathToFileURL(file).href)
   await p.evaluate(seed=>localStorage.setItem('dawn.career.v1',JSON.stringify(seed)),seed)
   await p.reload()
   await click('进入周六比赛')
   assert.equal((await state()).pool.length,7)
   if(score[1]===2)await shot('七图池')
   await click('禁用',0,true)
   assert.equal((await state()).phase,'地图选择')
   await p.reload();await ready()
   assert.equal((await state()).pool.length,5)
   await click('选定首图')
   const opponent=(await state()).opponent
   for(let i=0;i<tactics.length;i++){
    let current=await state()
    assertFreshMap(current,i)
    assert.deepEqual(accounts(current),before)
    assert.equal(current.opponent,opponent)
    if(i===0){
     await click('铁卫')
     await click('霜盾')
     await p.reload();await ready()
     assert.deepEqual((await state()).picks,[2])
     await click('按专长')
    }else{
     if(i===4){
      await p.reload();await ready()
      assertFreshMap(await state(),i)
      await shot('决胜图禁选')
     }
     await click('按推荐',0,true)
    }
    assert.equal((await state()).picks.length,5)
    while((current=await state()).phase==='指挥'){
     await click(['抱团','分线','拉扯'][tactics[i]])
     if((await state()).auto!=null)await advance()
     await advance()
    }
    if(i===tactics.length-1)break
    assert.equal(current.phase,'局间')
    assert.deepEqual(accounts(current),before)
    await p.reload();await ready()
    assert.deepEqual((await state()).series,current.series)
    assert.deepEqual((await state()).score,current.score)
    if(i===3){assert.deepEqual(current.score,[2,2]);await shot('决胜前局间')}
    await click('进入',0,true)
   }
   const final=await state()
   assert.equal(final.opponent,opponent)
   assert.deepEqual(final.score,score)
   assertSettlement(final,before)
   await shot('结算')
   await p.reload();await ready()
   assert.deepEqual(accounts(await state()),accounts(final))
   await click('逐图复盘')
   await click('第 '+tactics.length+' 图')
   assert.equal((await state()).reviewMap,tactics.length-1)
   await shot('复盘')
   await click('前往');await advance()
   assert.equal((await state()).week,seed.week+1)
   assert.equal((await state()).opponent===opponent,score[0]<score[1])
   assert.deepEqual(errors,[])
   await p.close()
   console.log('Offline BO5',score.join(':'),'passed')
  }
 }finally{await browser.close()}
}
if(process.argv[2])playOffline(process.argv[2]).catch(error=>{console.error(error);process.exitCode=1})
