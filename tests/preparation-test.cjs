const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const api='fresh prospect enterClub clubPlayers restore train matchDay togglePlayer lockLineup veto chooseMap draftHero finishDraft availableHeroes swapAssignment setLane setOpening launchMap round nextMap settleWeek next wage draftOrder heroPool'.split(' ')
const {fresh,prospect,enterClub,clubPlayers,restore,train,matchDay,togglePlayer,lockLineup,veto,chooseMap,draftHero,finishDraft,availableHeroes,swapAssignment,setLane,setOpening,launchMap,round,nextMap,settleWeek,next,wage,draftOrder,heroPool}=require('node:vm').runInThisContext(
 fs.readFileSync('src/career.js','utf8')+';({'+api.join(',')+'})')

const reload=s=>restore(JSON.parse(JSON.stringify(s)))
function club(tier){
 const s=fresh()
 s.tier=tier
 s.roster=Array.from({length:5},(_,i)=>prospect(s,i,0))
 enterClub(s)
 s.bench=[{...s.reserve,name:'迟舟',role:1,quickClear:false}]
 return s
}
function validateDraft(s){
 assert.deepEqual(s.draft.map(a=>a.turn),draftOrder)
 assert.equal(new Set(s.draft.map(a=>a.hero)).size,16)
 assert.equal(s.picks.length,5)
 assert.equal(s.foes.length,5)
 assert.equal(availableHeroes(s).length,heroPool.length-16)
 assert.deepEqual([...s.plan.map(a=>a.player)].sort(),[0,1,2,3,4])
 assert.deepEqual([...s.plan.map(a=>a.hero)].sort(),[...s.picks].sort())
}
function finishMap(s){
 while(s.phase==='指挥')round(s,s.auto??1)
}
const cycle=(s,i)=>setLane(s,i,(s.plan[i].lane+1)%3)
// Reject duplicate or unsigned players even if a restored lineup contains five entries.
for(const slots of [[0,0,1,2,3],[0,1,2,7,3],[5,0,1,6,2],[0,1,2,3,4]]){
 const test=club(0)
 matchDay(test)
 test.lineupSlots=slots
 lockLineup(test)
 assert.equal(test.phase,new Set(slots).size===5&&slots.every(i=>i<7)?'地图禁用':'比赛日')
}
function manuallyDraft(s){
 draftHero(s,0)
 draftHero(s,0)
 assert.equal(s.draft.length,2)
 draftHero(s,availableHeroes(s).find(h=>h<20))
 assert.equal(s.draft.length,4)
 const healer=availableHeroes(s).find(h=>h>=20)
 draftHero(s,healer)
 assert.deepEqual(s.picks,[healer])
 finishDraft(s)
 validateDraft(s)
}
let bout=club(0)
matchDay(bout);lockLineup(bout);veto(bout,0);chooseMap(bout,bout.pool[0])
manuallyDraft(bout);setOpening(bout,1)
const testRound=(s,change)=>{
 const copy=reload(s)
 change(copy)
 launchMap(copy);round(copy,copy.auto)
 return copy.rounds
}
const baseline=testRound(bout,()=>{})
const changedPlayer=testRound(bout,s=>swapAssignment(s,'player',1,2))
const changedHero=testRound(bout,s=>swapAssignment(s,'hero',1,2))
const changedLane=testRound(bout,s=>cycle(s,1))
const changedTactic=testRound(bout,s=>setOpening(s,0))
assert.notEqual(changedPlayer[1].field.name,baseline[1].field.name)
assert.notEqual(changedHero[1].field.heroName,baseline[1].field.heroName)
assert.notEqual(changedLane[1].field.name,baseline[1].field.name)
assert.notEqual(changedTactic[1].t,baseline[1].t)
assert.equal(changedTactic[1].t,changedTactic[0].t)

