<script setup lang="ts">
import {computed,ref} from 'vue'
import {country,delta,project} from './atlas'
import {sites,featured,type ProjectSite} from './projects'

const props=defineProps<{seconds?:number,initial?:ProjectSite}>()
const emit=defineEmits<{select:[site:ProjectSite],expand:[]}>()
const cinema=computed(()=>props.seconds!==undefined)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const local=ref(false)
const active=ref(props.initial??featured.find(s=>s.shot==='copper')!)
const pins=sites.map(site=>({site,xy:project(site.center)}))
const visible=computed(()=>pins.filter(p=>!local.value||p.site.delta))
const area=computed(()=>local.value?delta.find(d=>d.code===active.value.delta?.code):country.find(d=>d.name.startsWith(active.value.province)))
const view=computed(()=>local.value?'694 407 110 82':'0 -12 1010 770')
const scale=computed(()=>local.value ? .109 : 1)
const cityByCode=new Map(sites.filter(s=>s.delta).map(s=>[s.delta!.code,s]))
const markers=computed(()=>visible.value.map(({site,xy})=>{
 const [x,y]=xy
 const [lx,ly]=local.value?site.delta!.label:site.label
 const focused=active.value.place===site.place
 // 全国图只标主案例。另选地点时让邻近的标签暂避，地点本身始终保留。
 const [ax,ay]=active.value.label
 const label=local.value||focused||!!site.shot&&(!!active.value.shot||Math.abs(ax-lx)>120||Math.abs(ay-ly)>75)
 return {site,x,y,lx,ly,focused,label}
}))

/** 主片按秒点亮，暂停、定位、重播和减少动态效果均复用同一时间轴。 */
function light(site:ProjectSite,y:number){
 if(props.seconds===undefined||reduced)return 1
 const delay=site.shot==='copper'?0:site.shot ? .12 : .18+(730-y)/600
 return Math.max(0,Math.min(1,(props.seconds-delay)/.26))
}

/** 长三角局部以常州为默认位置，进入前已定位区内项目时保留原选择。 */
function toggleDelta(){
 local.value=!local.value
 if(local.value&&!active.value.delta)active.value=sites.find(s=>s.place==='常州')!
}

/** 全国图的五个主案例直达影片，局部图先展示所选地点和业务，再由按钮进入对应镜头。 */
function choose(site:ProjectSite){
 if(cinema.value||site.shot&&!local.value)emit('select',site)
 else active.value=site
}

/** 逆投影到当前图框，在重叠的光晕中选离指针最近且已经点亮的项目，避免后绘制的点抢占点击。 */
function chooseSpot(event:MouseEvent){
 const svg=(event.currentTarget as SVGGElement).ownerSVGElement!
 const transform=svg.getScreenCTM()
 if(!transform)return
 const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse())
 let nearest:ProjectSite|undefined,distance=Infinity
 for(const m of markers.value){
  const d=Math.hypot(m.x-point.x,m.y-point.y)
  if(d<distance&&light(m.site,m.y)>0){distance=d;nearest=m.site}
 }
 if(nearest)choose(nearest)
}
</script>

