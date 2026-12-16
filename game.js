const gold='#ffcf82',mint='#64e8da',white='#edf5ff',muted='#9bb3cd',red='#ff9484'
const key='dawn.career.v1'
let s=JSON.parse(localStorage.getItem(key)||'null')||fresh(),scene,c,tex,buttons=[],hover,tab=0,msg='',confirming=false
const rival=()=>rivals[s.tier*2+Math.min(1,matchWins(s))]
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function label(x,y,str,n=20,color=white,align='left',bold=false){
 c.font=(bold?'bold ':'')+n+'px "Microsoft YaHei",sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function poly(color,...points){
 c.fillStyle=color;c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.closePath();c.fill()
}
function button(x,y,w,h,title,fn,primary=false,enabled=true){
 const hot=enabled&&hover===x+','+y
 rect(x,y,w,h,!enabled?'#192938':primary?hot?'#ffe0a6':gold:hot?'#27516a':'#1a344b')
 rect(x,y,w,1,primary&&enabled?'#ffeacd':'#38536b')
 label(x+w/2,y+h/2,title,18,!enabled?'#668097':primary?'#192333':white,'center',true)
 if(enabled)buttons.push({x,y,w,h,title,fn})
}
function landscape(){
 const sky=c.createLinearGradient(0,0,1200,250)
 ;['#101a33','#1b3658','#485780','#ce7863'].forEach((v,i)=>sky.addColorStop(i/3,v))
 rect(0,0,1280,250,sky)
 let glow=c.createRadialGradient(1010,124,10,1010,124,230)
 glow.addColorStop(0,'#ffdb8e');glow.addColorStop(1,'#fca57500');rect(770,0,480,250,glow)
 c.beginPath();c.arc(1010,127,66,0,7);c.fillStyle='#ffe0a3';c.fill()
 for(let i=0;i<105;i++)rect(i*173%1280,i*77%200,2,2,'#fff6d588')
 for(let j=0;j<3;j++){
  for(let i=-1;i<15;i++){
   let x=i*105+j*57,y=80+Math.sin(i*8+j)*43+j*54
   poly(['#535574','#333e60','#16283e'][j],x-130,252,x,y,x+140,252)
   poly('#ffc99032',x,y,x+140,252,x+43,y+61,x+25,y+50)
  }
 }
 for(const [x,y,w] of [[898,139,28],[932,100,38],[981,148,22],[862,177,20],[1030,178,20],[914,162,35]]){
  poly('#142039',x,250,x,y,x-5,y,x+w/2,y-44,x+w+5,y,x+w,y,x+w,250)
  rect(x+w/2,y-60,1,22,gold);poly('#cc624b',x+w/2,y-59,x+w/2+32,y-53,x+w/2,y-48)
  for(let i=0;i<3;i++)rect(x+w/2-2,y+8+16*i,4,9,gold)
 }
 poly('#0c182a',660,250,847,203,954,182,1080,220,1280,164,1280,255)
 const shade=c.createLinearGradient(0,0,780,0);shade.addColorStop(0,'#071427fa');shade.addColorStop(1,'#07142700');rect(0,0,800,250,shade)
}
function crest(x,y,i){
 const color=[mint,gold,'#95bbff','#be9eff',red][i]
 c.save();c.translate(x,y);c.rotate(Math.PI/4);rect(-16,-16,32,32,color);rect(-14,-14,28,28,'#12243a');c.restore()
 label(x,y,['◆','✦','➶','✧','✚'][i],21,color,'center')
}
function draw(){
 buttons=[];rect(0,0,1280,720,'#091424');landscape()
 rect(0,252,1280,468,"#091424");rect(0,0,1280,58,'#081321ed')
 crest(49,29,1);label(83,29,'破 晓 战 队',22,white,'left',true)
 label(245,30,'教练生涯    /    第 '+s.week+' 周',17,muted)
 label(720,30,'综合实力   '+(s.roster.length===5?avg(s):'—'),18,mint)
 label(884,30,'资金   ¥ '+s.cash.toLocaleString(),19,gold)
 button(1095,10,74,38,'全屏',fullscreen)
 button(1179,10,76,38,'重开',()=>confirming=true)
 label(50,99,'０'+(s.tier+1)+'   /   ０５      '+leagues[s.tier]+'     ·     '+s.wins+' / 2 胜',18,gold)
 label(48,152,s.phase==='组队'?'组建你的网吧队':s.phase==='冠军'?'世界之巅':'破晓   VS   '+rival(),40,white,'left',true)
 label(50,208,s.phase==='组队'?'签下五名首发。每个位置二选一，剩余资金可用于升级基地。':s.phase==='冠军'?'从网吧到全球冠军，破晓捧起了奖杯。':'对手实力  '+enemy(s)+'      偏好  '+tactics[style(s)]+'      周薪  ¥ '+wage(s)+'      赞助  ¥ '+(560+s.base[1]*180),18)
 if(confirming){
  label(640,360,'确定清除当前生涯？',30,white,'center')
  button(405,440,220,58,'保留存档',()=>confirming=false)
  button(655,440,220,58,'重新组队',()=>{s=fresh();confirming=false;tab=0},true)
 }else if(s.phase==='组队')recruit()
 else if(s.phase==='总部')home()
 else if(s.phase==='冠军')history()
 else match()
 label(48,697,msg||'自动保存开启     /     F 全屏',16,msg?gold:muted)
 label(1230,697,'DAWN    //    0.1   试玩版',15,muted,'right')
 tex.refresh()
}
function recruit(){
 const i=s.roster.length
 label(50,284,'首发席位     '+(i+1)+' / 5      ·      '+roles[i],23,gold)
 for(let b=0;b<2;b++){
  const p=prospect(s,i,b),x=50+600*b
  rect(x,318,578,244,'#12263c');rect(x,318,578,3,b?gold:mint)
  crest(x+45,374,i);label(x+90,374,p.name,30,white,'left',true)
  label(x+540,374,b?'即战主力':'潜力新人',19,b?gold:mint,'right')
  label(x+30,428,'实力  '+p.skill+'    潜力  '+p.cap+'    周薪  ¥'+p.wage+'    擅长  '+tactics[p.style],19)
  button(x+30,477,518,55,'签约   ¥ '+p.fee,()=>{
   s.cash-=p.fee;s.roster.push(p);if(i===4)s.phase='总部'
  },true,s.cash-p.fee>=(4-i)*180)
 }
 label(50,618,'已签约     '+(s.roster.map(p=>p.name).join('     /     ')||'等待第一名队员加入'),20,muted)
}
function home(){
 ;['阵容训练','转会市场','基地建设','赛程战绩'].forEach((v,i)=>button(50+i*169,261,160,46,v,()=>tab=i,i===tab))
 label(1228,285,'本周训练次数    '+s.energy,19,mint,'right')
 if(tab<2)s.roster.forEach((p,i)=>{
  const y=322+i*55
  rect(50,y,1178,51,i%2?'#101f33':'#13263c');crest(86,y+25,i)
  label(125,y+26,roles[i],18,muted);label(211,y+26,p.name,20,white,'left',true)
  label(320,y+26,'实力  '+p.skill+' / '+p.cap,18,mint)
  if(!tab){
   rect(470,y+23,145,6,'#334961');rect(470,y+23,145*p.skill/100,6,mint)
   label(663,y+26,tactics[p.style],18);label(815,y+26,'周薪  ¥'+p.wage,17,muted)
   button(1000,y+5,210,41,'专项训练   +'+Math.min(p.cap-p.skill,3+s.base[0]),()=>msg=p.name+'  实力 +'+grow(p,3+s.base[0])+'    剩余训练 '+(--s.energy),false,s.energy>0&&p.skill<p.cap)
  }else{
   const q=prospect(s,i,1)
   label(480,y+26,'→   '+q.name+'    '+q.skill+' / '+q.cap+'    '+tactics[q.style]+'    周薪 ¥'+q.wage,18)
   button(978,y+5,232,41,'替换签约  ¥'+q.fee,()=>{s.cash-=q.fee;s.roster[i]=q;msg=p.name+' 离队，'+q.name+' 加入'},false,s.cash>=q.fee&&!s.roster.some(a=>a.name===q.name))
  }
 })
 if(tab===2)['训练室','直播间','教练组'].forEach((v,i)=>{
  const x=50+398*i,n=s.base[i],cost=(n+1)*700
  rect(x,330,380,246,'#12263c');label(x+28,380,v+'    Lv.'+n,26,gold)
  label(x+28,438,['每次专项训练额外 +1','每周赞助增加 ¥180','每周增加 1 次训练'][i],19)
  button(x+25,495,330,55,n===3?'已满级':'升级   ¥'+cost,()=>{s.cash-=cost;s.base[i]++;if(i===2)s.energy++},false,n<3&&s.cash>=cost)
 })
 if(tab===3)history()
 label(50,639,s.energy?'未使用的训练次数将在比赛后清零':'训练结束，准备迎战'+rival(),18,muted)
 button(885,610,343,58,'进入比赛    ›',()=>start(s),true)
}
function history(){
 label(50,342,leagues.join('    ›    '),21,gold)
 if(!s.log.length)label(50,405,'首战尚未开始。每级累计两胜即可晋级，晋级奖金 ¥1,200。')
 s.log.slice(0,5).forEach((a,i)=>label(50,391+43*i,'第 '+a.week+' 周      '+leagues[a.tier]+'      '+a.score.join(' : ')+'      净收入 ¥'+a.income+'      全队成长 +'+a.growth.reduce((x,y)=>x+y),20,a.score[0]===3?mint:red))
}
function match(){
 const phase=s.phase,r=s.rounds.length
 const hero=id=>heroes[Math.floor(id/3)][id%3]
 label(50,284,phase+(phase.startsWith('地图')?'':'    /    '+maps[s.map]),24,gold)
 if(phase.startsWith('地图')){
  const first=phase==='地图禁用'
  label(340,285,first?'双方各禁一张地图，你先禁。':'对手禁用了'+maps[s.aiBan]+'，从剩余两张中选出战场。',18,muted)
  s.pool.forEach((m,i)=>{
   const x=50+298*i
   rect(x,333,282,280,'#12263c')
   label(x+24,378,maps[m],26,white,'left',true)
   label(x+24,433,objectives[m],18,muted)
   label(x+24,480,'优势战术   '+tactics[m%3],19,mint)
   button(x+20,533,242,55,first?'禁用':'选定',()=>{if(first)veto(s,m);else{s.map=m;s.phase='英雄禁用'}},!first)
  })
 }else if(phase==='英雄禁用'){
  label(340,285,'双方各禁一名英雄。优先限制对手偏好的战术。',18,muted)
  tactics.forEach((v,j)=>label(385+j*325,341,v,19,j===style(s)?red:mint,'center'))
  heroes.forEach((row,i)=>{
   label(50,394+i*58,roles[i],19)
   row.forEach((v,j)=>button(235+j*325,369+i*58,300,49,v,()=>ban(s,i*3+j)))
  })
 }else if(phase==='英雄选择'){
  const i=s.picks.length,p=s.roster[i]
  label(390,284,'我方禁用 '+hero(s.ban)+'     /     对手禁用 '+hero(s.aiBanHero),18,red)
  label(50,356,roles[i]+'    '+p.name+'     ·     擅长 '+tactics[p.style],24)
  heroes[i].forEach((v,j)=>{
   const x=50+j*398,ok=![s.ban,s.aiBanHero].includes(i*3+j)
   label(x+185,424,tactics[j],19,p.style===j?mint:muted,'center')
   button(x,463,370,68,v+(ok?'':'   已禁用'),()=>pick(s,j),j===p.style,ok)
  })
  label(50,578,'我方    '+s.picks.map((v,i)=>heroes[i][v]).join('    '),18,mint)
  label(50,622,'敌方    '+s.foes.map((v,i)=>heroes[i][v]).join('    '),18,red)
 }else{
  const end=phase==='战报',focus=[1,s.map%3,0,2,s.map%3][r]
  label(1190,284,'破晓    '+s.score.join('   :   ')+'    '+rival(),24,white,'right')
  label(50,335,end?(s.score[0]===3?'胜利！':'惜败。')+'   奖金 ¥'+s.log[0].prize+'     本周净收入 ¥'+s.log[0].income+'     全队实力 +'+s.log[0].growth.reduce((a,b)=>a+b):
   ['开局抢线',objectives[s.map],'争夺首领','高地对峙','最终决战'][r]+'    ·    推荐 '+tactics[focus]+'      |      强开克消耗，消耗克推进，推进克强开',19,mint)
  s.rounds.forEach((a,i)=>{
   label(50,385+i*38,(a.gap>=0?'胜':'负')+'    '+tactics[a.t]+'   vs   '+tactics[a.ai]+'       实力 '+(a.gap-a.fit-a.counter-a.objective-a.luck)+'     阵容 '+a.fit+'     克制 '+a.counter+'     目标 '+a.objective+'     发挥 '+a.luck+'      合计 '+a.gap,18,a.gap>=0?mint:red)
  })
  if(end){
   label(50,583,s.roster.map((p,i)=>p.name+' +'+s.log[0].growth[i]).join('      '),18,gold)
   button(850,608,378,58,s.wins===2?s.tier===4?'捧起冠军奖杯':'晋级  '+leagues[s.tier+1]:'进入下一周',()=>{next(s);tab=0},true)
  }else tactics.forEach((v,i)=>button(50+i*398,600,376,62,v+'   ·   '+s.picks.filter(h=>h===i).length+' 名适配',()=>round(s,i),i===focus))
 }
}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}
function hit(p){return buttons.find(b=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h)}
window.render_game_to_text=()=>JSON.stringify({...s,tab,msg,origin:'top left, x right y down',buttons:buttons.map(({title,x,y,w,h})=>[title,x+w/2,y+h/2])})
window.advanceTime=()=>{if(tex)draw()}
new Phaser.Game({type:Phaser.CANVAS,width:1280,height:720,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{create(){
 scene=this;tex=this.textures.createCanvas('board',1280,720);c=tex.context
 this.add.image(0,0,'board').setOrigin(0)
 this.input.keyboard.on('keydown-F',fullscreen)
 this.input.on('pointermove',p=>{
  const b=hit(p),k=b?b.x+','+b.y:''
  if(hover!==k){hover=k;this.input.setDefaultCursor(b?'pointer':'default');draw()}
 })
 this.input.on('pointerdown',p=>{
  const b=hit(p);if(!b||!p.leftButtonDown())return
  msg='';b.fn();localStorage.setItem(key,JSON.stringify(s));draw()
 })
 draw()
}}})