for(const tier of [0,1,2,3,4]){
 const bestOf=[1,3,3,5,5][tier],pool=bestOf===5?7:4
 for(let banned=0;banned<pool;banned++){
  let s=club(tier)
  const players=clubPlayers(s)
  assert.equal(train(s,players[6]),3)
  matchDay(s);togglePlayer(s,6)
  assert.equal(s.lineupSlots.length,5)
  togglePlayer(s,0);lockLineup(s)
  assert.equal(s.phase,'比赛日')
  togglePlayer(s,6);togglePlayer(s,4);togglePlayer(s,5);lockLineup(s)
  const locked=structuredClone(s.matchLineup),cash=s.cash
  const skill=clubPlayers(s).map(p=>p.skill),weeksWage=wage(s)
  assert.equal(locked.filter(p=>p.role===1).length,3)
  veto(s,banned);s=reload(s)
  assert.deepEqual(s.mapDraft.map(a=>a.side),bestOf===3?['蓝']:['蓝','红'])
  chooseMap(s,s.pool[0])
  assert.equal(s.mapDraft.filter(a=>a.action==='排定').length,Math.max(0,bestOf-2))
  assert.equal(s.mapDraft.filter(a=>a.order).length,bestOf)
  for(let i=0;s.phase!=='战报';i++){
   assert.deepEqual(s.matchLineup,locked)
   assert.deepEqual(s.draft,[])
   if(i===0)manuallyDraft(s)
   else{finishDraft(s);validateDraft(s)}
   const before=structuredClone(s.plan)
   swapAssignment(s,'player',1,3)
   assert.deepEqual(s.plan.map(a=>a.hero),before.map(a=>a.hero))
   const swapped=s.plan.map(a=>a.player)
   swapAssignment(s,'hero',1,3)
   assert.deepEqual(s.plan.map(a=>a.player),swapped)
   cycle(s,2);setOpening(s,1)
   const plan=structuredClone(s.plan)
   s=reload(s);launchMap(s)
   assert.equal(s.rounds[0].t,1)
   finishMap(s);s=reload(s)
   assert.deepEqual((s.series?.results[i]??s).plan,plan)
   if(s.phase==='局间'){
    assert.equal(s.cash,cash)
    nextMap(s);assert.equal(s.plan,undefined)
   }
  }
  assert.equal(s.log.length,1)
  assert.equal(s.cash,cash+560+s.log[0].prize-weeksWage)
  const slots=s.lineupSlots
  assert.deepEqual(clubPlayers(s).map((p,i)=>p.skill-skill[i]),skill.map((_,i)=>slots.includes(i)?s.score[0]>s.score[1]?1:2:0))
  const settled=reload(s);settleWeek(settled);assert.deepEqual(settled,s)
  next(s);matchDay(s);assert.deepEqual(s.lineupSlots,slots)
 }
}
console.log('26 new-preparation match routes: 7-player squad, maps, 16 turns, deployment, reload, accounts')

