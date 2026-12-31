# 素材与表述依据

2026-12-31 本地核对。官网为企业公开介绍，项目数据没有独立复核验收原件，不能外推其他工厂。所有图片、视频和代码在本地随包运行。本文中的网址只用于查证。

## 项目分布图

原有五个案例沿用下表官网资料。新增地点摘自内部《冕锐销售业绩汇总表（26.11）》Sheet1 的 B、C 列，行号对照如下。按地点合并展示业务，17 地仅为本次选取的示例，不能用来推算项目总数、客户总数或验收状态。匿名条目不推断客户，Sheet2 重列的资料不重复统计。原始表格不随包发布。

|地点|原表行号|地点|原表行号|
|---|---|---|---|
|营口|41|秦皇岛|43|
|邯郸|40|青岛|22、31、37|
|日照|23|南京|27、59|
|常州|55|芜湖|56|
|信阳|61|罗源|19|
|泉州|32|防城港|58|

新增地点使用[阿里云 DataV 地理工具](https://datav.aliyun.com/portal/school/atlas/area_selector)行政区划数据中的中心点，取小数点后两位。罗源按县中心，其余新增地点按市中心。图中线条指向地名标签，不表示物流线路。坐标随代码保存，运行时不联网。

内部预览底图取自 [DataV.GeoAtlas](https://help.aliyun.com/zh/datav/datav-7-0/user-guide/datav-geoatlas-widgets/) 的高德开放平台数据。[全国边界](https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json)含 34 个省级行政区及海域界线，南海附图复用全国数据。长三角叠加苏皖浙相关市界和江阴、宝山边界。接口路径为 `areas_v3/bound/` 下的 `320000_full.json`、`340000_full.json`、`330000_full.json`、`320281.json` 和 `310113.json`。

src/atlas.json 的 country 与 delta 由上述多边形各环按 src/atlas.ts 的 project 函数逐点投影，坐标保留两位小数，每环闭合为 SVG 路径。更新边界时保留区划代码、名称、全部岛屿及海域界线，复查项目定位和附图。地图仅用于内部预览，尚未确认对外宣传授权或办理地图审核。公开发布前应核对[源数据用途](https://datav.aliyun.com/portal/school/atlas/area_selector)和[地图使用要求](https://ghzyj.sh.gov.cn/hyxw/20230222/c97d40c87fc84a0f8cd414a6bf2b8fb9.html)，按需更换获授权底图并履行审核。

## 公司、产品和项目

|画面或文件|来源及口径|
|---|---|
|旧版公司介绍，当前主片已移除该镜头|[冕锐官网](https://www.szmianrui.com/)，规模沿用官网披露，未将合作客户数量当作钢铁厂数|
|硬件 tag.webp、radar.webp|官网 [SHT1816-350](https://www.szmianrui.com/product/sht1816-350) 的 tag_ceramic_1.jpg 和 [RFP-SX-500](https://www.szmianrui.com/product/rfp-sx-500) 的 reader_angle2.jpg。350℃ 是该标识器的工作温度上限，IP67 是该短脉冲雷达的防护等级|
|产品屏幕 map、monitor|[官网](https://www.szmianrui.com/) 的 cust_iron_dispatch_map.jpg、cust_steel_logistics.jpg。业务对应 [铁水智能调度](https://www.szmianrui.com/solutionshow-3.html)、[炼钢智能物流](https://www.szmianrui.com/solutionshow-2.html)|
|宝钢 bao|[宝钢基地](https://www.szmianrui.com/case/baosteel)，case_baosteel_converter.jpg，39 只钢包，每包两枚标识器|
|湛江 zhan|[湛江钢铁](https://www.szmianrui.com/case/zhanjiang)，case_zhanjiang.jpg，接入 47 只钢包，发现 3 次错放异常|
|龙门 long|[龙门钢铁](https://www.szmianrui.com/case/longmen)，case_longmen_dashboard.jpg，3 台天车、7 台雷达主机，项目定位精度 8cm|
|兴澄 cheng|[兴澄特钢](https://www.szmianrui.com/case/xingcheng)，tech_hot_metal_tracking.jpg，识别正确率 99.7%|
|贵溪 copper|[江铜贵溪](https://www.szmianrui.com/case/jiangxi-copper)，case_guixi_smelter.jpg，项目冷却周期缩短 4% 以上|
|铁路识别 rail.mp4、rail.jpg|[金鼎钢铁与方大九江案例背景](https://www.szmianrui.com/case/jinding)。本地素材库《金鼎九江_铁包包号防串读实测.mp4》自 4.8 秒截取 14 秒，转静音 H.264，主片用前 8 秒，无识别率承诺|

地图用行政区中心附近的点位示意项目所在地区，不标注厂址。城市经纬度参考 [宝山](https://zh.wikipedia.org/wiki/宝山区)、[湛江](https://zh.wikipedia.org/wiki/湛江市)、[韩城](https://zh.wikipedia.org/wiki/韩城市)、[江阴](https://zh.wikipedia.org/wiki/江阴市)、[贵溪](https://zh.wikipedia.org/wiki/贵溪市)。

## 岗位演练

- 主片首句“让每一炉钢都有自己的时间线”及按岗位问题展示产品的思路来自 [同事的网页](../PPT/钢灵产品展示片_证据化工作智能体.html)。问答卡片按[钢灵交流版讲稿](../钢灵网页演示/docs/演示讲稿.md)与演练记录重新编排，点击可看随包原图。卡片是演练摘要，无在线对话、交接签收或调度写入。
- 110 号包，炉次 B2-2623881。shift.png 取自原作 media/evidence/05c.png，review.png 取自 media/evidence/later.png。12 月 29 日 17:08:22 的查询只确认到 17:01:43 精炼进站。12 月 30 日回查补见前一天 17:25:34 精炼出站、17:31:42 上台、17:33:15 开浇。16:57:41 转炉吊离和实际起吊字段含义不同，后者仍待核。
- 108 号包提前 93 秒提醒及五次复核来自 watch，9 号天车停用 30 分钟、等待原车超窗 9 分 06 秒来自 stop。两项均为独立样本。各地项目成果只对应下列素材所述业务，不能据此推断当地已部署钢灵智能体。

## 共享素材和创作

- [共享素材索引](../../素材库/reference.md)。brand 来自企业 Logo 库“苏州冕锐_劭行Logo_透明裁剪”，logo 使用原演示 evidence/logo.png，对应“钢灵_STEELING_原图”。硬件和纯识别用劭行，含软件的展示用钢灵。历史项目实物和屏幕保留原画面，当前展示归类不追溯更改历史产品命名。
- chip 是 SAW 芯片封装实物，代表器件，不表示拆解当前特定型号。hall、heat 为钢厂场景图库照片，分别来自旧演示证据目录同名文件。动态入口封面复用 heat，叠加程序绘制的钢花和电路线条。hero 为既有 AI 天车与钢包示意，复用于片头、主片首镜和尾声，非客户现场。本轮无新增 AI 生图。
- iron、logistics 分别为素材库的 SteelMind_铁钢界面首页与简报入口、炼钢物流跟踪系统_首页与问钢灵；signal 为电磁微声平台_钢灵信号趋势与Python分析，来自公司版模拟库演练。screen 为智能调度孪生大屏，仅作驾驶舱参考。
- [旧演示出处](../钢灵网页演示/reference.md) 和 [大纲](../钢灵网页演示/docs/演示大纲.md)。answer、stop、watch、route 依次用 evidence/iron.png、liveStop.png、10.png、route.png。9 号天车试算与 108 号包历史复核、110 号包演练分别展示，不拼成同一生产事件。lift、transit、fallback、lower 用 step4 至 step7 解释吊运过程。
- [同事 PPT.zip](../PPT.zip) 中 PPT/assets/factory-overall.glb 原装配压缩为 workshop.bin，展示时简化屋顶和墙体并对桥式天车作示意运动。挂钩三工况参考 41 页汇报的第 21–26 页和配套网页，以原创 SVG 重画。没有接入视频识别，不能用作起吊许可。
- [公司介绍的钢灵方向](https://www.szmianrui.com/gangling.html)、[钢灵新词与行业用语表](../钢灵新词与行业用语表.xlsx)、[产品定位稿](../钢灵产品定位与钢厂场景讲解稿.md)。词条 42、43、12、67、55、68、75、79、15 对应认知流、组织、协查、双迹、复核、接收、三时、时差和单炉追溯。“为钢铁生产赋予新灵魂”取词条 44。群内建议的仿真名称与作业率、推演可行率按候选概念呈现，14:30 为示例。冶金认知流为产品方法，不作学界公认物理流宣称。
- rise.mp3 为本轮使用 Sound 生成的 80 秒原创无歌词器乐，经淡入淡出和 MP3 压缩，默认尝试循环播放。浏览器拦截有声播放时停在动态封面，点按后配乐与画面从头播放，主动静音后不会自行开启。原始文件只存本机 output/sound。片头钢花、脉冲和字幕为程序动画。
