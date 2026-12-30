<script setup lang="ts">
import {picture} from './story'

defineProps<{festival:boolean}>()
defineEmits<{enter:[]}>()
// 错开钢花的起点、大小与升腾速度，首帧即有远近层次。
const sparks=Array.from({length:42},(_,i)=>({
 left:(i*37%100)+'%',top:(42+i*23%61)+'%',width:(1+i%3)+'px',
 animationDuration:(4+i%6)+'s',animationDelay:-(i*1.71%9)+'s',
 '--drift':(i%2?1:-1)*(3+i%11)+'vw'
}))
</script>

<template>
 <button class="film-cover" :aria-label="festival?'开启 2027 新征程':'播放冕锐科技宣传片'" @click="$emit('enter')">
  <img class="furnace" :src="picture('heat')" alt="" draggable="false">
  <span class="shade"></span>
  <span class="embers" aria-hidden="true"><i v-for="(s,i) in sparks" :key="i" :style="s"></i></span>
  <svg class="signals" viewBox="0 0 1440 200" fill="none" preserveAspectRatio="none" aria-hidden="true">
   <g v-for="i in 6" :key="i" :transform="'translate(0 '+i*11+')'">
    <path :d="'M-20 59 H'+(186+i*7)+' l32 32 H'+(510-i*9)+' l46 -46 H810 l38 -38 h'+(70+i*38)" stroke="currentColor" stroke-opacity=".3"/>
    <circle :cx="918+i*38" cy="7" r="3" fill="currentColor" opacity=".6"/>
    <path class="current" :style="{animationDelay:-i*1.43+'s'}" :d="'M-20 59 H'+(186+i*7)+' l32 32 H'+(510-i*9)+' l46 -46 H810 l38 -38 h'+(70+i*38)" stroke="#fff1bc" stroke-width="2"/>
   </g>
  </svg>
  <span class="signature">冕锐科技<small>MIANRUI</small></span>
  <span class="length" aria-hidden="true">
   <svg width="25" height="18" viewBox="0 0 25 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
    <path d="M2 8v3M6 5v8M10 2v14M14 6v6M18 4v10M22 8v3"/>
   </svg>{{festival?'03:24':'03:10'}}
  </span>
  <span class="titles">
   <span class="headline">从一颗芯片<br><strong>到一座钢厂</strong></span>
   <span class="premiere">
    <span class="disc"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3.7Q6 2.2 7.4 3L21 11.1Q22.5 12 21 12.9L7.4 21Q6 21.8 6 20.3Z"/></svg></span>
    {{festival?'开启 2027 新征程':'开启宣传片'}}
   </span>
  </span>
 </button>
</template>

<style scoped>
.film-cover{position:absolute;inset:0;display:block;width:100%;height:100%;background:#051322;color:#fff;overflow:hidden;text-align:left;isolation:isolate}
.film-cover:focus-visible{outline-offset:-5px}
.furnace{position:absolute;right:-8%;top:0;width:88%;height:100%;object-fit:cover;object-position:50% 50%;transform-origin:63% 50%;animation:approach 16s ease-in-out infinite alternate}
.shade,.embers{position:absolute;inset:0}
.shade{background:linear-gradient(90deg,#040f1f 12%,#071629ed 23%,#07162bb3 39%,transparent 68%),linear-gradient(0deg,#030f20 0%,#04142c66 19%,transparent 48%,#03142a60 87%,#031225cf)}
.embers i{position:absolute;background:#ffe2a1;aspect-ratio:1;border-radius:50%;box-shadow:0 0 6px 1px #ff821d;opacity:0;animation:rise linear infinite}
.signals{position:absolute;width:100%;height:21%;left:0;bottom:-1%;color:#ca914f;mask-image:linear-gradient(100deg,#0009,#000 46%,transparent 85%)}
.current{stroke-dasharray:63 1350;filter:drop-shadow(0 0 5px #ff9b35);animation:pulse 7s linear infinite}
.signature,.length{position:absolute;top:calc(6% + env(safe-area-inset-top));font-weight:800}
.signature{left:max(6.8%,env(safe-area-inset-left));font-size:clamp(19px,1.8vw,42px);letter-spacing:.06em;line-height:1.15}
.signature small{display:block;padding-left:.1em;font:700 .44em Arial;letter-spacing:.47em;margin-top:.35em}
.length{display:flex;align-items:center;gap:12px;right:max(6.8%,env(safe-area-inset-right));font:500 clamp(13px,1.05vw,26px) Arial;letter-spacing:.16em;color:#fff5da}
.length svg{color:#ffd68a}
.titles{position:absolute;left:10%;top:49%;transform:translateY(-50%);animation:reveal .85s ease-out}
.headline{display:block;font-size:min(6.4vw,12.2vh);font-weight:900;letter-spacing:.055em;line-height:1.27;text-shadow:0 6px 25px #0004}
.headline strong{font-weight:inherit;background:linear-gradient(167deg,#fffee6 6%,#ffe2a0 47%,#faad53 92%);background-clip:text;color:transparent;text-shadow:none}
.premiere{white-space:nowrap;display:flex;align-items:center;gap:1.15em;margin-top:6.6vh;font-size:clamp(17px,min(1.55vw,3vh),36px);letter-spacing:.16em;font-weight:600;color:#ffe5b6}
.premiere:after{content:'';height:1px;width:4.5em;background:linear-gradient(90deg,#f9c776,transparent)}
.disc{flex:none;width:2.8em;aspect-ratio:1;border:1px solid #ffda8c;border-radius:50%;display:grid;place-items:center;position:relative;box-shadow:inset 0 0 18px #ffbc4b26;transition:background .35s,color .35s}
.disc:before{content:'';position:absolute;inset:0;border-radius:50%;border:1px solid #ffd28599;animation:ripple 2.7s ease-out infinite}
.disc svg{width:38%}
.film-cover:is(:hover,:focus-visible) .disc{background:#ffda94;color:#091527}
@keyframes approach{to{transform:scale(1.1)}}
@keyframes reveal{from{opacity:0;filter:blur(7px);translate:0 14px}}
@keyframes ripple{to{transform:scale(1.6);opacity:0}}
@keyframes pulse{from{stroke-dashoffset:90}to{stroke-dashoffset:-1323}}
@keyframes rise{0%{transform:translate(0,0)}20%,62%{opacity:.84}100%{transform:translate(var(--drift),-39vh);opacity:0}}
@media (orientation:portrait){
 .furnace{width:100%;height:61%;right:0;object-position:56% 48%}
 .shade{background:linear-gradient(180deg,#020e21de,transparent 21%,transparent 32%,#061427cc 50%,#051322 61%,#06162a 100%)}
 .titles{left:9%;top:auto;bottom:calc(13% + env(safe-area-inset-bottom));transform:none}
 .headline{font-size:min(12.6vw,7.6vh)}
 .premiere{font-size:clamp(16px,4.5vw,27px);margin-top:4vh;gap:.95em}
 .premiere:after{width:min(4.5em,13vw)}
 .signals{width:160%;height:12%}
 .signature,.length{top:calc(4% + env(safe-area-inset-top))}
}
@media (max-height:480px) and (orientation:landscape){
 .premiere{font-size:15px;margin-top:5vh}
 .titles{top:52%}
 .signature{font-size:16px}
}
</style>
