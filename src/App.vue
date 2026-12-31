<script setup lang="ts">
import {computed,ref,onMounted,onBeforeUnmount,watch,nextTick,defineAsyncComponent} from 'vue'
import gsap from 'gsap'
import FilmCover from './FilmCover.vue'
import NewYear from './NewYear.vue'
import Hook from './Hook.vue'
import ProjectAtlas from './ProjectAtlas.vue'
import {featured,type ProjectSite} from './projects'
import AgentDesk from './AgentDesk.vue'
import {lexicon,chapters,shots,starts,duration,picture,media,tasks} from './story'

const Workshop=defineAsyncComponent(()=>import('./Workshop.vue'))
const glossary=ref(false),mapOpen=ref(false)
const selection=ref<ProjectSite>()
const enabled=(window as Window & {MR_NEW_YEAR?:boolean}).MR_NEW_YEAR!==false
const intro=ref(enabled),index=ref(0),elapsed=ref(0),playing=ref(true),menu=ref(false),zoom=ref('')
// 只有片尾选看才在每个镜头结束时停留，演播中跳转始终沿用播放或暂停状态。
const browsing=ref(false),finished=ref(false),scrubbing=ref(false)
// 首次播放获准前不挂载片头或主片，避免等待点击时耗掉祝福时长。
const entry=ref<'checking'|'cover'|'started'>('checking')
const retry=ref(false)
const musicWanted=ref(true),blocked=ref(false)
const sound=computed(()=>musicWanted.value&&!blocked.value)
watch(menu,visible=>{if(!visible){mapOpen.value=false;glossary.value=false}})
const shot=computed(()=>shots[index.value]),progress=computed(()=>elapsed.value/shot.value.seconds)
const control=ref<HTMLAudioElement>(),movie=ref<HTMLVideoElement>(),stage=ref<HTMLElement>(),hook=ref<InstanceType<typeof Hook>>()
const clock=computed(()=>starts[index.value]+elapsed.value)
const highlights: Record<string,string[]> = {
 iron:['追踪铁水罐位置','对照用铁计划','查看当班简报'],
 logistics:['定位作业跨区','追踪钢包去向','打开「问钢灵」'],
 data:['选择读点','查看信号趋势','对话分析异常'],
 temperature:['核对铁水包条件','查找温降公式','原式缺失，保留疑问'],
 stop:['9 号天车停用 30 分钟','等原车恢复，预计 17:40:06 完成','超出时间窗口 9 分 06 秒'],
 watch:['提前 93 秒发出提醒','第三次核查，确认已出完','第五次核查，核对吊离与包号'],
 future:['追踪每一钩吊运','关联等待时间和温降','探索单炉成本核算']
}
// 借用贵溪的最后三秒，仅覆盖照片区域，原有案例数据、配乐和章节时间不动。
const atlasTime=computed(()=>shot.value.id==='copper'?elapsed.value-shot.value.seconds+3:-1)
const atlasOpacity=computed(()=>atlasTime.value<0?0:reduced?1:Math.min(1,atlasTime.value/.32))
/** 从目录或演播画面查看项目，保留进入前的暂停状态与播放进度。 */
function openAtlas(site?:ProjectSite){
 selection.value=site??featured.find(item=>item.shot===shot.value.id)
 menu.value=true
 glossary.value=false
 mapOpen.value=true
}
/** 主案例跳转原片，演播中选到补充地点时进入全国图详情。 */
function selectProject(site:ProjectSite){
 if(site.shot)jump(shots.findIndex(s=>s.id===site.shot))
 else openAtlas(site)
}
const apps=['iron','logistics','data','temperature','stop','watch','future']
/** 纯硬件及包号识别使用劭行，含软件的系统、案例和展望使用钢灵。 */
const hardware=computed(()=>shot.value.chapter===3||shot.value.id==='bao')
const isApp=computed(()=>apps.includes(shot.value.id))
const isScreen=computed(()=>isApp.value||['long','cheng'].includes(shot.value.id))
const altImage=computed(()=>!!shot.value.detail&&progress.value>.57&&['iron','logistics'].includes(shot.value.id))
const hidden=ref(document.hidden)
const running=computed(()=>entry.value==='started'&&!intro.value&&playing.value&&!menu.value&&!zoom.value&&!hidden.value)
// 拖动时仅冻结画面与实拍，配乐仍沿用原有播放规则。
const advancing=computed(()=>running.value&&!scrubbing.value)
const musicActive=computed(()=>musicWanted.value&&!hidden.value&&(entry.value!=='started'||intro.value||browsing.value||running.value))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const allowFull=!!document.documentElement.requestFullscreen&&document.fullscreenEnabled
const full=ref(false),big=ref(false)
watch(zoom,()=>{big.value=false})
const activeStep=computed(()=>Math.min(2,Math.floor(progress.value*3)))
const tracks=[['钢包就绪','转炉起吊','精炼进站'],['就绪已核实','吊离有记录','上台待核实']]
const metrics=[['计划起吊','14:30:00'],['实际起吊','14:32:00'],['系统获知','14:32:08']]
let animFloor=0,frame=0,last=0,lastWheel=0,swipe:number[]|null=null,tween:gsap.core.Timeline|undefined
/** 格式化主片时码，不计入可选节日片头。 */
function stamp(s:number){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')}
/** 末帧停留后选片会自动播该镜，手动暂停时翻页仍保持暂停。 */
function jump(i:number,offset=0){
 glossary.value=false
 menu.value=false;zoom.value=''
 if(finished.value)playing.value=true
 finished.value=false
 index.value=Math.max(0,Math.min(shots.length-1,i))
 elapsed.value=offset;last=performance.now()
 hook.value?.resume()
 if(movie.value&&shot.value.id==='rail')movie.value.currentTime=offset
}
/** 主片放完自动转入自由浏览，单镜放完则保留末帧。 */
function finishShot(){
 if(!browsing.value&&index.value<shots.length-1){jump(index.value+1);return}
 elapsed.value=shot.value.seconds
 browsing.value=true
 finished.value=true
 playing.value=false
}
/** 片尾进入选片目录，选中镜头播完后停留。 */
function explore(){
 browsing.value=true
 menu.value=true
}
/** 打开片头或直接回到封面。 */
function replay(){if(control.value)control.value.currentTime=0;browsing.value=false;jump(0);playing.value=true;intro.value=enabled}
/** 片头结束后开启主片，触发首镜字幕。 */
function begin(){intro.value=false;last=performance.now();void animateShot()}
/** 拖动中冻结计时，滑出进度条再松手也能恢复原有播放状态。 */
function startScrub(event:PointerEvent){
 if(!event.isPrimary||event.button!==0)return
 const slider=event.currentTarget as HTMLInputElement
 slider.setPointerCapture(event.pointerId)
 scrubbing.value=true
}
/** 由原生滑块定位到镜头与镜内秒数。 */
function seek(e:Event){
 const value=Number((e.target as HTMLInputElement).value)
 const target=Math.max(0,starts.filter(t=>t<=value).length-1)
 jump(target,value-starts[target])
}
/** 章节导航直接跳转到对应的第一个镜头。 */
function chapter(c:number){jump(shots.findIndex(s=>s.chapter===c))}
/** 暂停或从当前镜头继续，包括手动查看过的挂钩状态。 */
function toggle(){
 if(finished.value){jump(index.value);return}
 playing.value=!playing.value
 if(playing.value)hook.value?.resume()
}
/** 浏览器拦截与用户主动静音分别记录，过期的播放请求不覆盖新状态。 */
let playRequest=0
let waitTimer=0
/** 只放行一次。关闭节日片头时，从主片第一帧开始。 */
function startFilm(){
 if(entry.value==='started')return
 entry.value='started'
 last=performance.now()
 if(!intro.value)void animateShot()
}
/** 音频不可用时保留重试入口，观众也可明确选择静音观看。 */
function startSilent(){
 musicWanted.value=false
 startFilm()
}
/** 首次进站先等播放结果，点击封面时在手势事件内直接调用 play。 */
function syncMusic(fromCover=false){
 const audio=control.value
 if(!audio)return
 if(entry.value==='cover'&&musicActive.value&&!fromCover)return
 clearTimeout(waitTimer)
 const request=++playRequest
 if(!musicActive.value){audio.pause();return}
 if(fromCover&&audio.error)audio.load()
 audio.volume=.58
 // 网络过慢时提供可操作的入口，点过后仍无响应也允许继续观看。
 if(entry.value!=='started')waitTimer=window.setTimeout(()=>{
  if(request!==playRequest)return
  if(!audio.paused&&audio.currentTime>0){startFilm();return}
  playRequest++
  audio.pause()
  blocked.value=true
  retry.value=true
  entry.value='cover'
 },6000)
 void audio.play().then(()=>{
  if(request!==playRequest)return
  clearTimeout(waitTimer)
  blocked.value=false
  startFilm()
 }).catch(error=>{
  if(request!==playRequest)return
  clearTimeout(waitTimer)
  blocked.value=audio.paused
  if(entry.value!=='started'){
   retry.value=fromCover||error.name!=='NotAllowedError'
   entry.value='cover'
  }
 })
}
/** 首次有效交互时再同步尝试，音量键由自身处理，避免一次点击反向切换。 */
function unlockMusic(event:Event){
 if(entry.value!=='started')return
 if((event.target as Element)?.closest?.('[data-audio]'))return
 if(musicActive.value&&control.value?.paused)syncMusic()
}
/** 受限时点音量键直接重试；主动关闭后翻页、重播均不自动开启。 */
function toggleSound(){
 musicWanted.value=!sound.value
 blocked.value=false
 syncMusic()
}
/** 只对当前镜头编排入场及轻微推进，离场即清理。 */
async function animateShot(){
 await nextTick()
 tween?.kill()
 if(!stage.value||intro.value)return
 if(movie.value)syncVideo()
 if(reduced)return
 const q=gsap.utils.selector(stage.value)
 tween=gsap.timeline({paused:true})
 const art=q('.art'),text=q('.copy > *'),pan=q('.pan')
 if(art.length)tween.from(art,{opacity:0,x:24,duration:.74,ease:'power2.out'},0)
 if(text.length)tween.from(text,{opacity:0,y:22,stagger:.085,duration:.65,ease:'power3.out'},.04)
 if(pan.length)tween.fromTo(pan,{scale:1.015},{scale:1.095,duration:shot.value.seconds,ease:'none'},0)
 animFloor=running.value?0:1.4;tween.time(Math.max(elapsed.value,animFloor))
 }
/** 铁路实拍保持静音，复位到镜头时间；未允许自动播放时可点开。 */
function syncVideo(){
 const video=movie.value
 if(!video)return
 video.muted=true
 if(Math.abs(video.currentTime-elapsed.value)>.35)video.currentTime=elapsed.value
 if(advancing.value)void video.play().catch(()=>{if(movie.value===video&&advancing.value&&video.paused)playing.value=false})
 else video.pause()
}
/** 主时间轴统一驱动字幕、场景和进度，后台标签页不跳片。 */
function tick(t:number){
 const dt=Math.max(0,Math.min(.15,(t-last)/1000));last=t
 if(advancing.value){
  elapsed.value+=dt
  if(elapsed.value>=shot.value.seconds)finishShot()
  tween?.time(Math.max(elapsed.value,animFloor))
 }
 frame=requestAnimationFrame(tick)
}
/** 全屏失败时保留网页演播。 */
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.value=false}}
/** 与浏览器真实全屏状态同步。 */
function readFull(){full.value=!!document.fullscreenElement}
/** 切到后台暂停影片计时。 */
function visibility(){hidden.value=document.hidden;scrubbing.value=false;last=performance.now()}
/** 提供演播常用快捷键，弹窗优先退出。 */
function keys(e:KeyboardEvent){
 if(entry.value!=='started'){
  if((e.target as Element)?.closest?.('.silent-entry'))return
  if(entry.value==='cover'&&!e.repeat&&(e.key==='Enter'||e.code==='Space')){
   e.preventDefault()
   syncMusic(true)
  }
  return
 }
 if(e.key==='Escape'){glossary.value=false;menu.value=false;zoom.value='';if(intro.value)begin();return}
 if(intro.value||menu.value||zoom.value)return
 if(e.target instanceof HTMLInputElement&&e.key.startsWith('Arrow'))return
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(['ArrowRight','PageDown','ArrowDown'].includes(e.key))jump(Math.min(shots.length-1,index.value+1))
 if(['ArrowLeft','PageUp','ArrowUp'].includes(e.key))jump(index.value-1)
}
/** 桌面滚轮每次手势只翻一个镜头。 */
function wheel(e:WheelEvent){
 if(entry.value!=='started'||menu.value||zoom.value||intro.value||e.ctrlKey||Math.abs(e.deltaY)<22||performance.now()-lastWheel<760)return
 lastWheel=performance.now();jump(Math.min(shots.length-1,index.value+Math.sign(e.deltaY)))
}
/** 交互控件与三维模型接管自身手势。 */
function touch(e:TouchEvent){swipe=(e.target as Element).closest('button,input,.world,.overlay')||e.touches.length!==1?null:[e.touches[0].clientX,e.touches[0].clientY]}
/** 兼容手机横滑和竖滑翻镜头。 */
function swipeEnd(e:TouchEvent){
 if(entry.value!=='started'||!swipe||intro.value||menu.value||zoom.value)return
 const dx=swipe[0]-e.changedTouches[0].clientX,dy=swipe[1]-e.changedTouches[0].clientY
 const d=Math.abs(dx)>Math.abs(dy)?dx:dy;swipe=null
 if(Math.abs(d)>45)jump(Math.min(shots.length-1,index.value+Math.sign(d)))
}
watch(index,animateShot)
watch(musicActive,()=>syncMusic())
watch(advancing,syncVideo)
watch(running,()=>{if(!running.value&&elapsed.value<1.4){animFloor=1.4;tween?.time(1.4)}})
onMounted(()=>{
 syncMusic()
 window.addEventListener('keydown',keys);document.addEventListener('visibilitychange',visibility);document.addEventListener('fullscreenchange',readFull)
 frame=requestAnimationFrame(tick)
})
onBeforeUnmount(()=>{clearTimeout(waitTimer);playRequest++;cancelAnimationFrame(frame);tween?.kill();window.removeEventListener('keydown',keys);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('fullscreenchange',readFull)})
</script>

