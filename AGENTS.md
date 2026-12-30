# 项目协作规则

- 面向冕锐全体同事的产品宣传网页，兼顾手机竖屏和电脑演播。原 dev 分支保留作为首次导入基线。GitHub 私有仓库 Sa5uke-bit/mianrui-showcase，个人开发分支 mianrui-showcase/sasuke，目标分支 main。只推个人分支，合并由用户决定。不改兄弟目录原作。
- Windows、Node.js 26、Chrome。npm ci 后 npm run dev 预览，npm run verify 构建并验证。
- 交付前核对真实设备、产品实机、演练、展望边界。对照 [来源](reference.md) 检查品牌和出处。手机微信真机和电脑投影另行验收。
- 页面只使用随包静态数据，不接生产服务，不下发设备指令。跨年动画可单独关闭。新增函数按职责写中文注释。
- 需求与设计见 [大纲](docs/演示大纲.md)，进展见 [交接记录](HANDOFF.md)。Ubuntu 环境按 [部署说明](docs/Ubuntu部署.md) 验证。未经用户明确指示不得发布或群发。
