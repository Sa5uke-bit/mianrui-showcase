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
  await press('.mode')
  await p.getByLabel('切换到自动演播').waitFor()
  await press('.mode')
  await seek(189.6)
  await p.getByLabel('切换到自动演播').waitFor()
  await music()
  await p.waitForTimeout(550)
  await p.screenshot({path:'output/modes/'+width+'-end.jpg'})
  await press('.explore')
  await press('.menu>button:nth-last-child(20)')
  await p.locator('.s-tag .product').waitFor()
  await seek(23.65)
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
  await seek(41.4)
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
  await seek(157)
  await press('.demo button:last-child')
  await p.getByText('整包状态无法判断').waitFor()
  await press('[data-audio]')
  await seek(189.7)
  await p.getByLabel('重播当前镜头').waitFor()
  await press('.replay')
  await p.locator('.festival').waitFor()
  await press('.festival')
  await press('.skip')
  await press('.mode')
  assert(await p.locator('audio').evaluate(a=>a.paused))
  await press('[data-audio]')
  await music()
  assert.deepEqual(errors,[])
  console.log(width,permitted?'离线允许自动播':'网页拦截后首次交互','模式、选片、视频、三维、挂钩、静音、重播通过')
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
