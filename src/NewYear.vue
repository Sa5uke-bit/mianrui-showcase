<script setup lang="ts">
import { onMounted,onBeforeUnmount,ref } from 'vue'
import gsap from 'gsap'
import { picture } from './story'
const emit=defineEmits<{done:[]}>()
const root=ref<HTMLElement>(),sky=ref<HTMLCanvasElement>()
let timeline:gsap.core.Timeline,frame=0
/** 根据舞台像素比绘制有重力、阻尼和余烬的金色钢花。 */
function fireworks(){
 const canvas=sky.value!,ctx=canvas.getContext('2d')!
 const ratio=Math.min(devicePixelRatio,2)
 const bursts=[[.16,.33,0],[.82,.23,1.25],[.94,.48,2.9],[.06,.57,4.25],[.78,.35,6.3],[.18,.21,7.3],[.92,.53,9.15],[.09,.36,10.25]]
 const particles=Array.from({length:154},()=>({a:Math.random()*Math.PI*2,v:.18+Math.random()*.82,t:1.5+Math.random()*1.5}))
 /** 同步片头时间，窗口旋转后重新计算烟花中心与轨迹。 */
 function draw(){
  frame=requestAnimationFrame(draw)
  const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(w,h)
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)}
  ctx.clearRect(0,0,w,h)
  const now=timeline.time()
  for(const [x,y,start] of bursts){
   const t=now-start
   if(t<0||t>3)continue
   for(const p of particles){
    if(p.t<t)continue
    const r=scale*.31*p.v,dist=r*(1-Math.exp(-1.7*t)),tail=r*(1-Math.exp(-1.7*Math.max(0,t-.095)))
    const dx=Math.cos(p.a),dy=Math.sin(p.a)
    ctx.globalAlpha=Math.pow(1-t/p.t,.65);ctx.lineWidth=1.5+p.v
    ctx.strokeStyle=p.v>.55?'#fff2b3':'#ffc76b'
    ctx.beginPath();ctx.moveTo(x*w+dx*tail,y*h+dy*tail+.025*scale*(t-.095)**2)
    ctx.lineTo(x*w+dx*dist,y*h+dy*dist+.025*scale*t*t);ctx.stroke()
   }
  }
 }
 draw()
}
/** 片头分两次呈现祝福，结束后完全卸载并交回主片。 */
onMounted(()=>{
 timeline=gsap.timeline({onComplete:()=>emit('done')})
 const select=gsap.utils.selector(root.value!)
 timeline.fromTo(select('.chipmark'),{scale:.32,opacity:0},{opacity:1,scale:1,duration:.55})
 .to(select('.chipmark'),{scale:1.5,opacity:0,duration:.38},.77)
 .fromTo(select('.nova'),{opacity:0,scale:.38},{opacity:1,scale:1,duration:.9,ease:'power2.out'},.93)
 .from(select('.greeting > :not(.nova)'),{y:20,opacity:0,stagger:.16,duration:.75},.89)
 .from(select('.ribbons'),{opacity:0,y:42,duration:1.8},.35)
 .to(select('.words'),{opacity:0,y:-12,duration:.45},5.5)
 .fromTo(select('.wish'),{opacity:0,y:16},{opacity:1,y:0,duration:.62},6)
 .to(select('.greeting'),{opacity:0,scale:1.07,duration:.65},10.6)
 .fromTo(select('.launch'),{opacity:0,scale:.9},{opacity:1,scale:1,duration:.65},11.14)
 .to(root.value!,{opacity:0,duration:.75},12.95)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)fireworks()
})
onBeforeUnmount(()=>{timeline?.kill();cancelAnimationFrame(frame)})
</script>
<template>
 <section class="festival" ref="root">
  <div class="foundry"></div><div class="resonance"><i></i><i></i><i></i></div><canvas ref="sky"></canvas>
  <svg class="ribbons" viewBox="0 0 1500 230" preserveAspectRatio="none" aria-hidden="true">
   <defs><linearGradient id="gold"><stop stop-color="#ffaf46"/><stop offset=".4" stop-color="#fff8c8"/><stop offset="1" stop-color="#f8b145"/></linearGradient></defs>
   <path v-for="i in 26" :key="i" :d="'M-10 '+(16+i*4)+' Q 310 '+(230-i*7)+' 760 '+(133+i*3)+' T 1540 '+(15+i*7)" fill="none" stroke="url(#gold)" :opacity=".18+i/70" stroke-width="1.3"/>
  </svg>
  <svg class="chipmark" viewBox="0 0 120 120" fill="none" stroke="#ffeaa1" aria-hidden="true">
   <rect x="20" y="20" width="80" height="80" rx="12" stroke-width="3" fill="#2466ad"/>
   <rect x="31" y="31" width="58" height="58" rx="4"/>
   <g v-for="rot in [0,90,180,270]" :key="rot" :transform="'rotate('+rot+' 60 60)'">
    <path v-for="i in 7" :key="i" :d="'M'+(20+i*10)+' 20V6'" stroke-width="3" />
   </g>
   <path d="M36 60H45L50 45L58 76L66 39L73 66L77 60H84" stroke-width="3"/>
  </svg>
  <div class="greeting">
   <div class="salute">喜 迎</div>
   <div class="nova">2027</div>
   <h1>新征程<span>·</span>新起点</h1>
   <div class="bless"><div class="words">感谢每一次奔赴现场，<br>每一次潜心研发，每一份默默坚守。</div>
   <div class="wish">冕锐科技祝全体同事及家人<br><strong>新年快乐，平安顺遂，万事胜意！</strong></div></div>
  </div>
  <div class="launch"><img :src="picture('logo')" alt="钢灵 STEELING"><div>与每一位冕锐人，一起启航</div></div>
  <button class="skip" @click="emit('done')">跳过片头　›</button>
 </section>