<template>
<main @click.capture="unlockMusic" @keydown.capture="unlockMusic" @wheel="wheel" @touchstart.passive="touch" @touchend.passive="swipeEnd" :class="{paused:!running}">
 <audio ref="control" preload="auto" loop :src="media('rise.mp3')"></audio>
 <div v-if="entry==='checking'" class="checking" aria-label="正在加载影片"></div>
 <template v-else-if="entry==='cover'">
  <FilmCover :festival="enabled" @enter="syncMusic(true)"/>
  <button v-if="retry" class="silent-entry" @click="startSilent">配乐暂不可用，静音观看</button>
 </template>
 <template v-else-if="intro">
  <NewYear @done="begin"/>
  <button data-audio class="newSound" @click="toggleSound">{{sound?'关闭音乐':'开启音乐'}}　♫</button>
 </template>
 <template v-else>
 <header>
  <div class="identity">
   <button class="wordmark" @click="chapter(0)">冕锐科技<small>MIANRUI</small></button>
   <div class="brandline">
    <img v-if="hardware" class="subbrand sensor" :src="picture('brand')" alt="劭行 OFWelt">
    <img v-else class="subbrand software" :src="picture('logo')" alt="钢灵 STEELING">
   </div>
  </div>
  <nav><button v-for="(name,c) in chapters" :key="name" :aria-current="shot.chapter===c" @click="chapter(c)">{{name}}</button></nav>
  <div class="tools">
   <button data-audio @click="toggleSound" :aria-label="sound?'关闭音乐':'开启音乐'" :title="sound?'关闭音乐':'开启音乐'" :class="{music:sound}">
    <svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path :d="sound?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9l6 6m0-6-6 6'"/></svg>
   </button>
   <button v-if="allowFull" @click="fullscreen" :aria-label="full?'退出全屏':'全屏'" title="全屏">
    <svg viewBox="0 0 24 24"><path :d="full?'M3 8h5V3M16 3v5h5M3 16h5v5m8 0v-5h5':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'"/></svg>
   </button>
   <button aria-label="目录" title="镜头目录与钢灵词典" @click="menu=true"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h12"/></svg></button>
  </div>
 </header>
 <section ref="stage" class="stage" :key="shot.id" :data-shot="shot.id" :class="['s-'+shot.id,{photo:shot.chapter===4&&!isScreen,cover:index===0||shot.id==='end',assistant:shot.chapter===1}]">
  <div class="art" v-if="shot.id==='factory'"><Workshop :playing="running" @hold="playing=false"/></div>
  <div v-else-if="shot.id==='hook'" class="art"><Hook ref="hook" :fraction="progress" @hold="playing=false"/></div>
  <AgentDesk v-else-if="shot.id==='ask'||shot.id==='handoff'" :handoff="shot.id==='handoff'" :progress="progress" @zoom="zoom=$event" @seek="jump(index,$event*shot.seconds);playing=false"/>
  <div v-else-if="shot.id==='dual'" class="art dualstage">
   <div class="twin"><img :key="activeStep" :src="picture(['lift','transit','lower'][activeStep])" alt="钢包吊运过程示意"></div>
   <div class="tracks" v-for="(track,j) in tracks" :key="j">
    <b>{{j?'岗位判断':'钢包轨迹'}}</b><span v-for="(v,i) in track" :key="v" :class="{lit:i<=activeStep}">{{v}}</span>
   </div>
  </div>
  <div v-else-if="shot.id==='metric'" class="art metric">
    <div v-for="([name,time],i) in metrics" :key="name" :class="{lit:i<=activeStep}">
     <span>{{name}}</span><b>{{time}}</b><i>{{['基准','晚 2 分钟','回证时差 8 秒'][i]}}</i>
    </div>
    <p>拟跟踪指标　·　天车有效作业率　/　回证时差</p>
  </div>
  <div v-else-if="shot.id==='rail'" class="art film">
   <video ref="movie" :src="media('rail.mp4')" :poster="media('rail.jpg')" muted playsinline webkit-playsinline="true" preload="auto" @click="toggle"></video>
   <div class="caption">现场实拍　/　铁路运输</div>
  </div>
  <div v-else-if="isScreen" class="art screen">
   <button class="frame" :key="String(altImage)" @click="zoom=altImage?shot.detail!:shot.image" aria-label="放大实机画面">
    <img :src="picture(altImage?shot.detail!:shot.image)" :alt="shot.notes">
    <span v-if="shot.focus" class="focus" :style="{left:shot.focus[0]+'%',top:shot.focus[1]+'%',width:shot.focus[2]+'%',height:shot.focus[3]+'%'}"></span>
    <span class="expand">↗</span>
   </button>
   <div v-if="highlights[shot.id]" class="subtitle" :key="activeStep"><b>0{{activeStep+1}}</b>{{highlights[shot.id][activeStep]}}</div>
   <div class="legend">{{altImage?'实机界面 · 问钢灵入口':shot.chapter===4?'项目系统画面':shot.notes}}　·　点击放大</div>
  </div>
  <div v-else-if="shot.id==='tag'||shot.id==='radar'" class="art device">
    <div v-if="shot.id==='tag'&&progress<.3" class="chipshot"><img :src="picture('chip')" alt="微声芯片封装"><b>声表面波芯片　/　实物特写</b></div>
    <div v-show="shot.id!=='tag'||progress>=.3" class="waves"><i></i><i></i><i></i></div>
    <img v-if="shot.id!=='tag'||progress>=.3" :src="picture(shot.image)" :alt="shot.title" class="product">
    <button v-if="shot.id!=='tag'||progress>=.3" class="installed" @click="zoom=shot.detail!"><img :src="picture(shot.detail!)" alt="应用"><span>{{shot.id==='tag'?'钢包实装':'定位大屏'}} ↗</span></button>
  </div>
  <div v-else class="art backdrop">
    <img class="pan" :src="picture(shot.image)" :alt="shot.label" :style="{opacity:1-atlasOpacity}">
    <template v-if="shot.id==='hero'"><div class="beacon b1"></div><div class="beacon b2"></div></template>
  </div>
  <div v-if="atlasTime>=0" class="atlas-preview" :style="{opacity:atlasOpacity}" @click="openAtlas()">
   <ProjectAtlas :seconds="atlasTime" @select="selectProject" @expand="openAtlas()"/>
  </div>
  <div class="copy">
   <div class="overline">{{shot.label}}</div>
   <h1>{{shot.title}}<br><em>{{shot.accent}}</em></h1>
   <p class="line">{{shot.line}}</p>
   <div class="stat" v-if="shot.figure"><strong>{{shot.figure}}</strong><b>{{shot.unit}}</b><span>{{shot.notes}}</span></div>
   <div v-if="shot.chapter===4" class="places" aria-label="项目位置">
    <button v-for="site in featured" :key="site.place" :aria-current="site.shot===shot.id" @click="selectProject(site)">{{site.place}}</button>
    <button aria-label="项目分布" title="项目分布" @click="openAtlas()"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22Q4 14 4 9a8 8 0 0 1 16 0q0 5-8 13Z"/><circle cx="12" cy="9" r="3"/></svg></button>
   </div>
   <button v-if="['dual','metric','temperature','future'].includes(shot.id)" class="dictionary" @click="glossary=true;menu=true">钢灵词典 <span>＋</span></button>
   <div class="minor" v-if="['hook','metric','rail','dual'].includes(shot.id)">{{shot.notes}}</div>
   <div v-if="shot.id==='hero'" class="endActions">
    <button class="cta" @click="chapter(1)">看钢灵怎么查 <span>⟶</span></button>
    <button class="cta replay" @click="chapter(2)">进入业务系统</button>
   </div>
   <div v-if="shot.chapter===1||shot.id==='end'" class="task-links" aria-label="钢灵值班任务">
    <button v-for="[id,name,question] in tasks" :key="id" :aria-current="shot.id===id||(shot.id==='dual'&&id==='ask')" :title="question" @click="jump(shots.findIndex(s=>s.id===id))">{{shot.id==='end'?question:name}}</button>
   </div>
   <div class="endActions" v-if="shot.id==='end'">
    <button class="cta explore" @click="explore">自由探索 <span>⟶</span></button>
    <button class="cta replay" @click="replay">重新播放 <span>↻</span></button>
   </div>
   <button class="minor detail" v-if="['watch','iron','logistics'].includes(shot.id)" @click="zoom=shot.detail!">{{shot.id==='watch'?'查看吊运记录':'查看钢灵入口'}}　↗</button>
  </div>
 </section>
 <footer>
  <div class="controls">
   <button aria-label="上一镜" :disabled="index===0" @click="jump(index-1)"><svg viewBox="0 0 24 24"><path d="M16 5l-7 7 7 7"/></svg></button>
   <button class="play" :aria-label="finished?'重播当前镜头':playing?'暂停':'播放'" @click="toggle">
    <svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" :d="playing?'M6 4h4v16H6zm8 0h4v16h-4Z':'M6 3L21 12 6 21Z'"/></svg>
   </button>
   <button aria-label="下一镜" :disabled="index===shots.length-1" @click="jump(index+1)"><svg viewBox="0 0 24 24"><path d="M8 5l7 7-7 7"/></svg></button>
  </div>
  <div class="trackbox">
   <div class="track"><div class="traveled" :style="{width:clock/duration*100+'%'}"></div>
    <i v-for="(s,i) in shots" :key="s.id" :class="{chapter:i>0&&s.chapter!==shots[i-1].chapter}" :style="{left:starts[i]/duration*100+'%'}"></i>
   </div>
   <input aria-label="影片进度" :aria-valuetext="stamp(clock)+' / '+stamp(duration)+' · '+chapters[shot.chapter]"
    type="range" min="0" :max="duration-.01" step=".01" :value="clock" @input="seek"
    @pointerdown="startScrub" @pointerup="scrubbing=false" @lostpointercapture="scrubbing=false" @pointercancel="scrubbing=false">
  </div>
  <button class="time" @click="menu=true">{{stamp(clock)}} <span>/ {{stamp(duration)}}</span></button>
  <button class="position" @click="menu=true">{{String(index+1).padStart(2,'0')}}　{{chapters[shot.chapter]}}</button>
 </footer>
 <div class="overlay" v-if="menu" @click.self="menu=false;glossary=false">
  <div class="menu" :class="{'map-menu':mapOpen}" role="dialog" aria-label="镜头目录"><div class="menuTitle"><div><button :aria-current="!glossary&&!mapOpen" @click="glossary=false;mapOpen=false">镜头目录</button><button :aria-current="glossary" @click="glossary=true;mapOpen=false">钢灵词典</button><button :aria-current="mapOpen" @click="openAtlas()">项目分布</button></div><button @click="menu=false;glossary=false" aria-label="关闭目录">×</button></div>
   <ProjectAtlas v-if="mapOpen" :initial="selection" @select="selectProject"/>
   <template v-else-if="glossary">
    <button class="term" v-for="([name,meaning,id]) in lexicon" :key="name" @click="jump(shots.findIndex(s=>s.id===id))"><b>{{name}}　↗</b><span>{{meaning}}</span></button>
   </template>
   <template v-else>
   <button v-if="enabled" @click="replay">✦　重播跨年片头</button>
   <button v-for="(s,i) in shots" :key="s.id" :aria-current="index===i" @click="jump(i)"><small>{{stamp(starts[i])}}</small>{{s.title}} · {{s.accent}}</button>
   </template>
  </div>
 </div>
 <div class="overlay viewing" v-if="zoom" @click="zoom=''">
  <img :src="picture(zoom)" alt="资料原图" :class="{enlarge:big}" @click.stop="big=!big"><span>轻点图片{{big?'还原':'放大'}} · 点击外侧退出</span><button aria-label="关闭大图" @click="zoom=''">×</button>
 </div>
 </template>
</main>
</template>
<style scoped>
.checking{position:absolute;inset:0;background:#06182e}
.checking:after{content:'正在加载影片…';position:absolute;inset:0;display:grid;place-items:center;color:#fff;animation:waiting .35s .5s both}
@keyframes waiting{from{opacity:0}to{opacity:1}}
.silent-entry{position:absolute;right:5%;bottom:calc(3% + env(safe-area-inset-bottom));color:white;background:#06182eeb;border:1px solid #fff8;border-radius:25px;padding:10px 18px;font-size:14px}
</style>
