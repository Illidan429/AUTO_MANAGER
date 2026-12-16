const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {fresh,restore,prospect,enterClub,swapFighter,train,start,veto,chooseMap,ban,pick,quickDraft,round,nextMap,settleWeek,next,wage,fighterAction,style}=require('node:vm').runInThisContext(
 fs.readFileSync('src/career.js','utf8')+';({fresh,restore,prospect,enterClub,swapFighter,train,start,veto,chooseMap,ban,pick,quickDraft,round,nextMap,settleWeek,next,wage,fighterAction,style})')

const reload=s=>restore(JSON.parse(JSON.stringify(s)))
function club(){
 const s=fresh()
 s.roster=Array.from({length:5},(_,i)=>prospect(s,i,0))
 return s
}
function finishMap(s,tactics){
 while(s.phase==='指挥')round(s,s.auto??tactics[s.rounds.length/2])
}
function blueWhale({training=false,rookie=true,hero=1,opening=1}={}){
 let s=club();enterClub(s)
 if(training)assert.equal(train(s,s.reserve),3)
 if(rookie)swapFighter(s)
 start(s);veto(s,0);chooseMap(s,1);ban(s,14)
 for(const h of [2,hero,1,0,0])pick(s,h)
 round(s,opening)
 s=reload(s)
 round(s,s.auto)
 const event=s.rounds[1]
 const forecast=fighterAction(s,opening,style(s),s.roster[1],hero)
 assert.deepEqual(forecast,event.field)
 assert.equal(event.gap,Math.floor(s.matchLineup.reduce((sum,p)=>sum+p.skill,0)/5)-49+event.fit+event.counter+event.objective+event.luck+event.field.points)
 finishMap(s,[opening,0,0])
 assert.equal(s.log[0].rival,'蓝鲸')
 return {s,event}
}

const untrained=blueWhale(),trained=blueWhale({training:true})
assert.equal(untrained.event.luck,trained.event.luck)
assert.equal(untrained.s.matchLineup.reduce((a,p)=>a+p.skill,0)+3,trained.s.matchLineup.reduce((a,p)=>a+p.skill,0))
assert.equal(untrained.event.gap+5,trained.event.gap)
assert.equal(untrained.event.damage+5,trained.event.damage)
assert.deepEqual([untrained.event.field.setup,untrained.event.field.travel,untrained.event.field.points],[10,3,-2])
assert.deepEqual([trained.event.field.setup,trained.event.field.travel,trained.event.field.points],[8,3,3])
const otherHero=blueWhale({training:true,hero:0}).event.field
assert.equal(otherHero.setup,trained.event.field.setup+1)
assert.equal(otherHero.points,-2)
const veteran=blueWhale({opening:0,rookie:false}).event.field
const rookie=blueWhale({opening:0}).event.field
assert(veteran.setup<rookie.setup)
assert.equal(veteran.points,4)
assert.equal(rookie.points,-2)
assert.deepEqual(trained.s.score,[0,1])
assert.equal(trained.s.log[0].field.points,3)
assert.equal(trained.s.reserve.skill,club().roster[1].skill)
assert.equal(trained.s.cash,2200+560+240-wage(trained.s))
const settled=reload(trained.s)
settleWeek(settled);assert.deepEqual(settled,trained.s)
next(settled);next(settled)
assert.equal(settled.week,2)
assert.equal(settled.roster[1].name,'逐溪')
assert.equal(settled.roster[1].drills,1)
assert.equal(settled.log[0].field.name,'逐溪')
swapFighter(settled)
assert.equal(settled.reserve.name,'逐溪')
assert.equal(settled.reserve.drills,1)

for(const tier of [1,4]){
 let s=club();s.tier=tier;enterClub(s)
 const original=structuredClone(s.roster)
 train(s,s.reserve)
 assert.deepEqual(s.roster,original)
 swapFighter(s);start(s);veto(s,0);chooseMap(s,s.pool[0])
 const frozen=structuredClone(s.matchLineup),reserve=structuredClone(s.reserve),cash=s.cash
 for(let i=0;s.phase!=='战报';i++){
  assert.equal(s.series.results.length,i)
  assert.deepEqual(s.matchLineup,frozen)
  assert.equal(s.cash,cash)
  swapFighter(s);assert.equal(train(s,s.roster[1]),0)
  assert.deepEqual(s.roster,frozen)
  quickDraft(s);finishMap(s,[1,1,1]);s=reload(s)
  assert.equal(s.series.results[i].rounds[1].field.name,'逐溪')
  if(s.phase==='局间')nextMap(s)
 }
 assert.deepEqual(s.reserve,reserve)
 assert.equal(s.log.length,1)
 assert.equal(s.log[0].growth.length,5)
 assert.equal(s.cash,cash+s.log[0].income)
}

