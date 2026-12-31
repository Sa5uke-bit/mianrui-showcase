import {chromium} from 'playwright'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
mkdirSync('output/modes',{recursive:true})
const server=await preview({preview:{port:0,host:'127.0.0.1',open:false},logLevel:'error'})
const base='http://127.0.0.1:'+server.httpServer.address().port+'/'

/** 分别用桌面鼠标和移动触屏验证音频策略、片尾入口和自由浏览。 */
async function check(browser,mobile,permitted){
 const width=mobile?390:1366,height=mobile?844:768
 const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,offline:permitted})
 p.setDefaultTimeout(8500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 /** 使用真实的点击或轻触触发浏览器媒体授权。 */
 const press=async selector=>mobile?p.locator(selector).tap():p.locator(selector).click()
 /** 在进度条上定位，用于快速验收各个时间边界。 */
 const seek=async time=>p.locator('input').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))},time)
 /** 读取当前主片秒数，区分播放、拖动停留与手动暂停。 */
 const time=()=>p.getByRole('slider').evaluate(el=>el.valueAsNumber)
 /** 从实际圆点按下，水平拖到指定比例并停住，再松手检查播放状态。 */
 async function drag(fraction,playing){
  const bar=await p.locator('.track').boundingBox()
  const x=bar.x+bar.width*(await time())/190,y=bar.y+bar.height/2
  const to=bar.x+bar.width*fraction
  const device=mobile?await p.context().newCDPSession(p):null
  if(device){
   await device.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   for(const px of [(x+to)/2,to])await device.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:px,y}]})
  }else{
   await p.mouse.move(x,y)
   await p.mouse.down()
   await p.mouse.move(to,y,{steps:6})
  }
  await p.waitForTimeout(120)
  const hold=await time()
  assert(Math.abs(hold-190*fraction)<1.6,'圆点落点应与时间一致 '+hold)
  await p.waitForTimeout(350)
  assert.equal(await time(),hold,'拖住时不自动前进')
  if(device)await device.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  else await p.mouse.up()
  await p.waitForTimeout(520)
  const after=await time()
  if(playing)assert(after>hold+.15,'松开后继续连播')
  else assert.equal(after,hold,'暂停拖动后仍停留')
 }
 /** 读取实际媒体状态，同时确认音轨时间在推进。 */
 const music=async()=>p.waitForFunction(()=>{
  const audio=document.querySelector('audio')
  return !audio.paused&&!audio.muted&&audio.volume>0&&audio.currentTime>.25
 })
 try{
  // 用节点记录核实已获许可的页面连一帧封面也未插入。
  await p.addInitScript(()=>{
   window.coverSeen=false
   new MutationObserver(records=>{
    for(const record of records)for(const node of record.addedNodes){
     if(node.matches?.('.film-cover')||node.querySelector?.('.film-cover'))window.coverSeen=true
    }
   }).observe(document,{subtree:true,childList:true})
  })
  await p.goto(permitted?pathToFileURL('dist/冕锐科技产品展示.html').href:base)
  if(!permitted){
   await p.getByRole('button',{name:'开启 2027 新征程'}).waitFor()
   await p.keyboard.press('ArrowRight')
   await p.mouse.wheel(0,200)
   await p.waitForTimeout(1100)
   assert.equal(await p.locator('.stage,.festival').count(),0)
   assert(await p.locator('audio').evaluate(a=>a.paused&&a.currentTime===0))
   await p.screenshot({path:'output/modes/'+width+'-cover.jpg',quality:92})
   await press(mobile?'.film-cover':'.premiere')
  }
  await p.locator('.festival').waitFor()
  assert.equal(await p.evaluate(()=>window.coverSeen),!permitted)
  assert.equal(await p.locator('.film-cover').count(),0)
  await music()
  assert(await p.locator('audio').evaluate(a=>a.currentTime<1.5))
  await press('.skip')
  assert.equal(await p.locator('footer').getByText(/自动演播|自由浏览/).count(),0)
  assert.equal(await p.locator('.track .chapter').count(),6)
  await drag(.47,true)
  await press('[aria-label="下一镜"]')
  const before=await time()
  await p.waitForTimeout(450)
  assert(await time()>before+.1)
  await press('.play')
  await drag(.635,false)
  await press('[aria-label="下一镜"]')
  const paused=await time()
  await p.waitForTimeout(600)
  assert.equal(await time(),paused)
  await p.screenshot({path:'output/modes/'+width+'-progress.jpg',quality:92})
  // 任务入口、岗位协查、当班草稿与次日回查共用主片时标。
  await seek(16.5)
  await p.getByText('目前只查到精炼进站，还不能确认上台。').waitFor()
  await press('.s-ask .source button')
  assert((await p.locator('.viewing img').getAttribute('src')).match(/shift.png|data:image\/png/))
  await press('.viewing button')
  await press('.task-links button:nth-child(4)')
  await p.locator('.s-handoff').waitFor()
  await press('.history button:last-child')
  await p.getByText('17:31:42').waitFor()
  await press('.source button')
  assert((await p.locator('.viewing img').getAttribute('src')).match(/review.png|data:image\/png/))
  await press('.viewing button')
  await press('.history button:first-child')
  assert.equal(await p.getByText('17:31:42').count(),0)
  await press('.task-links button:nth-child(2)')
  await p.locator('.s-watch').waitFor()
  await seek(104.5)
  await press('.play')
  await p.locator('.s-rail').waitFor()
  // 从贵溪照片连续播放到分布图。点开地点查看业务期间，主片必须停在原处。
  await seek(146.5)
  await p.locator('.s-copper').waitFor()
  assert.equal(await p.locator('.atlas-preview').count(),0)
  await p.waitForFunction(()=>document.querySelector('input').valueAsNumber>=148.4)
  await press('.atlas-preview .expand-map')
  await press('.map-menu .region')
  await press('.map-menu [data-place="南京"] .label')
  await p.getByText('精轧线设备无线监测、炼钢物流').waitFor()
  const held=await time()
  await p.waitForTimeout(350)
  assert.equal(await time(),held)
  await press('[aria-label="关闭目录"]')
  await p.locator('.s-hook').waitFor()
  assert.equal(await p.locator('.atlas-preview').count(),0)
  await music()
  await seek(189.6)
  await p.getByLabel('重播当前镜头').waitFor()
  await music()
  await p.waitForTimeout(550)
  await p.screenshot({path:'output/modes/'+width+'-end.jpg'})
  // 片尾每个问题都应回到对应镜头，手动定位末帧后保持选看模式。
  for(const [i,id] of ['ask','watch','stop','handoff','temperature'].entries()){
   await press('.s-end .task-links button:nth-child('+(i+1)+')')
   await p.locator('.s-'+id).waitFor()
   await seek(189.8)
   await p.getByLabel('重播当前镜头').waitFor()
  }
  await press('.explore')
  await press('.menu>button:has-text("认出每一只钢包")')
  await p.locator('.s-tag .product').waitFor()
  await seek(104.65)
  await p.getByLabel('重播当前镜头').waitFor()
  await p.waitForTimeout(600)
  assert(await p.locator('.s-tag .product').isVisible())
  await press('.installed')
  await music()
  await press('.viewing button')
  await press('[aria-label="下一镜"]')
  await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.3)
  await press('video')
  await p.waitForFunction(()=>document.querySelector('video').paused)
  await music()
  await press('video')
  await p.waitForFunction(()=>!document.querySelector('video').paused)
  await seek(76.4)
  await p.getByText('拖动旋转 · 三维示意').waitFor()
  const box=await p.locator('.world canvas').boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  if(mobile){
   const client=await p.context().newCDPSession(p)
   for(const [type,offset] of [['touchStart',0],['touchMove',60],['touchEnd',0]]){
    await client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+offset,y}]})
   }
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+70,y,{steps:6});await p.mouse.up()
  }
  await p.locator('.play[aria-label="播放"]').waitFor()
  await music()
  // 用真实拖动离开三维场景。脚本瞬移后立刻点按时，浏览器可能只发出 touchend 而没有 click。
  await drag(157/190,false)
  await p.getByRole('button',{name:'落包摘钩',pressed:true}).waitFor()
  await press('.demo button:last-child')
  await p.getByText('整包状态无法判断').waitFor()
  await press('[data-audio]')
  await seek(189.7)
  await p.locator('.play[aria-label="播放"]').waitFor()
  await press('.play')
  await p.getByLabel('重播当前镜头').waitFor()
  await press('.replay')
  await p.locator('.festival').waitFor()
  await press('.festival')
  await press('.skip')
  assert(await p.locator('audio').evaluate(a=>a.paused))
  await press('[data-audio]')
  await music()
  assert.deepEqual(errors,[])
  console.log(width,permitted?'离线允许自动播':'网页拦截后首次交互','拖动、暂停翻页、选片、视频、三维、挂钩、静音、重播通过')
 }finally{await p.close()}
}
try{
 for(const permitted of [false,true]){
  const policy=permitted?'no-user-gesture-required':'document-user-activation-required'
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy='+policy]})
  try{await Promise.all([check(browser,false,permitted),check(browser,true,permitted)])}
  finally{await browser.close()}
 }
}finally{server.httpServer.close()}