</template>
<style scoped>
.festival,.foundry,canvas,.launch,.greeting{position:absolute;inset:0;width:100%;height:100%}
.festival{z-index:10;text-align:center;color:white;overflow:hidden;background:radial-gradient(ellipse at 50% 87%,#7ac7ef,#186dc1 45%,#073b88 84%,#052f72)}
.foundry{background:url(/media/hero.webp) center 57% / cover;mix-blend-mode:luminosity;opacity:.22;mask-image:linear-gradient(transparent 2%,#000 98%)}
.chipmark{position:absolute;top:50%;left:50%;width:22vmin;margin:-11vmin;filter:drop-shadow(0 0 20px #ffcc69);opacity:0}
.resonance{position:absolute;inset:0;display:grid;place-items:center}.resonance i{position:absolute;width:18vmin;height:18vmin;border:2px solid #ffdb7c;border-radius:50%;opacity:0;animation:spread 2.6s ease-out}.resonance i:nth-child(2){animation-delay:.26s}.resonance i:nth-child(3){animation-delay:.52s}
@keyframes spread{from{opacity:.8;transform:scale(.05)}to{opacity:0;transform:scale(6)}}
.greeting,.launch{display:flex;align-items:center;justify-content:center;flex-direction:column}
.salute{font-size:clamp(19px,3.6vmin,50px);letter-spacing:.6em;padding-left:.6em;color:#ffe3a1;font-weight:600}
.nova{font:900 min(32vh,34vw)/1 Arial;letter-spacing:-.055em;padding:0 .08em .03em 0;background:linear-gradient(165deg,#fffde7 24%,#fff1b9 41%,#fbbe5c 56%,#ffeba7 68%,#fff7de 78%);color:transparent;background-clip:text;filter:drop-shadow(0 5px 0 #ac6c1f) drop-shadow(0 12px 25px #09336366)}
h1{font-size:clamp(22px,5.6vmin,76px);letter-spacing:.18em;margin:2vh 0 4vh;padding-left:.18em;text-shadow:0 2px 16px #083580}
h1 span{color:#ffdf87;margin:0 .35em}
.bless{position:relative;width:100%;font-size:clamp(15px,2.55vmin,34px);line-height:1.9;letter-spacing:.065em;text-shadow:0 1px 7px #062c60,0 1px 14px #104280}
.wish{position:absolute;inset:0;opacity:0}.wish strong{color:#fff7d5}
.skip{position:absolute;right:4vw;bottom:calc(4vh + env(safe-area-inset-bottom));font-size:14px;color:#fff;background:#07407c85;border:1px solid #fff7;border-radius:25px;padding:10px 20px}
.ribbons{position:absolute;bottom:-4%;left:0;width:100%;height:25%}
.launch{opacity:0;font-size:clamp(16px,2.6vmin,36px);letter-spacing:.2em;background:radial-gradient(#fff,#b7e4ff);color:#113e72}
.launch img{width:min(63vw,470px);mix-blend-mode:multiply;margin-bottom:4vh}
@media(max-height:480px){.bless{font-size:13px}.salute{font-size:14px}h1{margin:1vh 0 2vh}.nova{font-size:28vh}}
</style>