<template>
 <div :class="['atlas',{cinema}]">
  <div v-if="!cinema" class="project-info" aria-live="polite">
   <div class="province">中国　/　{{active.province}}</div>
   <h2>{{active.place}}</h2>
   <div class="coord">{{active.center[0].toFixed(2)}}° E　 {{active.center[1].toFixed(2)}}° N</div>
   <strong>{{active.company}}</strong>
   <p>{{active.work}}</p>
   <button v-if="active.shot" class="visit" @click="emit('select',active)">查看案例　↗</button>
  </div>
  <div class="atlas-map">
   <div class="map-head">
    <strong>{{local?'长三角':'项目分布'}} <span>{{visible.length}} 地</span></strong>
    <button v-if="cinema" class="expand-map" @click.stop="emit('expand')">展开查看　↗</button>
    <button v-else class="region" :aria-pressed="local" @click="toggleDelta">{{local?'← 返回全国':'放大长三角　＋'}}</button>
   </div>
   <div class="plot">
    <svg :viewBox="view" :class="{local}" :aria-label="local?'长三角项目分布图':'中国项目分布图'" role="group">
     <!-- 固定主图的可视范围，竖屏额外留白不重复绘制南海附图内的岛屿。 -->
     <svg x="0" y="-12" width="1010" height="770" viewBox="0 -12 1010 770" overflow="hidden">
     <g class="land" :class="{raised:!local}">
      <path v-for="p in country" :key="p.code" :d="p.d" :class="{boundary:!p.name}"/>
      <template v-if="local">
       <path v-for="p in delta" :key="p.code" :d="p.d" class="district" :class="{linked:cityByCode.has(p.code)}"
        @click="cityByCode.has(p.code)&&choose(cityByCode.get(p.code)!)"/>
      </template>
      <path v-if="area" :d="area.d" class="selected-area" :data-region="area.name"/>
     </g>
     </svg>
     <g v-if="!local" class="inset" aria-hidden="true">
      <rect x="844" y="530" width="154" height="221" rx="3"/>
      <svg x="846" y="532" width="150" height="217" viewBox="540 565 320 463" overflow="hidden">
       <path v-for="p in country" :key="p.code" :d="p.d" :class="{boundary:!p.name}"/>
      </svg>
      <text x="918" y="739" text-anchor="middle">南海诸岛</text>
     </g>
     <g v-if="!local" class="north" transform="translate(46 69)">
      <text text-anchor="middle">N</text>
      <path d="M0 14 L-11 65 L0 54 Z" fill="#1879b7"/><path d="M0 14 L11 65 L0 54 Z" fill="#93c6df"/>
     </g>
     <g v-for="m in markers" :key="m.site.place" :opacity="light(m.site,m.y)" :style="{pointerEvents:light(m.site,m.y)?'auto':'none'}"
      :class="['mark',{focused:m.focused,featured:m.site.shot}]" :data-place="m.site.place"
      :aria-label="m.site.place+' · '+m.site.company" role="button"
      :tabindex="m.label?0:-1" @click.stop="choose(m.site)" @keydown.enter.stop="choose(m.site)" @keydown.space.stop.prevent="choose(m.site)">
      <path v-if="m.label" class="leader" :d="'M'+m.x+' '+m.y+' L'+m.lx+' '+m.ly"/>
      <g :transform="'translate('+m.x+' '+m.y+') scale('+scale+')'" @click.stop="chooseSpot">
       <circle v-if="m.focused" class="pulse" :r="cinema&&!reduced?16+(seconds??0)*32:30"
        :opacity="cinema&&!reduced?Math.max(0,1-(seconds??0)/2.6):.48"/>
       <circle class="glow" :r="m.focused?20:m.site.shot?13:10"/>
       <circle class="spot" :r="m.focused?11:m.site.shot?8:6"/>
      </g>
      <g v-if="m.label" class="label" :transform="'translate('+m.lx+' '+m.ly+') scale('+scale+')'">
       <rect :x="m.site.place.length===3?-73:-57" y="-32" :width="m.site.place.length===3?146:114" height="64" rx="12"/>
       <text y="1" dominant-baseline="central" text-anchor="middle">{{m.site.place}}</text>
      </g>
     </g>
    </svg>
   </div>
   <span v-if="!cinema" class="accuracy">市、区县中心示意</span>
  </div>
  <div v-if="!cinema" class="site-nav" :class="{regional:local}" aria-label="选择项目地点">
   <button v-for="{site} in visible" :key="site.place" :class="{case:site.shot}" :aria-current="active.place===site.place" @click="choose(site)">{{site.place}}<span v-if="site.shot&&!local"> ↗</span></button>
  </div>
 </div>
