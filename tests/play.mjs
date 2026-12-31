import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('output/play',{recursive:true})
// 封面用真实默认策略，另一路显式模拟已获有声播放许可的环境。
const cover=process.argv.includes('--cover')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader',...(cover?[]:['--autoplay-policy=no-user-gesture-required'])]})

/** 真实时间离线播放，不跳片、不改速，轮询字幕与媒体进度。 */
async function watchFilm(width,height){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,isMobile:width<600,offline:true})
 const errors=[],seen=new Set()
 page.on('pageerror',e=>errors.push(e.message))
 // 离场时视频节点立即卸载。记录浏览器已提交显示的帧，避免轮询漏掉最后约 600 毫秒。
 await page.addInitScript(()=>{
  window.lastRailFrame=0
  document.addEventListener('loadeddata',event=>{
   const video=event.target
   if(!(video instanceof HTMLVideoElement))return
   /** 以秒记录仍在舞台上的视频帧，离场后停止采集。 */
   function sampleFrame(_now,meta){
    if(!video.isConnected)return
    window.lastRailFrame=Math.max(window.lastRailFrame,meta.mediaTime)
    video.requestVideoFrameCallback(sampleFrame)
   }
   video.requestVideoFrameCallback(sampleFrame)
  },true)
 })
 await page.goto(pathToFileURL('dist/冕锐科技产品展示.html').href)
 if(cover){
  const enter=page.getByRole('button',{name:'开启 2027 新征程'})
  await enter.waitFor()
  await page.waitForTimeout(15000)
  assert.equal(await page.locator('.stage,.festival').count(),0)
  assert.equal(await page.locator('audio').evaluate(a=>a.currentTime),0)
  if(width<600)await enter.tap()
  else await enter.click()
 }
 await page.locator('.nova').waitFor()
 assert.equal(await page.locator('.film-cover').count(),0)
 assert(await page.locator('audio').evaluate(a=>!a.paused&&!a.muted&&a.currentTime<1))
 const start=Date.now()
 let last='',movie=0,audio=0,loops=0,gl=false
 while(Date.now()-start<230000){
  const state=await page.evaluate(()=>({
   id:document.querySelector('.stage')?.dataset.shot??'intro',
   video:window.lastRailFrame,
   music:document.querySelector('audio').currentTime,
   full:!!document.querySelector('.world canvas'),
   ok:!!document.querySelector('.s-end .explore')&&!!document.querySelector('.s-end .replay')&&document.querySelector('.play')?.getAttribute('aria-label')==='重播当前镜头',
   text:document.querySelector('.subtitle')?.textContent||''
  }))
  if(state.music<audio-1)loops++
  audio=state.music;movie=Math.max(movie,state.video);gl||=state.full
  if(last!==state.id){last=state.id;seen.add(last);console.log(width,Math.round((Date.now()-start)/1000),last)}
  if(state.ok)break
  await page.waitForTimeout(600)
 }
 assert.equal(await page.locator('.play').getAttribute('aria-label'),'重播当前镜头')
 assert.equal(await page.locator('audio').evaluate(a=>a.paused),false)
 assert.equal(seen.size,24);assert(gl);assert(movie>7,`${width} 实拍播放至 ${movie} 秒，需超过 7 秒`);assert(loops>=2);assert.deepEqual(errors,[])
 console.log(width,'完成',Date.now()-start,'ms，实拍播放至',movie,'秒，配乐循环',loops,'次')
}
try{await Promise.all([watchFilm(390,844),watchFilm(1366,768)])}finally{await browser.close()}
