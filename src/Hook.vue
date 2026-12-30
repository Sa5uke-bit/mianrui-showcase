<script setup lang="ts">
import {computed,ref} from 'vue'
const props=defineProps<{fraction:number}>()
const emit=defineEmits<{hold:[]}>()
const selection=ref(-1)
const state=computed(()=>selection.value>=0?selection.value:Math.min(2,Math.floor(props.fraction*3)))
/** 手动查看某一工况时停住当前镜头，继续播放后恢复轮播。 */
function inspect(i:number){selection.value=i;emit('hold')}
defineExpose({resume:()=>{selection.value=-1}})
</script>
<template>
<div class="demo">
 <svg viewBox="0 0 620 355" role="img" aria-label="双侧板钩与钢包吊耳关系示意">
  <defs><linearGradient id="bodySteel"><stop stop-color="#476789"/><stop offset=".22" stop-color="#9ac3df"/><stop offset=".52" stop-color="#ecf8ff"/><stop offset="1" stop-color="#466382"/></linearGradient>
   <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#ffdc66"/><stop offset="1" stop-color="#e78b05"/></linearGradient>
   <pattern id="veil" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#e1edf5"/><path d="M0 0L16 16" stroke="#c0d3e6" stroke-width="5"/></pattern>
  </defs>
  <g stroke="#395679" stroke-width="5"><path d="M190 -10V54M210 -10V54M410 -10V54M430 -10V54"/></g>
  <rect x="110" y="27" width="400" height="42" rx="4" fill="url(#beam)"/>
  <path d="M134 48H485" stroke="#fff9" stroke-width="3" stroke-dasharray="16 7"/>
  <g :class="{released:state===1}">
   <path d="M114 56V176A36 36 0 0 0 186 176" fill="none" stroke="#204066" stroke-width="21" stroke-linecap="round" />
   <path d="M506 56V176A36 36 0 0 1 434 176" fill="none" stroke="#204066" stroke-width="21" stroke-linecap="round"/>
  </g>
  <path d="M196 125H424L398 296Q310 322 222 296Z" fill="url(#bodySteel)" stroke="#577796" stroke-width="3"/>
  <ellipse cx="310" cy="125" rx="116" ry="17" fill="#536983" stroke="#9eb9cd" stroke-width="8"/>
  <path d="M203 151H417M216 263H404M219 279H401" stroke="#254968" stroke-width="7" opacity=".52"/>
  <path d="M148 180H216M404 180H472" stroke="#59768f" stroke-width="27"/>
  <g v-for="(x,i) in [150,470]" :key="x">
   <circle :cx="x" cy="180" r="22" fill="url(#bodySteel)" stroke="#3d5c81" stroke-width="4"/>
   <rect v-if="state===2&&i" x="411" y="123" width="119" height="117" fill="url(#veil)"/>
   <rect :x="x-57" y="123" width="114" height="117" rx="7" fill="none" :stroke="state===2&&i?'#d89119':'#0c88fb'" stroke-width="3" stroke-dasharray="12 4"/>
   <text :x="i?507:113" y="105" text-anchor="middle" stroke="#e9f6ff" stroke-width="6" paint-order="stroke" fill="#12396c" font-size="21">{{i?'右':'左'}}侧 · {{state===2&&i?'遮挡':state===1?'脱离':'挂入'}}</text>
  </g>
  <text x="310" y="347" text-anchor="middle" font-weight="bold" font-size="22" :fill="state===2?'#995810':'#075ab4'">{{['双侧挂入示意','双侧摘钩示意','整包状态无法判断'][state]}}</text>
 </svg>
 <div><button v-for="(s,i) in ['双侧挂入','落包摘钩','单侧遮挡']" :key="s" @click="inspect(i)" :aria-pressed="state===i">{{s}}</button></div>
</div>
</template>
<style scoped>
.demo{text-align:center;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
svg{max-height:80%;width:100%;overflow:hidden}
svg g path{transition:transform .65s}.released path:first-child{transform:translate(-47px,35px)}.released path+path{transform:translate(47px,35px)}
button{padding:10px clamp(10px,1.3vw,24px);margin:10px 3px;border-radius:25px;background:#fff;color:#155288;font-size:clamp(13px,1.2vw,20px)}
button[aria-pressed=true]{background:#076bd7;color:white}
</style>
