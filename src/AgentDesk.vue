<script setup lang="ts">
import {computed} from 'vue'
import {picture} from './story'

const props=defineProps<{handoff:boolean,progress:number}>()
const emit=defineEmits<{zoom:[image:string],seek:[fraction:number]}>()
// 两次读取相互独立。次日能查到的新记录不能提前写入前一天的交班草稿。
const review=computed(()=>props.handoff&&props.progress>=.53)
const records=computed(()=>review.value?[
 ['精炼岗','精炼出站','17:25:34'],
 ['连铸岗','确认上台','17:31:42'],
 ['连铸岗','实际开浇','17:33:15']
]:[
 ['天车岗','转炉吊离','16:57:41'],
 ['钢包岗','精炼进站','17:01:43'],
 ['连铸岗','上台回执','待核实']
])
const step=computed(()=>props.handoff?2:Math.min(2,Math.floor(props.progress*4)))
const answer=computed(()=>{
 if(review.value)return '次日回查，已找到上台记录。起吊信息仍待核。'
 if(props.handoff)return '交班待办　核对实际派车，向连铸岗补查上台记录。'
 return ['先查同一炉、同一只包的吊运记录。','已确认精炼进站，继续核对连铸记录。','目前只查到精炼进站，还不能确认上台。'][step.value]
})
</script>

<template>
 <div class="art agent-desk">
  <div class="desk">
   <div class="desk-title">
    <span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 1L14.8 9.2 23 12 14.8 14.8 12 23 9.2 14.8 1 12 9.2 9.2Z"/></svg>个人钢灵</span>
    <small>110 号包　/　演练回放</small>
   </div>
   <div v-if="handoff" class="history">
    <button :aria-pressed="!review" @click="emit('seek',0)">当班草稿</button>
    <button :aria-pressed="review" @click="emit('seek',.6)">次日回查</button>
   </div>
   <div v-else class="question">帮我查一下，110 号包上台了吗？</div>
   <div class="traces">
    <div v-for="([role,action,time],i) in records" :key="role+i" :class="{lit:step>=i,needed:!review&&i===2}">
     <i></i><b>{{role}}</b><span>{{action}}</span><time>{{time}}</time>
    </div>
   </div>
   <div class="response" :key="answer">
    <b>{{handoff?(review?'回查结果':'交接草稿 · 待确认'):'一问联岗'}}</b>
    <p>{{answer}}</p>
   </div>
   <div class="source">
    <span>{{review?'12 月 30 日回查':'12 月 29 日 17:08 截点'}}</span>
    <button @click="emit('zoom',review?'review':'shift')">查看流转记录 ↗</button>
   </div>
  </div>
 </div>
</template>

<style scoped>
.agent-desk{font-size:clamp(14px,min(1.35vw,2.5vh),31px);height:96%}
.desk{width:94%;background:linear-gradient(125deg,#fff,#f5fbff 66%,#fff);border:1px solid white;box-shadow:0 18px 60px #0b467b1c,inset 0 0 0 1px #d5ebfa;border-radius:1.1em;padding:1.35em 1.65em;color:#163d62;position:relative}
.desk-title,.source,.desk-title>span,.history{display:flex;align-items:center;justify-content:space-between;gap:.45em}
.desk-title>span{font-weight:bold;font-size:1.13em;color:#005dbe}
.desk-title svg{width:1.12em;height:1.12em}
.desk-title small,.source{color:#526f89;font-size:.8em}
.question{width:fit-content;margin:1.45em 0 1.2em auto;padding:.72em 1.15em;background:linear-gradient(115deg,#007cf3,#005ecb);color:white;border-radius:1em 1em .13em 1em;box-shadow:0 5px 16px #0761d420}
.history{margin:1.2em 0;background:#eaf3fc;border-radius:.65em;padding:.25em}
.history button{flex:1;padding:.55em 0;border-radius:.5em}
.history button[aria-pressed=true]{background:white;box-shadow:0 2px 9px #0d3c681c;color:#0066cd;font-weight:700}
.traces{margin:.8em .35em}
.traces div{display:grid;grid-template-columns:1.7em 1fr 1.3fr auto;align-items:center;height:2.65em;position:relative;color:#58738a}
.traces .lit{color:#123957}
.traces i{width:.6em;height:.6em;border-radius:50%;background:#bfcedc;position:relative}
.traces div:not(:last-child):before{content:'';position:absolute;width:1px;height:100%;top:50%;left:.3em;background:#bcd6ed}
.lit i{background:#0082ee;box-shadow:0 0 0 .24em #1388ed16}
.lit.needed i{background:#ea930f;box-shadow:0 0 0 .24em #e995151c}
.traces time{font-variant-numeric:tabular-nums;letter-spacing:.04em}
.lit.needed time{color:#a86000;font-weight:600}
.response{padding:.82em 1.1em;background:linear-gradient(90deg,#deefff,#ecf7ff);border-left:3px solid #0e82ee;border-radius:0 .5em .5em 0;animation:reveal .4s ease-out}
.response b,.source button{color:#0067c6;font-weight:bold}
.response p{margin:.25em 0 0;line-height:1.6}
.source{margin-top:1.1em}
.source button{padding:.5em 0}
@media(max-aspect-ratio:1/1){
 .agent-desk{height:54%;bottom:3.5%;font-size:min(3.65vw,1.88dvh)}
 .desk{width:99%;padding:1em 1.25em}
 .question,.history{margin-block:.85em}
 .traces{margin:.6em .28em}
 .traces div{height:2.28em}
 .source{margin-top:.6em}
}
@media(max-aspect-ratio:1/1) and (max-height:650px){
 .desk{padding:.8em 1.2em}
 .history{margin-block:.65em}
}
@media(max-height:560px) and (orientation:landscape){
 .agent-desk{font-size:min(1.75vw,3.05vh)}
 .desk{padding:.9em 1.2em}
 .question,.history{margin-block:.7em}
 .traces div{height:2em}
 .source{margin-top:.4em}
}
</style>