async function offline(file){
 const {chromium}=require('playwright-core')
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const page=await browser.newPage({offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e))
  await page.addInitScript(()=>{
   const fillText=CanvasRenderingContext2D.prototype.fillText
   window.forecasts=[]
   CanvasRenderingContext2D.prototype.fillText=function(value,...args){
    if(/预计|预估|预计.*秒|交锋得分|总分差/.test(value))window.forecasts.push(value)
    return fillText.call(this,value,...args)
   }
  })
  const read=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const ready=()=>page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).buttons.length)
  const checkCopy=async()=>assert.deepEqual(await page.evaluate(()=>window.forecasts),[])
  const click=async(prefix,i=0)=>{
   await ready()
   const b=(await read()).buttons.filter(b=>b[0].startsWith(prefix))[i]
   assert(b,prefix)
   await page.mouse.click(b[1],b[2])
   return b
  }
  const restorePage=async()=>{await checkCopy();await page.reload();await ready();return read()}
  const advance=()=>page.evaluate(()=>window.advanceTime(2000))
  const shot=name=>page.screenshot({path:'output/赛前交付-'+name+'.png'})
  const compact=async name=>{
   await page.setViewportSize({width:1024,height:576})
   await page.waitForFunction(()=>Math.round(document.querySelector('canvas').getBoundingClientRect().width)===1024)
   await shot(name+'-1024')
   await page.setViewportSize({width:1280,height:720})
   await page.waitForFunction(()=>Math.round(document.querySelector('canvas').getBoundingClientRect().width)===1280)
  }
  const maps=async()=>{
   await click('禁用')
   await restorePage()
   await click('选定')
   await shot('地图棋盘')
   await click('进入英雄禁选')
  }
  const launch=async()=>{
   await click('分线推进');await click('开始本图')
   await advance();await advance()
   const initial=await read()
   assert.equal(initial.rounds[0].t,1)
   if(initial.rounds[1]?.field)await shot('实战')
   while((await read()).phase==='指挥'){
    await click('分线推进')
    if((await read()).auto!=null)await advance()
    await advance()
   }
  }
  await page.goto(pathToFileURL(file).href)
  for(let i=0;i<5;i++)await click('签约')
  await click('专项训练',5)
  assert.equal((await read()).reserve.drills,1)
  await shot('全队训练')
  const home=await read()
  await click('收起引导')
  await click('进入周六比赛')
  await click('取消 '+home.roster[1].name)
  await click('选择 逐溪')
  await restorePage();await shot('名单与情报')
  await compact('名单与情报')
  await click('锁定名单')
  await maps()
  const ban=await click('铁卫')
  await page.mouse.click(ban[1],ban[2])
  assert.equal((await read()).draft.length,2)
  await click('火羽')
  const healer=(await read()).buttons.find(b=>heroPool.slice(20).includes(b[0]))
  assert(healer)
  await click(healer[0])
  const first=await restorePage()
  assert.deepEqual(first.picks,[heroPool.indexOf(healer[0])])
  await shot('首抢治疗')
  await click('快捷补齐')
  const deployed=await read()
  const [,source,target]=deployed.buttons.filter(b=>b[0].startsWith('选手 '))
  await page.mouse.move(source[1],source[2])
  await page.mouse.down()
  await page.mouse.move(target[1],target[2],{steps:4})
  await page.mouse.up()
  assert.equal((await read()).plan[1].player,deployed.plan[2].player)
  assert.deepEqual((await read()).plan.map(a=>a.hero),deployed.plan.map(a=>a.hero))
  await click('英雄 ',1);await click('英雄 ',2)
  await click('下路')
  await restorePage();await shot('独立部署');await compact('独立部署')
  await click('查看英雄禁选');await shot('完整英雄棋盘');await compact('完整英雄棋盘');await click('返回')
  await launch()
  const report=await restorePage()
  assert.equal(report.phase,'战报')
  assert(report.matchLineup.some(p=>p.name==='逐溪'))
  await click('攻防复盘');await shot('首战复盘')
  await click('前往');await advance()
  await click('进入周六比赛')
  assert.deepEqual((await read()).lineupSlots,report.lineupSlots)

  const city=club(1)
  await page.evaluate(save=>localStorage.setItem('dawn.career.v1',JSON.stringify(save)),city)
  await restorePage();await click('进入周六比赛')
  await click('取消 '+city.roster[0].name);await click('选择 迟舟')
  await shot('七人名单');await compact('七人名单')
  await click('锁定名单');await maps()
  await click('快捷补齐');await launch()
  const between=await restorePage()
  assert.equal(between.phase,'局间')
  await shot('城市赛局间')
  await click('进入第二图')
  const second=await restorePage()
  assert.deepEqual(second.draft,[])
  assert.deepEqual(second.matchLineup,between.matchLineup)
  await shot('城市赛第二图')
  await click('快捷补齐');await launch()
  if((await read()).phase==='局间'){
   await click('进入决胜图');await click('快捷补齐');await launch()
  }
  const result=await restorePage()
  assert.equal(result.phase,'战报')
  assert.equal(result.log.length,1)
  await click('逐图复盘');await click('第 2 图');await shot('城市赛第二图复盘')
  assert.deepEqual(errors,[])
  console.log('Edge offline: recruitment, first fight, rematch roster, second-map reset and per-map report')
 }finally{await browser.close()}
}
if(process.argv[2])offline(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1})
