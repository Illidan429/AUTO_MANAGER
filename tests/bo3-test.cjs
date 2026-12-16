const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {fresh,restore,prospect,start,veto,chooseMap,ban,pick,round,nextMap,next,settleWeek,heroes,wage}=require('node:vm').runInThisContext(
 fs.readFileSync('src/career.js','utf8')+';({fresh,restore,prospect,start,veto,chooseMap,ban,pick,round,nextMap,next,settleWeek,heroes,wage})')

const reload=s=>restore(JSON.parse(JSON.stringify(s)))
const account=s=>({week:s.week,tier:s.tier,energy:s.energy,cash:s.cash,wins:s.wins,log:s.log,roster:s.roster,reserve:s.reserve})
function city(){
 const s={...fresh(),tier:1,week:5,phase:'总部'}
 s.roster=Array.from({length:5},(_,i)=>({...prospect(s,i,0),skill:54}))
 return s
}
function assertSeries(s,before){
 const results=s.series.results,won=Number(s.score[0]===2),prize=won?970:360
 assert.equal(s.phase,'战报')
 assert.equal(s.week,before.week)
 assert.equal(s.wins,before.wins+won)
 assert.equal(s.cash,before.cash+560-wage(before)+prize)
 assert.equal(results.length,s.score[0]+s.score[1])
 assert.equal(s.log.length,before.log.length+1)
 assert.deepEqual(s.log[0].mapsPlayed,results.map(({map,core})=>({map,core})))
 assert.deepEqual(s.log[0].score,s.score)
 assert.deepEqual(s.log[0].growth,Array(5).fill(2-won))
 assert(s.roster.every((p,i)=>p.skill===before.roster[i].skill+2-won))
}
function assertNewMap(s,i){
 assert.equal(s.phase,'英雄禁用')
 assert.equal(s.map,s.series.maps[i])
 assert.deepEqual(s.score,s.series.results.reduce((score,m)=>{
  score[Number(m.core[1]!==0)]++
  return score
 },[0,0]))
 assert.deepEqual(s.core,[100,100])
 for(const field of ['ban','aiBanHero'])assert.equal(s[field],undefined)
 for(const field of ['picks','foes','rounds'])assert.deepEqual(s[field],[])
}
function simulate(banned,first,tactics){
 let s=city()
 const before=structuredClone(account(s))
 start(s);veto(s,banned);chooseMap(s,first)
 assert.equal(new Set(s.series.maps).size,3)
 assert(!s.series.maps.includes(banned))
 assert.equal(s.series.maps[0],first)
 for(let i=0;i<3;i++){
  assertNewMap(s,i)
  ban(s,3*i+2)
  while(s.phase==='英雄选择'){
   const j=s.picks.length
   pick(s,[s.roster[j].style,s.map%3,0,1,2].find(h=>![s.ban,s.aiBanHero].includes(j*3+h)))
  }
  for(let r=0;s.phase==='指挥';r++){
   assert(r<5)
   assert.deepEqual(account(s),before)
   round(s,s.auto??tactics[i]);s=reload(s)
  }
  const m=s.series.results.at(-1)
  assert(m.core.includes(0))
  assert.equal(m.map,s.series.maps[i])
  assert.equal(m.ban,3*i+2)
  if(s.phase==='战报')break
  assert.equal(s.phase,'局间')
  assert.deepEqual(account(s),before)
  if(i===1)assert.deepEqual(s.score,[1,1])
  const saved=reload(s)
  next(s);round(s,1);settleWeek(s)
  assert.deepEqual(s,saved)
  nextMap(s)
 }
 assertSeries(s,before)
 const saved=reload(s)
 nextMap(s);round(s,1);settleWeek(s)
 assert.deepEqual(s,saved)
 return s.score.join(':')
}

const results=new Set()
for(let banned=0;banned<4;banned++)for(let first=0;first<4;first++)if(first!==banned){
 for(let n=0;n<27;n++)results.add(simulate(banned,first,[n%3,Math.floor(n/3)%3,Math.floor(n/9)]))
}
assert.deepEqual(results,new Set(['2:0','2:1','1:2','0:2']))
const legacy=city()
Object.assign(legacy,{phase:'地图禁用',pool:[0,1,2,3],score:[0,0],rounds:[],picks:[],foes:[],core:null,auto:null})
veto(legacy,0);chooseMap(legacy,legacy.pool[0]);ban(legacy,14)
let resumed=reload(legacy)
for(const h of [0,1,0,1,1])pick(resumed,h)
round(resumed,2);resumed=reload(resumed)
assert.equal(resumed.score[0]+resumed.score[1],1)
while(resumed.phase==='指挥')round(resumed,2)
assert.equal(Math.max(...resumed.score),3)
assert.deepEqual(reload(resumed),resumed)
next(resumed);start(resumed)
assert.deepEqual(resumed.series,{bestOf:3,maps:[],results:[]})
console.log('324 BO3 series and a legacy city save passed')

