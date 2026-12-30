import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('output/play',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:true})
const errors=[],seen=new Set()
page.on('pageerror',e=>errors.push(e.message))
/** 真实时间离线播放，不跳片、不改速，轮询字幕与媒体进度。 */
async function watchFilm(){
 await page.goto(pathToFileURL('dist/冕锐科技产品展示.html').href)
 await page.locator('.newSound').tap()
 const start=Date.now()
 let last='',movie=0,audio=0,loops=0,gl=false
 while(Date.now()-start<230000){
  const state=await page.evaluate(()=>({
   id:document.querySelector('.stage')?.dataset.shot??'intro',
   video:document.querySelector('video')?.currentTime||0,
   music:document.querySelector('audio').currentTime,
   full:!!document.querySelector('.world canvas'),
   ok:document.querySelector('.play')?.getAttribute('aria-label')==='重新播放',
   text:document.querySelector('.subtitle')?.textContent||''
  }))
  if(state.music<audio-1)loops++
  audio=state.music;movie=Math.max(movie,state.video);gl||=state.full
  if(last!==state.id){last=state.id;seen.add(last);console.log(Math.round((Date.now()-start)/1000),last)}
  if(state.ok)break
  await page.waitForTimeout(600)
 }
 assert.equal(await page.locator('.play').getAttribute('aria-label'),'重新播放')
 assert.equal(seen.size,23);assert(gl);assert(movie>7);assert(loops>=2);assert.deepEqual(errors,[])
 console.log('完成',Date.now()-start,'ms，实拍播放至',movie,'秒，配乐循环',loops,'次')
}
try{await watchFilm()}finally{await browser.close()}
