<script setup lang="ts">
import {sites,type ProjectSite} from './projects'

// 目录总是显示全图。演播版的出现时间取自主片，拖动、暂停和回放不另起计时器。
const props=defineProps<{seconds?:number,active?:string}>()
const emit=defineEmits<{select:[site:ProjectSite]}>()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

/** 按经纬度投影至示意图百分比坐标，标签移到点外，细线指向对应地点。 */
function locate(site:ProjectSite){
 const [lon,lat]=site.center,[lx,ly]=site.label
 const x=(lon-106.4)/19*100,y=(43.5-lat)/24.9*100
 const dx=lx-x,dy=ly-y
 const ratio=Math.max(0,1-1/Math.max(Math.abs(dx)/((site.place.length+1)*2),Math.abs(dy)/4))
 return {site,x,y,lx,ly,endX:x+dx*ratio,endY:y+dy*ratio}
}
const pins=sites.map(locate)
const origin=pins.find(p=>p.site.shot==='copper')!

/** 从贵溪案例过渡至五个主案例，再依纬度点亮新增地点。 */
function reveal(site:ProjectSite,y:number){
 if(props.seconds===undefined||reduced)return 1
 const delay=site.shot==='copper'?0:site.shot ? .15 : .28+(100-y)*.008
 return Math.min(1,Math.max(0,(props.seconds-delay)/.28))
}
</script>

<template>
 <div class="atlas-map" :class="{cinema:seconds!==undefined}">
  <div class="map-title">
   <strong>项目分布</strong>
   <span>{{sites.length}} 地精选</span>
  </div>
  <div class="plot">
   <span class="north" aria-hidden="true">↑ 北</span>
   <div v-if="seconds!==undefined&&!reduced" class="signal" aria-hidden="true"
    :style="{left:origin.x+'%',top:origin.y+'%',width:(seconds*58)+'%',opacity:Math.max(0,1-seconds/2.4)}"></div>
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <line v-for="p in pins" :key="p.site.place" :x1="p.x" :y1="p.y" :x2="p.endX" :y2="p.endY"
     :class="{gold:p.site.shot}" :opacity="reveal(p.site,p.y)" />
   </svg>
   <button v-for="p in pins" :key="p.site.place" class="location" :class="{gold:p.site.shot}"
    :aria-label="p.site.place+' · '+p.site.company+(p.site.shot?'，查看案例':'，查看业务')"
    :aria-current="active===p.site.place" :disabled="!reveal(p.site,p.y)"
    :style="{left:p.lx+'%',top:p.ly+'%',opacity:reveal(p.site,p.y)}"
    @click.stop="emit('select',p.site)">
    <i :style="{left:`calc(50% + ${p.x-p.lx}cqw)`,top:`calc(50% + ${p.y-p.ly}cqh)`}"></i>
    <span>{{p.site.place}}</span>
   </button>
  </div>
  <div class="key"><span>案例镜头</span><span>更多项目</span><b>{{seconds===undefined?'点选地名':'展开查看'}} ↗</b></div>
 </div>
</template>

<style scoped>
.atlas-map{position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;color:#f1fbff;background:radial-gradient(ellipse at 67% 46%,#07599a,transparent 68%),linear-gradient(130deg,#062545,#063d72);border-radius:16px;height:clamp(350px,58dvh,560px);font-size:clamp(14px,3.6vw,17px)}
.atlas-map:before,.atlas-map:after{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1}
.atlas-map:before{background-image:linear-gradient(#88eaff12 1px,transparent 1px),linear-gradient(90deg,#88eaff12 1px,transparent 1px);background-size:8.33% 8.33%;mask-image:linear-gradient(transparent,#000 18%,#000 81%,transparent)}
.atlas-map:after{background:repeating-radial-gradient(circle at 57% 59%,transparent 0 10%,#68dcff20 10.1%,transparent 10.4% 17%);mask-image:radial-gradient(#000,transparent 75%)}
.map-title,.key{display:flex;align-items:center;gap:1em;margin:0 5%;line-height:1.3}
.map-title{padding-top:1em}
.map-title strong{font-size:1.24em;letter-spacing:.08em}
.map-title span{color:#94e5ff;font-size:.88em;letter-spacing:.04em;border-left:1px solid #75c9ff75;padding-left:1em}
.plot{container-type:size;flex:1;position:relative;margin:0 2%}
.signal{pointer-events:none;position:absolute;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:1px solid #92f2ffba;box-shadow:inset 0 0 30px #32d9ff72,0 0 8px #30c8ff52}
.north{position:absolute;top:8%;left:4%;color:#b3d5ec;font-size:.78em}
svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
line{stroke:#81d6ff99;stroke-width:1;vector-effect:non-scaling-stroke}
line.gold{stroke:#ffdb99b3}
.location{position:absolute;width:15cqw;height:13cqh;transform:translate(-50%,-50%);--light:#5ef5ff;--ink:#e6f7ff}
.location.gold{--light:#ffc76a;--ink:#ffe1a1}
.location i{position:absolute;transform:translate(-50%,-50%)}
.location span{display:grid;place-items:center;white-space:nowrap;width:100%;height:100%;font-weight:600;color:var(--ink);text-shadow:0 1px 4px #002854}
.location i{width:clamp(4px,1.32cqw,11px);aspect-ratio:1;background:var(--light);border-radius:50%;box-shadow:0 0 0 1px #063e71,0 0 0 .2em #81dfff24,0 0 1em var(--light)}
.location.gold i{box-shadow:0 0 0 1px #063e71,0 0 0 .25em #ffcd7240,0 0 1em #ffcd72a8}
.location:is(:hover,:focus-visible,[aria-current=true]) span{background:#075497;border-radius:.45em;box-shadow:inset 0 0 0 1px var(--light)}
.location:is(:hover,:focus-visible,[aria-current=true]) i{outline:1px solid var(--light);outline-offset:.32em}
.key{font-size:max(12px,.82em);color:#cce5ff;gap:1.1em;border-top:1px solid #91cfff40;padding:1em 0}
.key span:before{content:'';display:inline-block;width:.55em;height:.55em;border-radius:50%;margin-right:.42em;background:#5ef5ff;vertical-align:.07em}
.key span:first-child:before{background:#ffc76a}
.key b{margin-left:auto;color:white}
.cinema{height:100%;font-size:clamp(13px,min(1.38vw,2.7dvh),34px);cursor:pointer}
@media(max-aspect-ratio:1/1){.cinema{font-size:clamp(12px,min(3.7vw,2dvh),25px)}}
@media(max-height:690px){
 .cinema .map-title{padding-top:.45em}
 .cinema .key{padding:.45em 0}
}
</style>
