<script setup lang="ts">
import { ref,onMounted,onBeforeUnmount } from 'vue'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { picture,media } from './story'
const props=defineProps<{playing:boolean}>()
const emit=defineEmits<{hold:[]}>()
const host=ref<HTMLDivElement>(),ready=ref(false),failed=ref(false)
let disposed=false,frame=0,renderer:T.WebGLRenderer|undefined,controls:OrbitControls|undefined,obs:ResizeObserver|undefined
const scene=new T.Scene()
const abort=new AbortController()
/** 将同事提供的毫米坐标装配体按材质合批，保留天车独立行走。 */
function assemble(root:T.Group){
 const parts=new Map<string,{mat:T.MeshStandardMaterial;geometries:T.BufferGeometry[];mobile:boolean}>()
 root.updateMatrixWorld(true)
 root.traverse(obj=>{
  if(!(obj instanceof T.Mesh))return
  const m=obj.material as T.MeshStandardMaterial
  if(/墙体|屋顶|屋架/.test(m.name)||/墙体|屋顶|屋架/.test(obj.name))return
  const mobile=obj.parent?.name==='桥式天车',key=m.uuid+mobile
  const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld)
  if(!parts.has(key))parts.set(key,{mat:m,geometries:[],mobile})
  parts.get(key)!.geometries.push(geo)
 })
 const rail=new T.Group(),base=new T.Group()
 base.add(rail)
 for(const {mat,geometries,mobile} of parts.values()){
  const geom=mergeGeometries(geometries)
  geometries.forEach(g=>g.dispose())
  mat.color.lerp(new T.Color('#4b8ecf'),.14)
  if(/地坪/.test(mat.name))mat.color.set('#bdd5e7')
  if(mobile)mat.color.set('#f8ad24')
  mat.metalness=.21;mat.roughness=.66
  const mesh=new T.Mesh(geom,mat)
  ;(mobile?rail:base).add(mesh)
 }
 base.rotation.x=-Math.PI/2
 base.position.x=-30
 scene.add(base)
 return rail
}
/** 只在进入三维镜头时解压本地模型，失败时显示已有工况示意。 */
async function mountScene(){
 if(!('DecompressionStream' in window))throw Error('缺少解压支持')
 const response=await fetch(media('workshop.bin'),{signal:abort.signal})
 if(!response.ok||!response.body)throw Error('模型未就绪')
 const data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(disposed)return
 const model=await new GLTFLoader().parseAsync(data,'')
 if(disposed)return
 const rail=assemble(model.scene)
 const el=host.value!
 renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 el.appendChild(renderer.domElement)
 const camera=new T.PerspectiveCamera(32,1,.1,400)
 const light=new T.DirectionalLight(0xfffff7,2.1)
 light.position.set(12,52,24);scene.add(light,new T.HemisphereLight(0xf5fbff,0x8cafdd,1.95))
 const floor=new T.GridHelper(112,56,0x5da9fe,0x95c4ea)
 floor.position.y=-.57;floor.material.transparent=true;floor.material.opacity=.36;scene.add(floor)
 controls=new OrbitControls(camera,renderer.domElement)
 controls.target.set(0,5,0);controls.maxPolarAngle=1.44;controls.enablePan=false
 controls.enableZoom=false
 controls.addEventListener('start',()=>emit('hold'))
 /** 按可见区域取景，确保全厂装配不被竖屏裁切。 */
 function resize(){
  const w=el.clientWidth,h=el.clientHeight
  camera.aspect=w/Math.max(h,1)
  camera.position.set(38,38,58).multiplyScalar(Math.max(.96,1.68/camera.aspect))
  camera.updateProjectionMatrix();renderer!.setSize(w,h)
  controls!.update()
 }
 obs=new ResizeObserver(resize);obs.observe(el);resize()
 let last=performance.now(),time=0
 /** 镜头绕厂房缓行，暂停后保留手动旋转。 */
 function animate(now:number){
  frame=requestAnimationFrame(animate)
  if(now-last<30)return
  const step=Math.min(.08,(now-last)/1000);last=now
  if(props.playing){time+=step;rail.position.x=3*Math.sin(time*.55)}
  controls!.autoRotate=props.playing;controls!.autoRotateSpeed=1.05;controls!.update(step)
  renderer!.render(scene,camera);ready.value=true
 }
 frame=requestAnimationFrame(animate)
}
onMounted(()=>mountScene().catch(()=>{if(!disposed)failed.value=true}))
onBeforeUnmount(()=>{
 disposed=true;abort.abort();cancelAnimationFrame(frame);obs?.disconnect();controls?.dispose()
 scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.GridHelper){o.geometry.dispose();o.material.dispose()}})
 renderer?.dispose()
})
</script>
<template><div ref="host" class="world">
 <img v-if="!ready" :src="picture('fallback')" alt="天车转运示意">
 <span>{{ ready?'拖动旋转 · 三维示意':failed?'吊运示意图':'正在载入三维厂房' }}</span>
</div></template>
<style scoped>
.world{width:100%;height:100%;position:relative;touch-action:none;cursor:grab;mask-image:linear-gradient(90deg,transparent,#000 7%,#000 95%,transparent)}
.world img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
span{position:absolute;bottom:2%;left:50%;transform:translateX(-50%);background:#fff9;padding:6px 14px;border-radius:20px;color:#23568a;font-size:13px;white-space:nowrap}
</style>
