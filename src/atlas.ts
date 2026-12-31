import source from './atlas.json?raw'

type Pair=[number,number]
type Area={code:string,name:string,d:string}
// 边界路径已按下方投影离线计算。运行时只需换算项目点，避免重新解析数万对经纬度。
export const {country,delta}=JSON.parse(source) as {country:Area[],delta:Area[]}
const rad=Math.PI/180
const n=(Math.sin(25*rad)+Math.sin(47*rad))/2
const c=Math.cos(25*rad)**2+2*n*Math.sin(25*rad)
const origin=Math.sqrt(c-2*n*Math.sin(36*rad))/n

/** 与底图共用阿尔伯斯等积投影，中央经线 105°，标准纬线 25° 和 47°。 */
export function project([lon,lat]:Pair):Pair{
 const angle=n*(lon-105)*rad
 const radius=Math.sqrt(c-2*n*Math.sin(lat*rad))/n
 return [500+1146*radius*Math.sin(angle),380+1146*(radius*Math.cos(angle)-origin)]
}
