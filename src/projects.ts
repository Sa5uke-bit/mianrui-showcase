/** 坐标只表示市、区、县中心。标签单独排版，避免江阴与常州等邻近点位互相遮挡。 */
export interface ProjectSite {
  place: string
  company: string
  work: string
  center: [number, number]
  label: [number, number]
  shot?: string
}

// 保留原片五个镜头的次序，地图和快捷入口共用同一组关联。
export const featured: ProjectSite[] = [
  {place:'宝山',company:'宝钢基地',work:'钢包身份识别',center:[121.4,31.4],label:[91,57],shot:'bao'},
  {place:'湛江',company:'湛江钢铁',work:'钢包识别、智慧调度',center:[110.36,21.27],label:[34,90],shot:'zhan'},
  {place:'韩城',company:'龙门钢铁',work:'天车定位、钢包跟踪',center:[110.44,35.48],label:[11,31],shot:'long'},
  {place:'江阴',company:'兴澄特钢',work:'铁包跟踪',center:[120.27,31.91],label:[91,43],shot:'cheng'},
  {place:'贵溪',company:'江铜贵溪冶炼厂',work:'铜渣包识别、缓冷控制与调度',center:[117.21,28.29],label:[43,67],shot:'copper'}
]

// 仅摘录业绩清单中地名明确的条目。同地多项业务合并，未披露的厂名不做推断。
export const sites: ProjectSite[] = [
  ...featured,
  {place:'营口',company:'营口中板',work:'天车定位',center:[122.24,40.67],label:[91,9]},
  {place:'秦皇岛',company:'秦皇岛佰工',work:'炼钢物流',center:[119.59,39.94],label:[55,10]},
  {place:'邯郸',company:'新兴铸管（邯郸）',work:'铁包识别',center:[114.49,36.61],label:[35,22]},
  {place:'青岛',company:'青岛特钢',work:'炼钢物流、铁包识别管控、钢包识别',center:[120.36,36.08],label:[88,24]},
  {place:'日照',company:'山钢日照',work:'炼钢物流',center:[119.46,35.43],label:[58,25]},
  {place:'南京',company:'南京钢铁',work:'精轧线设备无线监测、炼钢物流',center:[118.77,32.04],label:[44,38]},
  {place:'常州',company:'常州东方特钢',work:'炼钢物流',center:[119.95,31.77],label:[60,39]},
  {place:'芜湖',company:'新兴铸管（芜湖）',work:'炼钢物流',center:[118.38,31.33],label:[49,53]},
  {place:'信阳',company:'信阳钢铁',work:'炼钢物流',center:[114.08,32.12],label:[28,46]},
  {place:'罗源',company:'罗源闽光',work:'铁包跟踪',center:[119.55,26.49],label:[83,70]},
  {place:'泉州',company:'泉州闽光',work:'无人计量、铁包识别',center:[118.59,24.91],label:[68,84]},
  {place:'防城港',company:'广西钢铁（防城港）',work:'炼钢物流',center:[108.35,21.61],label:[15,76]}
]
