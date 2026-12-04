# RDK Camera AI 1.5.14

在 RDK Studio 导入包含 `plugin.json` 的目录并启用扩展即可同时使用日常相机调试与 180 分钟视觉 Workshop。

- **日常相机调试**：按 [相机操作技能](skills/rdk-camera-workshop/SKILL.md) 执行点亮、采流诊断、AI 看图调 ISP、恢复与验收。
- **视觉 Workshop（v0.8.1）**：调用 `vision_course_view` 打开可视化工作台，支持 10 参数线性域 ISP、2-Pass 自动诊断、Bayer RAW、7 场景离线标定与板端检测，详见 [WORKSHOP.md](WORKSHOP.md)。
- **连接自检**：`node mcp/setup.mjs doctor`（私有凭据仅存放于 `~/.config/rdk-camera-workshop/`）。