async function playOffline(file){
 const {chromium}=require('playwright-core')
 const browser=await chromium.launch({channel:'msedge'})
 try{
  for(const {strategy,score} of [
   {strategy:['分线','分线'],score:[2,0]},
   {strategy:['分线','拉扯','分线'],score:[2,1]},
   {strategy:['分线','拉扯','拉扯'],score:[1,2]}
  ]){
   const p=await browser.newPage({offline:true}), errors=[]
   p.on('pageerror',error=>errors.push(error))
   const tag=score.join('-')
   const shot=name=>p.screenshot({path:'output/城市赛-'+tag+'-'+name+'.png'})
   const state=()=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
   const ready=()=>p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).buttons.length)
   const click=async(prefix,index=0)=>{
    await ready()
    const button=(await state()).buttons.filter(a=>a[0].startsWith(prefix))[index]
    assert(button,prefix)
    await p.mouse.click(button[1],button[2])
    return button.slice(1)
   }
   const seed=restore(city()),before=account(seed)
   await p.goto(pathToFileURL(file).href)
   await p.evaluate(s=>localStorage.setItem('dawn.career.v1',JSON.stringify(s)),seed)
   await p.reload()
   await click('进入周六比赛')
   await click('禁用')
   assert.deepEqual((await state()).pool,[1,2,3])
   await p.reload()
   await click('选定首图')
   assert.deepEqual((await state()).series.maps,[1,3,2])
   const opponent=(await state()).opponent
   for(let i=0;i<strategy.length;i++){
    const draft=await state()
    assertNewMap(draft,i)
    assert.deepEqual(account(draft),before)
    assert.equal(draft.opponent,opponent)
    if(i===2)await shot('决胜图禁选')
    await click(heroes[i][2])
    if(i===0){
     await click(heroes[0][0])
     await p.reload();await ready()
     assert.deepEqual((await state()).picks,[0])
    }
    await click('按专长')
    assert.equal((await state()).picks.length,5)
    const fastForward=()=>p.evaluate(()=>window.advanceTime(2000))
    while((await state()).phase==='指挥'){
     await click(strategy[i])
     const current=await state()
     if(current.auto!=null&&i===0&&current.rounds.length===1){
      await p.reload();await p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).rounds.length===1)
      await fastForward();await fastForward()
      assert.equal((await state()).rounds.length,2)
     }else if(current.auto!=null)await fastForward()
     await fastForward()
    }
    const result=await state()
    if(i===strategy.length-1)break
    assert.equal(result.phase,'局间')
    assert.deepEqual(account(result),before)
    await p.reload();await ready()
    const restored=await state()
    assert.deepEqual(restored.series,result.series)
    assert.deepEqual(restored.score,i===0?[1,0]:[1,1])
    assert.equal(restored.opponent,opponent)
    assert.deepEqual(account(restored),before)
    await shot('局间'+(i+1))
    const [x,y]=await click(i===0?'进入第二图':'进入决胜图')
    await p.mouse.click(x,y)
   }
   const final=await state()
   assert.equal(final.opponent,opponent)
   assert.deepEqual(final.score,score)
   assertSeries(final,before)
   await shot('结算')
   await p.reload();await ready()
   assert.deepEqual(account(await state()),account(final))
   await click('逐图复盘')
   await click('第 '+strategy.length+' 图')
   assert.equal((await state()).reviewMap,strategy.length-1)
   await shot('复盘')
   await click('前往')
   await p.evaluate(()=>window.advanceTime(2000))
   assert.equal((await state()).week,6)
   assert.equal((await state()).opponent===opponent,score[0]<score[1])
   assert.deepEqual(errors,[])
   await p.close()
   console.log('Offline BO3',tag,'passed')
  }
 }finally{await browser.close()}
}
if(process.argv[2])playOffline(process.argv[2]).catch(error=>{console.error(error);process.exitCode=1})
