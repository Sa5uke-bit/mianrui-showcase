import {chromium} from 'playwright'
import {preview} from 'vite'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const server=await preview({preview:{port:0,host:'127.0.0.1',open:false},logLevel:'error'})
const base='http://127.0.0.1:'+server.httpServer.address().port+'/'
const errors=[]
mkdirSync('output/checks',{recursive:true})
/** 验证演播与目录里的地名都在可视区，且地名和点位本身均可命中正确的按钮。 */
async function checkAtlas(map){
 const pins=map.locator('.location')
 assert.equal(await pins.count(),17)
 assert.deepEqual(await pins.evaluateAll(buttons=>buttons.flatMap(button=>{
  const r=button.getBoundingClientRect()
  const bad=[button,button.querySelector('i')].some(node=>{
   const box=node.getBoundingClientRect()
   return !button.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
  })
  const overlap=buttons.some(other=>{
   const q=other.getBoundingClientRect()
   return other!==button&&q.left<r.right-.5&&q.right>r.left+.5&&q.top<r.bottom-.5&&q.bottom>r.top+.5
  })
  return bad||overlap||getComputedStyle(button).opacity!=='1'?[button.innerText]:[]
 })),[])
}
/** 逐个视口核对字幕、资料与操控边界，离线页禁止网络。 */
async function check(width,height,offline=false){
 const p=await browser.newPage({viewport:{width,height},offline,hasTouch:width<600,isMobile:width<600})
 p.setDefaultTimeout(5500)
 p.on('pageerror',err=>errors.push(err.message))
 p.on('response',res=>{if(res.status()>=400)errors.push(res.url().slice(0,100))})
 p.on('request',req=>{if(offline&&req.url().startsWith('http'))errors.push('离线请求'+req.url())})
 if(!offline)await p.route('**/config.js',r=>r.fulfill({contentType:'text/javascript',body:'window.MR_NEW_YEAR=false'}))
 await p.goto(offline?pathToFileURL('dist/冕锐科技产品展示.html').href:base,{waitUntil:'domcontentloaded'})
 // 不改 Chrome 的默认播放策略，网页非节日版也要能从封面进入。
 await p.locator('.film-cover,.festival,.stage').first().waitFor()
 const cover=p.locator('.film-cover')
 if(await cover.isVisible()){
  assert.equal(await cover.getAttribute('aria-label'),offline?'开启 2027 新征程':'播放冕锐科技宣传片')
  await cover.locator('img').evaluate(el=>el.decode())
  await p.waitForTimeout(950)
  await p.screenshot({path:'output/checks/cover-'+width+'.jpg',quality:90})
  assert(await cover.evaluate(el=>{
   const box=el.querySelector('.premiere').getBoundingClientRect()
   const line=el.querySelector('.headline').getBoundingClientRect()
   return box.right<=innerWidth&&box.bottom<innerHeight&&line.top>0&&line.right<=innerWidth
  }))
  if(width<600)await cover.tap()
  else await cover.click()
 }
 if(offline){
  await p.locator('.nova').waitFor()
  await p.waitForFunction(()=>document.querySelector('audio').currentTime>.5)
  await p.waitForTimeout(1350)
  assert.equal(await p.locator('.nova').evaluate(el=>getComputedStyle(el).opacity),'1')
  await p.screenshot({path:'output/checks/new.jpg'})
  await p.locator('.skip').click()
 }
 await p.locator('.play').click()
 const next=p.getByRole('button',{name:'下一镜'})
 for(let i=0;i<22;i++){
  if(i)await next.click()
  const id=await p.locator('.stage').getAttribute('data-shot')
  if(!['hero','profile'].includes(id)){
   const logo=p.locator('header .subbrand')
   await logo.waitFor({state:'visible'})
   assert.equal(await logo.getAttribute('alt'),['tag','rail','radar','bao'].includes(id)?'劭行 OFWelt':'钢灵 STEELING')
   const brand=await logo.boundingBox(),tools=await p.locator('.tools').boundingBox()
   assert(brand.x+brand.width<tools.x)
  }
  if(id==='factory'&&(offline||width===390)){
   await p.locator('.world canvas').waitFor({timeout:10000})
   await p.getByText('拖动旋转 · 三维示意').waitFor()
  }
  if(id==='rail'&&offline){
   await p.locator('.play').click()
   await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.3)
   await p.locator('.play').click()
  }
  if(id==='hook'&&offline){
   await p.getByText('单侧遮挡',{exact:true}).click()
   await p.getByText('整包状态无法判断').waitFor()
  }
  if(id==='iron'&&offline){
   await p.locator('.frame').click();await p.locator('.viewing img').click()
   await p.locator('.viewing img.enlarge').waitFor()
   await p.getByLabel('关闭大图').click()
  }
  await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
  const issues=await p.evaluate(()=>{
   const at=sel=>document.querySelector(sel)?.getBoundingClientRect()
   const c=at('.copy'),a=at('.art'),f=at('footer'),h=at('header'),problems=[]
   if(c.top<h.bottom-1||c.bottom>f.top+1)problems.push('文案出界')
   if(!document.querySelector('.backdrop')&&innerWidth<=innerHeight&&c.bottom>a.top+3)problems.push('图文区域相交 '+Math.round(c.bottom-a.top))
   for(const el of document.querySelectorAll('.frame,.legend,.subtitle,.metric p,.tracks,.demo button,.installed,.places,.overline,.dictionary')){
    if(!el.getClientRects().length)continue
    const r=el.getBoundingClientRect()
    if(r.left<0||r.right>innerWidth+1||r.top<h.bottom-2||r.bottom>f.top+3)problems.push(el.className+' 超出舞台')
   }
   if(document.documentElement.scrollWidth>innerWidth)problems.push('水平溢出')
   return problems
  })
  if(issues.length)errors.push([width,height,id,issues])
  if(offline||width===390)await p.screenshot({path:'output/checks/'+width+'-'+String(i).padStart(2,'0')+'-'+id+'.jpg',quality:68})
 }
 await p.getByLabel('目录',{exact:true}).click()
 await p.getByText('钢灵词典',{exact:true}).click()
 assert.equal(await p.locator('.term').count(),12)
 await p.locator('.term').nth(7).click()
 await p.locator('.s-metric').waitFor()
 await p.getByLabel('目录',{exact:true}).click()
 await p.locator('.menuTitle').getByText('项目分布').click()
 const map=p.locator('.atlas')
 await checkAtlas(map)
 for(const place of ['营口','秦皇岛','邯郸','青岛','日照','南京','常州','芜湖','信阳','罗源','泉州','防城港']){
  const label=map.getByText(place,{exact:true})
  if(width<600)await label.tap()
  else await label.click()
  assert((await map.locator('.project-info strong').innerText()).startsWith(place+' · '))
  if(place==='青岛'){
   assert.equal(await map.locator('p').innerText(),'炼钢物流、铁包识别管控、钢包识别')
   await p.screenshot({path:'output/checks/map-'+width+'.jpg',quality:90})
  }
 }
 for(const [place,id] of [['宝山','bao'],['湛江','zhan'],['韩城','long'],['江阴','cheng'],['贵溪','copper']]){
  await map.getByText(place,{exact:true}).click()
  await p.locator('.s-'+id).waitFor()
  await p.getByLabel('项目分布',{exact:true}).click()
 }
 await p.getByLabel('关闭目录').click()
 await p.locator('input[type=range]').evaluate(el=>{el.value=149;el.dispatchEvent(new Event('input',{bubbles:true}))})
 const finale=p.locator('.atlas-preview')
 await checkAtlas(finale)
 const box=await finale.boundingBox(),copy=await p.locator('.copy').boundingBox()
 assert(width<=height?copy.y+copy.height<=box.y:copy.x+copy.width<=box.x,'分布图与案例文案相交 '+width)
 await p.screenshot({path:'output/checks/finale-'+width+'.jpg',quality:92})
 await finale.locator('.key b').click()
 await p.locator('.menuTitle').getByText('镜头目录').click()
 await p.locator('.menu>button').last().click()
 await p.locator('.replay').click()
 await p.locator(offline?'.festival':'.s-hero').waitFor()
 console.log(width,height,offline?'离线':'网页','22 镜已遍历')
 await p.close()
}
try{
 for(const v of [[1366,768,true],[390,844],[360,740],[320,568],[844,390],[768,1024],[1920,1080]])await check(...v)
 assert.deepEqual(errors,[])
}finally{await browser.close();server.httpServer.close()}
