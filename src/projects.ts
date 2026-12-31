/** 坐标只表示市、区、县中心。标签单独排版，避免江阴与常州等邻近点位互相遮挡。 */
export interface ProjectSite {
  place: string
  company: string
  work: string
  center: [number, number]
  province: string
  label: [number, number]
  delta?: {code:string,label:[number,number]}
  shot?: string
}

// 保留原片五个镜头的次序，地图和快捷入口共用同一组关联。
export const featured: ProjectSite[] = [
  {place:'宝山',company:'宝钢基地',work:'钢包身份识别',center:[121.4,31.4],province:'上海',label:[915, 466],delta:{code:'310113',label:[788, 466]},shot:'bao'},
  {place:'湛江',company:'湛江钢铁',work:'钢包识别、智慧调度',center:[110.36,21.27],province:'广东',label:[449, 683],shot:'zhan'},
  {place:'韩城',company:'龙门钢铁',work:'天车定位、钢包跟踪',center:[110.44,35.48],province:'陕西',label:[446, 366],shot:'long'},
  {place:'江阴',company:'兴澄特钢',work:'铁包跟踪',center:[120.27,31.91],province:'江苏',label:[910, 375],delta:{code:'320281',label:[765, 424]},shot:'cheng'},
  {place:'贵溪',company:'江铜贵溪冶炼厂',work:'铜渣包识别、缓冷控制与调度',center:[117.21,28.29],province:'江西',label:[573, 543],shot:'copper'}
]

// 仅摘录业绩清单中地名明确的条目。同地多项业务合并，未披露的厂名不做推断。
export const sites: ProjectSite[] = [
  ...featured,
  {place:'营口',company:'营口中板',work:'天车定位',center:[122.24,40.67],province:'辽宁',label:[880, 221]},
  {place:'秦皇岛',company:'秦皇岛佰工',work:'炼钢物流',center:[119.59,39.94],province:'河北',label:[615, 223]},
  {place:'邯郸',company:'新兴铸管（邯郸）',work:'铁包识别',center:[114.49,36.61],province:'河北',label:[565, 289]},
  {place:'青岛',company:'青岛特钢',work:'炼钢物流、铁包识别管控、钢包识别',center:[120.36,36.08],province:'山东',label:[896, 279]},
  {place:'日照',company:'山钢日照',work:'炼钢物流',center:[119.46,35.43],province:'山东',label:[898, 297]},
  {place:'南京',company:'南京钢铁',work:'精轧线设备无线监测、炼钢物流',center:[118.77,32.04],province:'江苏',label:[597, 411],delta:{code:'320100',label:[717, 424]}},
  {place:'常州',company:'常州东方特钢',work:'炼钢物流',center:[119.95,31.77],province:'江苏',label:[814, 378],delta:{code:'320400',label:[738, 467]}},
  {place:'芜湖',company:'新兴铸管（芜湖）',work:'炼钢物流',center:[118.38,31.33],province:'安徽',label:[608, 484],delta:{code:'340200',label:[708, 470]}},
  {place:'信阳',company:'信阳钢铁',work:'炼钢物流',center:[114.08,32.12],province:'河南',label:[546, 453]},
  {place:'罗源',company:'罗源闽光',work:'铁包跟踪',center:[119.55,26.49],province:'福建',label:[637, 578]},
  {place:'泉州',company:'泉州闽光',work:'无人计量、铁包识别',center:[118.59,24.91],province:'福建',label:[628, 614]},
  {place:'防城港',company:'广西钢铁（防城港）',work:'炼钢物流',center:[108.35,21.61],province:'广西',label:[418, 655]}
]