</template>
<style scoped>
.atlas{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:32% 68%;grid-template-rows:minmax(0,1fr) auto;background-image:linear-gradient(90deg,#5b9ac50b 1px,transparent 1px),linear-gradient(#5b9ac50b 1px,transparent 1px);background-size:6vw 6vw}
.atlas.cinema{display:block;height:100%;background:none}
.atlas-map{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;padding:2dvh 4vw 2dvh 0}
.cinema .atlas-map{height:100%;padding:0}
.map-head{display:flex;align-items:center;justify-content:space-between;line-height:1.3;font-size:clamp(15px,1.35vw,30px);color:#0b4276}
.map-head strong{letter-spacing:.06em}
.map-head span{margin-left:.45em;border-left:1px solid #94b7d6;padding-left:.7em;letter-spacing:.02em;font-size:.84em;color:#1977ba;font-weight:500}
.region,.expand-map{font-size:max(12px,.82em);color:#005db9;min-height:36px;font-weight:600}
.region{padding:0 1.25em;border:1px solid #94c7f1;border-radius:24px;background:#ffffffbf}
.region:hover,.region[aria-pressed=true]{background:#e1f2ff;font-weight:600}
.plot{position:relative;min-height:0;flex:1}
.plot>svg{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
.land path,.inset path{fill:#e6f3f8;stroke:#84b8d4;stroke-width:1.3;stroke-linejoin:round;fill-rule:evenodd}
.land path:nth-child(3n){fill:#daedf5}
.land path:nth-child(4n){fill:#f4fafc}
.land .boundary,.inset .boundary{fill:#508eb6;stroke:#508eb6;stroke-width:1.7}
.raised{filter:drop-shadow(0 11px 12px #07548630)}
.land .selected-area,.land .selected-area:nth-child(n){fill:#47b4de;stroke:#137bb0;stroke-width:2}
.inset rect{fill:#ecf8ffb3;stroke:#95bed8;stroke-width:1.6}
.inset text,.north text{fill:#3d7398;font:500 24px "Microsoft YaHei",sans-serif}
.north text{font:600 27px Arial}
.local .land path{stroke-width:.2}
.local .land .selected-area{stroke-width:.35;pointer-events:none}
.district.linked{cursor:pointer}
.district.linked:hover{filter:brightness(.96)}
.local .land .district:nth-child(odd){fill:#d7ebf3}
.local .land .district:nth-child(even){fill:#f4fbff}
.mark{cursor:pointer;color:#0c84d9;outline:0;-webkit-tap-highlight-color:transparent}
.mark.featured{color:#035cc7}
.mark.focused{color:#0066ff}
.spot{fill:currentColor;stroke:white;stroke-width:2.6}
.glow{fill:currentColor;opacity:.2}
.pulse{fill:#009aff20;stroke:#0095fa;stroke-width:2;pointer-events:none}
.leader{stroke:#187ec8;stroke-width:1.75;fill:none;pointer-events:none}
.local .leader{stroke-width:.22}
.label rect{fill:#fafdffed;stroke:#aed6f0;stroke-width:1.6}
.label text{font-size:34px;font-weight:700;fill:#084981}
.mark:is(.focused,:hover,:focus-visible) rect{fill:#006fee;stroke:#fff;stroke-width:2}
.mark:is(.focused,:hover,:focus-visible) text{fill:white}
.mark:focus-visible .spot{fill:#ff9738}
.accuracy{position:absolute;bottom:2dvh;color:#547b9e;font-size:clamp(11px,.94vw,18px);padding:.25em .4em;background:#f6fcffb8;pointer-events:none}
.project-info{align-self:center;padding:0 0 0 5vw;line-height:1.5}
.province{color:#146dc0;letter-spacing:.16em;font-size:clamp(14px,1.4vw,32px)}
.project-info h2{font-size:clamp(44px,min(5.8vw,11dvh),126px);letter-spacing:.03em;margin:.22em 0 .1em;line-height:1.14;color:#092a56}
.coord{font:500 clamp(12px,1vw,22px) Arial;color:#5181a4;letter-spacing:.06em}
.project-info strong{display:block;font-size:clamp(18px,1.85vw,43px);margin-top:5dvh}
.project-info p{font-size:clamp(15px,1.22vw,28px);margin:.45em 0;color:#406885}
.project-info .visit{margin-top:2.4dvh;padding:.76em 1.35em;font-size:clamp(14px,1.2vw,25px);color:white;background:linear-gradient(115deg,#078eff,#0055d6);border-radius:.55em;box-shadow:0 6px 16px #006adc29}
.site-nav{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;padding:1dvh 3vw calc(1dvh + env(safe-area-inset-bottom));border-top:1px solid #b3d5ec85;background:#ffffffdf}
.site-nav button{font-size:clamp(13px,1vw,22px);height:clamp(36px,5dvh,70px);border-radius:6px;white-space:nowrap;color:#305777;flex:1;-webkit-tap-highlight-color:transparent}
.site-nav .case{color:#0061bc}
.site-nav button[aria-current=true]{color:#0057ca;background:#e3f1ff}
.site-nav button span{font-size:.8em}
@media(min-aspect-ratio:1/1) and (max-width:1200px){
 .site-nav:not(.regional) button{flex:0 0 11.11%}
}
@media(max-aspect-ratio:1/1){
 .atlas{grid-template-columns:100%;grid-template-rows:minmax(0,1fr) auto auto;background-size:10vw 10vw}
 .atlas-map{grid-row:1;padding:1.6dvh 4vw 0}
 .project-info{position:relative;padding:1.4dvh 5vw 1.8dvh;display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:4vw;min-height:clamp(115px,17dvh,178px);align-content:center}
 .project-info h2{font-size:clamp(26px,7.6vw,52px);grid-column:1;grid-row:2;margin:.08em 0}
 .province{font-size:clamp(11px,3vw,18px);letter-spacing:.03em;white-space:nowrap}
 .coord{display:none}
 .project-info strong{margin:0;font-size:clamp(16px,4.45vw,32px);grid-column:2;grid-row:1}
 .project-info p{font-size:clamp(13px,3.65vw,21px);margin:0;grid-column:2;grid-row:2}
 .project-info .visit{grid-column:2;padding:.5em .8em;justify-self:start;margin-top:.5em}
 .site-nav{padding-inline:2vw}
 .site-nav:not(.regional) button{flex:0 0 16.66%}
 .site-nav button{font-size:clamp(13px,3.6vw,20px);height:clamp(34px,5dvh,56px)}
 .accuracy{bottom:0}
 .local{mask-image:linear-gradient(transparent,#000 8%,#000 92%,transparent)}
 .cinema .map-head{padding:0 3vw}
 .label text{font-size:39px}
 .inset text{font-size:29px}
}
@media(max-height:670px){
 .map-head{font-size:14px}
 .cinema .expand-map{min-height:24px}
 .site-nav button{height:31px}
 .region{min-height:30px}
 .project-info .visit{margin-top:.3em;font-size:13px}
 .label text{font-size:41px}
}
@media(max-height:520px) and (orientation:landscape){
 .atlas-map{padding-top:1dvh;padding-bottom:1dvh}
 .accuracy{font-size:10px}
 .project-info strong{margin-top:3dvh;font-size:16px}
 .project-info h2{font-size:34px}
 .project-info p{font-size:13px}
 .project-info .visit{padding:.45em 1em}
 .site-nav button{font-size:12px;height:28px}
}
</style>