// 0.3 headquarters gets a reserve once; an ongoing 0.3 match keeps its rules.
const oldClub=club();oldClub.phase='总部'
const oldHeadquarters=structuredClone(oldClub)
const migrated=reload(oldClub)
assert.deepEqual(migrated.roster,oldClub.roster)
assert.equal(migrated.cash,oldClub.cash)
assert.deepEqual(reload(migrated),migrated)
start(oldClub);veto(oldClub,0);chooseMap(oldClub,1);quickDraft(oldClub)
round(oldClub,1)
const oldMatch=reload(oldClub)
finishMap(oldMatch,[1,1,1]);assert(oldMatch.rounds.every(r=>!r.field))
assert.equal(oldMatch.reserve,undefined)
assert.deepEqual(reload(oldMatch),oldMatch)
const oldReport=structuredClone(oldMatch)
next(oldMatch);assert.equal(oldMatch.reserve.name,'逐溪')
console.log('Lineup comparisons, loss/rematch, lineup lock and 0.3 migration passed')

async function playOffline(file){
 const {chromium}=require('playwright-core')
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const page=await browser.newPage({offline:true}),errors=[]
  page.on('pageerror',error=>errors.push(error))
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const ready=()=>page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).buttons.length)
  const advance=()=>page.evaluate(()=>window.advanceTime(2000))
  await page.addInitScript(()=>{
   const draw=CanvasRenderingContext2D.prototype.fillText
   window.copyIssues=[]
   CanvasRenderingContext2D.prototype.fillText=function(value,...args){
    if(/目标分|交锋得分|目标加分|总分差|适配|临场发挥 [+-]|克制 [+-]|分差绝对值/.test(value))window.copyIssues.push(value)
    return draw.call(this,value,...args)
   }
  })
  const shot=name=>page.screenshot({path:'output/首发竞争-'+name+'.png'})
  const click=async(prefix,index=0)=>{
   await ready()
   const button=(await state()).buttons.filter(b=>b[0].startsWith(prefix))[index]
   assert(button,prefix)
   await page.mouse.click(button[1],button[2])
  }
  const reloadPage=async()=>{assert.deepEqual(await page.evaluate(()=>window.copyIssues),[]);await page.reload();await ready();return state()}
  await page.goto(pathToFileURL(file).href)
  for(let i=0;i<5;i++)await click('签约')
  const first=await state(),veteran=first.roster[1].name
  await click('专项训练',1)
  assert.equal((await state()).roster[1].name,veteran)
  assert.equal((await state()).reserve.drills,1)
  await click('改为首发')
  const home=await reloadPage()
  assert.equal(home.roster[1].name,'逐溪')
  assert.equal(home.reserve.name,veteran)
  assert.equal(home.energy,1)
  await shot('第一周备战')
  await click('进入周六比赛');await click('禁用');await reloadPage();await click('选定')
  for(const title of ['潮歌','霜盾','牧狼','猎鹰','雷君','晨钟']){
   if(title==='牧狼')await shot('选英雄')
   await click(title)
  }
  await shot('开局指挥')
  await click('分线');await advance()
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).rounds.length===2)
  await shot('及时支援')
  await advance()
  assert.deepEqual((await state()).rounds[1].field,trained.event.field)
  for(let i=0;i<2;i++){
   await shot('后续指挥'+(await state()).rounds.length)
   await click('抱团')
   if((await state()).auto!=null)await advance()
   await advance()
  }
  const report=await reloadPage()
  assert.deepEqual(report.score,[0,1])
  assert.equal(report.log[0].field.points,3)
  await click('攻防复盘');await shot('失利复盘')
  await click('前往');await advance()
  const rematch=await reloadPage()
  assert.equal(rematch.week,2)
  assert.equal(rematch.opponent,'蓝鲸')
  assert.equal(rematch.roster[1].name,'逐溪')
  await click('改为首发');await shot('第二周换回首发')
  await click('进入周六比赛');await click('禁用');await reloadPage();await click('选定');await click('潮歌');await click('按专长')
  assert.equal((await state()).matchLineup[1].name,veteran)
  for(let i=0;(await state()).phase==='指挥';i++){
   assert(i<3)
   await shot('后续指挥'+(await state()).rounds.length)
   await click('抱团')
   if((await state()).auto!=null)await advance()
   await advance()
  }
  const second=await reloadPage()
  assert.equal(second.phase,'战报')
  assert.equal(second.log[0].field.name,veteran)
  assert.equal(second.log[1].field.name,'逐溪')
  await click('前往');await advance()
  await click('改为首发');await click('转会市场')
  const market=await state(),replacement=prospect(market,1,1)
  await click('替换签约',1)
  const signed=await reloadPage()
  assert.equal(signed.roster[1].name,'逐溪')
  assert.equal(signed.reserve.name,replacement.name)
  assert.equal(signed.cash,market.cash-replacement.fee)

  async function loadOldSave(save){
   await page.evaluate(save=>localStorage.setItem('dawn.career.v1',JSON.stringify(save)),save)
   return reloadPage()
  }
  const restored=await loadOldSave(oldHeadquarters)
  assert.deepEqual(restored.roster,oldHeadquarters.roster)
  assert.equal(restored.reserve.name,'逐溪')
  const previous=await loadOldSave(oldReport)
  assert.equal(previous.cash,oldReport.cash)
  assert.deepEqual(previous.log,oldReport.log)
  await click('前往');await advance()
  assert.equal((await state()).reserve.name,'逐溪')
  assert.deepEqual(errors,[])
  console.log('Offline two-week rematch, transfer and 0.3 save migration passed')
 }finally{await browser.close()}
}
if(process.argv[2])playOffline(process.argv[2]).catch(error=>{console.error(error);process.exitCode=1})
