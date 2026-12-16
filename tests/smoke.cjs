const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage({offline:true}),errors=[]
 p.on('pageerror',e=>errors.push(e))
 await p.goto(pathToFileURL(process.argv[2]||'index.html').href)
 const read=async()=>{await p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).buttons.length);return p.evaluate(()=>JSON.parse(window.render_game_to_text()))}
 const click=async(str,last=false)=>{
  const a=(await read()).buttons.filter(b=>b[0].startsWith(str))
  assert(a.length,str)
  const [,x,y]=a[last?a.length-1:0]
  await p.mouse.click(x,y)
 }
 fs.mkdirSync('output',{recursive:true})
 assert.equal((await read()).guide[0],0)
 await click('收起引导');await p.reload()
 assert.equal((await read()).guide,null)
 await click('教练引导')
 assert.equal((await read()).guide[0],0)
 // Simulate a save written before the guide preference existed.
 await p.evaluate(()=>localStorage.removeItem('dawn.career.v1.guide'))
 await p.reload()
 const seen=new Set(),formats=new Map()
 for(let n=0;n<1200;n++){
  const s=await read(),k=s.phase+s.tab
  if(s.week===2&&s.phase==='总部'&&s.tab===0)await p.screenshot({path:'output/新对手.png'})
  assert(s.cash>=0&&s.energy>=0)
  if(s.week===1){
   assert.equal(s.guide[0],({比赛日:1,本图部署:4})[s.phase]??['组队','总部','地图','英雄','指挥','战报'].findIndex(v=>s.phase.startsWith(v)))
   const width=await p.evaluate(lines=>{
    const ctx=document.createElement('canvas').getContext('2d')
    ctx.font='16px "Microsoft YaHei",sans-serif'
    return Math.max(...lines.map(line=>ctx.measureText(line).width))
   },s.guide.slice(2))
   assert(width<575,s.guide.join(' '))
  }else assert.equal(s.guide,null)
  if(!seen.has(k)){seen.add(k);await p.screenshot({path:'output/'+k+'.png'})}
  if(s.phase==='冠军'){console.log('champion',s.week,formats);break}
  if(s.phase==='组队')await click('签约')
  else if(s.phase==='总部'){
   if(s.week===1&&s.base[0]===0){await click('基地建设');await click('升级');await click('赛程战绩');await click('阵容训练');continue}
   if(s.week>1&&s.tab===0&&s.cash>=650&&s.roster.some(a=>a.skill<48+s.tier*9)){await click('转会市场');continue}
   if(s.tab===1){
    const offer=s.buttons.find(b=>b[0].startsWith('替换')&&s.roster[(b[2]-347.5)/55].skill<48+s.tier*9)
    if(offer){await p.mouse.click(offer[1],offer[2]);continue}
   }else while((await read()).buttons.some(b=>b[0].startsWith('专项')))await click('专项',true)
   await click('进入')
  }else if(s.phase==='比赛日')await click('锁定名单')
  else if(s.phase==='本图部署'){
   await click('拉扯消耗')
   await click('开始本图')
   await p.evaluate(()=>window.advanceTime(2000))
   await p.evaluate(()=>window.advanceTime(2000))
  }else if(s.phase==='指挥'){
   await click('',true)
   const state=()=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
   const result=await state()
   assert(result.reveal>0&&!result.buttons.length)
   assert.equal(result.rounds.length,s.rounds.length+1)
   await p.mouse.click(1030,560)
   assert.deepEqual((await state()).score,result.score)
   if(s.week===1){
    await p.screenshot({path:'output/局间'+result.rounds.length+'.png'})
    assert(s.core)
   }
   if(result.auto!=null){
    assert.deepEqual(result.score,s.score)
    if(s.week===1&&!s.rounds.length){
     await p.reload()
     await p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).rounds.length>=2)
    }else await p.evaluate(()=>window.advanceTime(2000))
   }
   await p.evaluate(()=>window.advanceTime(2000))
  }else if(s.phase==='局间'){
   const last=s.series.results.at(-1)
   assert(last.core.includes(0))
   await click('进入')
   const draft=await read()
   assert.equal(draft.phase,'英雄禁用')
   assert.equal(draft.opponent,s.opponent)
   assert.notEqual(draft.map,last.map)
   assert.deepEqual(draft.score,s.score)
  }else if(s.phase==='战报'){
   console.log(s.week,s.tier,s.score)
   const bestOf=[1,3,3,5,5][s.tier]
   formats.set(s.tier,bestOf)
   assert.equal(s.series?.bestOf??1,bestOf)
   assert.equal(Math.max(...s.score),(bestOf+1)/2)
   assert.equal(s.log[0].rival,s.opponent)
   if(!s.tier){
    assert(s.core.includes(0))
    assert.equal(Math.max(...s.score),1)
   }
   if(s.week===1){
    await click('攻防复盘');assert((await read()).detail);await p.screenshot({path:'output/攻防复盘.png'})
    await click('返回结算');await p.reload();const restored=await read()
    for(const field of ['log','cash','roster','wins','core','score'])assert.deepEqual(restored[field],s[field])
   }
   await click('',true)
   if(s.week<=4){
    await p.waitForTimeout(900)
    await p.screenshot({path:"output/换周"+s.week+".png"})
   }
   await p.evaluate(()=>window.advanceTime(2000))
   const upcoming=await read()
   if(upcoming.phase!=='冠军'){
    assert.equal(upcoming.week,s.week+1)
    assert.equal(upcoming.opponent===s.opponent,s.score[0]<s.score[1])
   }
  }else if(s.phase==='地图禁用')await click('禁用',true)
  else if(s.phase==='地图选择'){
   await click('选定',true)
   await click('进入英雄禁选')
  }else if(s.phase.startsWith('英雄'))await click('快捷补齐')
  else assert.fail(s.phase)
 }
 assert.equal((await read()).phase,'冠军')
 assert.deepEqual([...formats.values()],[1,3,3,5,5])
 await p.reload()
 const champion=await read()
 assert.equal(champion.phase,'冠军')
 assert.equal(champion.log[0].bestOf,5)
 assert.deepEqual(champion.buttons.map(b=>b[0]),['全屏','重开','教练引导'])
 await click('重开');await click('重新组队');assert.equal((await read()).cash,2200)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
