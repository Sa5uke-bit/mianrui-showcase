export const chapters = ['认识钢灵','值班助手','业务系统','感知硬件','项目案例','未来展望','选看']
/** 以岗位问题为入口，自动演播与手动选看共用同一套镜头。 */
export const tasks=[
 ['ask','查证','钢包到哪了？'],['watch','盯办','到了能提醒我吗？'],['stop','推演','天车停用怎么办？'],
 ['handoff','交接','还有什么没核实？'],['temperature','知识','计算依据在哪？']
] as const
/** 名称、释义、关联镜头。候选指标仅用于交流，不绑定客户业绩。 */
export const lexicon=[
 ['冶金认知流','一项生产判断因何成立、何时更新、由谁接续。钢灵用这条线串起岗位协作。','dual'],
 ['一人一灵，一岗一灵','个人钢灵接住问题，岗位钢灵分别查证，决定权留给有权限的岗位。','ask'],
 ['一问联岗','调度员问一次，钢包岗核就绪时间，天车岗查吊运，接收岗核对回执。','ask'],
 ['一包双迹','同一时间轴上，同时追踪钢包的位置和各岗位当时的判断。','dual'],
 ['判断有效期','支撑判断的计划、包号或现场条件一旦改变，就要重新核查。','watch'],
 ['一钩两清','既查清这一钩落在哪个工位，也查清谁已接收。看见挂钩动作还不能证明接收完成。','hook'],
 ['一钩三时','分别记录计划动作、实际动作和系统获知的时刻。比较前先对齐设备时钟。','metric'],
 ['回证时差','用收到对应记录的时刻减去实际发生时刻。若缺实际时间，保留待核。','metric'],
 ['天演境 · 候选名称','让天车先在仿真车间里试走，再比较不同安排对等待、冲突和截止时间的影响。','metric'],
 ['天车有效作业率 · 拟议指标','示例口径为有效作业时长占可用时长的比例。空驶、检修和等待如何统计，需与现场约定。','metric'],
 ['天车推演可行率 · 拟议指标','同一批任务中，满足时间窗、设备和避碰约束的推演方案数除以有效推演总数。它不代表现场执行成功率。','metric'],
 ['一炉一脉 · 候选名称','把同一炉的物流变化和关键判断串起来。换包时保留原来的关联，再核对新包。','future']
] as const
export type Shot = {
 id:string; chapter:number; seconds:number; label:string; title:string; accent:string; line:string
 image:string; detail?:string; figure?:string; unit?:string; notes?:string; focus?:number[]
}
export const shots: Shot[] = [
 {id:'hero',chapter:0,seconds:7,label:'钢灵智能体  /  冶金认知流',title:'让每一炉钢',accent:'都有自己的时间线',line:'问一次钢灵，让不同岗位一起查。',image:'hero'},
 {id:'ask',chapter:1,seconds:13,label:'一人一灵，一岗一灵  /  岗位协查',title:'110 号钢包',accent:'上台了吗？',line:'调度员问个人钢灵。钢灵把钢包、天车和连铸三个岗位的记录放在一起，告诉你能确认到哪一步。',image:'shift',notes:'一问联岗 · 本地演练'},
 {id:'dual',chapter:1,seconds:9,label:'钢灵智能体  /  冶金认知流',title:'一包双迹',accent:'追踪位置，也追踪判断',line:'天车记录能证明吊离。要确认上台，还要看连铸岗的接收记录。每次判断都能回到原始依据。',image:'route',notes:'吊运示意 · 岗位判断随证据更新'},
 {id:'watch',chapter:1,seconds:11,label:'钢灵智能体  /  持续盯办',title:'到点提醒我',accent:'有变化再核一次',line:'接钢前，钢灵提前发出提醒，随后又核查了出钢和吊离记录。每次复查都留下时间和结果。',image:'watch',detail:'route',notes:'108 号包 · 独立历史演练'},
 {id:'stop',chapter:1,seconds:11,label:'钢灵智能体  /  调度沙盘',title:'天车停半小时',accent:'哪些任务会迟到？',line:'钢灵按停用条件试排，标出可能超时的吊运任务。调度员先比较方案，再决定是否调整。',image:'stop',notes:'独立试算 · 未下发生产指令'},
 {id:'handoff',chapter:1,seconds:10,label:'钢灵智能体  /  跨班交接',title:'交班时',accent:'把待核的事留下',line:'回到 110 号包。钢灵把已有记录和待查事项分开写进草稿。次日查到的新记录，可以和当班判断对照。',image:'shift',detail:'review',notes:'交班草稿演示 · 未签收'},
 {id:'temperature',chapter:1,seconds:9,label:'钢灵智能体  /  知识助手',title:'温降怎么算？',accent:'先看公式从哪来',line:'钢灵查找铁水包温降资料，列出已知条件。缺少原始公式时，指出还要补哪份依据。',image:'answer',notes:'铁钢系统 · 实机问答'},
 {id:'factory',chapter:2,seconds:7,label:'钢灵  /  数字车间',title:'钢灵在哪工作？',accent:'就在业务系统里',line:'从车间全貌到一条吊运记录，钢灵和调度员看的是同一批钢包、天车和工位。',image:'fallback',notes:'厂房三维示意'},
 {id:'iron',chapter:2,seconds:7,label:'钢灵  /  铁水智能调度系统',title:'下一罐铁水',accent:'何时能送到？',line:'在调度地图上查看铁水罐的位置和去向，向钢灵追问运输进度，提前安排接收。',image:'map',detail:'iron',notes:'铁钢界面 · 调度地图'},
 {id:'logistics',chapter:2,seconds:7,label:'钢灵  /  炼钢智能物流系统',title:'哪个环节',accent:'让钢包等得最久？',line:'从跨区监控进入钢包履历，沿着工位和吊运记录，和钢灵一起查找等待发生在哪里。',image:'monitor',detail:'logistics',notes:'炼钢物流 · 跨区监控'},
 {id:'data',chapter:2,seconds:7,label:'钢灵  /  电磁微声数采平台',title:'读点信号有波动',accent:'请钢灵一起看',line:'选中一段异常曲线，把读点和时间范围交给钢灵，结合采集记录分析变化。',image:'signal',notes:'公司版实机 · 模拟数据',focus:[44,22,54,66]},
 {id:'tag',chapter:3,seconds:7,label:'劭行  /  SHT1816-350',title:'电磁微声',accent:'认出每一只钢包',line:'把无源微声标识器装在钢包上。无需电池，经过读点就能为钢灵提供包号。',image:'tag',detail:'bao',figure:'350',unit:'℃',notes:'工作温度上限'},
 {id:'rail',chapter:3,seconds:8,label:'劭行  /  铁路铁包识别',title:'铁包接连经过',accent:'包号分别读出',line:'现场实拍中，标识器与定向天线配合，减少相邻车辆的包号串读。',image:'bao',notes:'金鼎钢铁 · 方大九江项目资料'},
 {id:'radar',chapter:3,seconds:6,label:'劭行  /  RFP-SX-500',title:'短脉冲雷达',accent:'定位移动的天车',line:'雷达连续测距，记录天车位置。把坐标与包号对上，钢灵就能沿着时间线还原吊运。',image:'radar',detail:'long',figure:'IP67',unit:'',notes:'防护等级'},
 {id:'bao',chapter:4,seconds:6,label:'上海 · 宝山  /  宝钢基地',title:'钢包身份识别',accent:'助力一键炼钢',line:'每只钢包装两枚微声标识器，为转炉区域提供可靠的包号记录。',image:'bao',figure:'39',unit:'只',notes:'转炉区域钢包'},
 {id:'zhan',chapter:4,seconds:6,label:'广东 · 湛江  /  湛江钢铁',title:'钢包放错位置',accent:'系统发现异常',line:'钢包识别和智慧调度系统接入 47 只钢包，帮助现场及时核对落包位置。',image:'zhan',figure:'3',unit:'次',notes:'项目发现错放异常'},
 {id:'long',chapter:4,seconds:6,label:'陕西 · 韩城  /  龙门钢铁',title:'天车定位',accent:'与钢包台账同步',line:'3 台天车、7 台雷达主机。每一次位置变化，都为钢包周转记录提供依据。',image:'long',figure:'8',unit:'cm',notes:'项目定位精度'},
 {id:'cheng',chapter:4,seconds:6,label:'江苏 · 江阴  /  兴澄特钢',title:'跟着铁水车',accent:'看清运的是哪只包',line:'将车架与铁包分别标识，过站时确认对应关系，追踪重包和空包。',image:'cheng',figure:'99.7',unit:'%',notes:'项目识别正确率'},
 {id:'copper',chapter:4,seconds:7,label:'江西 · 贵溪  /  江铜集团',title:'从钢铁到铜冶炼',accent:'追踪每只铜渣包',line:'在贵溪冶炼厂，渣包跟踪、缓冷控制与调度协同运行。',image:'copper',figure:'4',unit:'% 以上',notes:'项目冷却周期缩短'},
 {id:'hook',chapter:5,seconds:12,label:'未来展望  /  智能挂钩识别',title:'起吊之前',accent:'看清两侧挂点',line:'设想让司机同时核对两侧板钩和吊耳。一侧被挡住，就保留疑问，交由现场人员确认。',image:'',notes:'方案动画 · 无实时识别或设备控制'},
 {id:'metric',chapter:5,seconds:9,label:'天演境  /  天车仿真推演构想',title:'一钩三时',accent:'时间差在哪里？',line:'计划几点吊，实际几点吊，系统几点收到记录。把三个时刻放在一起，分清作业延迟和回证延迟。',image:'',notes:'概念命名 · 指标与数值均为示例'},
 {id:'future',chapter:5,seconds:10,label:'未来展望  /  数字驾驶舱',title:'让每一炉钢',accent:'都有迹可循',line:'下一步，期待把吊运、等待与能耗放在同一条时间线上。让多岗位智能体共同推演，把成本分析细化到班组和单炉。',image:'screen',notes:'驾驶舱参考画面 · 功能展望'},
 {id:'end',chapter:6,seconds:9,label:'冕锐科技  /  钢灵',title:'问一问钢灵',accent:'从哪件事开始？',line:'选择一个值班问题，回看钢灵的判断和依据。',image:'hero'}
]
/** 给进度条和章节跳转提供同一条以秒为单位的时间轴。 */
export const starts=shots.map((_,i)=>shots.slice(0,i).reduce((sum,s)=>sum+s.seconds,0))
export const duration=starts.at(-1)!+shots.at(-1)!.seconds
/** 统一引用包内图片，支持任意相对目录。 */
export function picture(name:string){ return media(name+(['shift','review'].includes(name)?'.png':'.webp')) }
/** 离线版将本地文件解析为内嵌素材，网页按需请求。 */
export function media(file:string){return (window as Window & {MR_FILES?:Record<string,string>}).MR_FILES?.[file] ?? './media/'+file}
