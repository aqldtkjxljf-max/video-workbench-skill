# 实现地图

- `viewer.html`、`scene-editor.js`：制作、草稿恢复和分镜参数。
- `template-library.js`、`template-groups.mjs`、`template-store.mjs`：主模板与版本。本快照保留七个主模板的最新快照，ID稳定，不携带原历史版本。
- `template-previews.js`、`video-template/public/template-previews/manifest.json`：七条10秒样片、封面和风格说明。选择预览不覆盖当前场景。
- `style-motion-catalog.mjs`、`chronicle-motions.mjs`：动效目录、语义选择与星河纪事的数值处理。
- `visual-style.mjs`：字体、配色、材质。`visual-director.mjs`、`visual-grammar.mjs`：从原文生成对象、关系、时点、构图和重复检查。
- `production-template.mjs`：保留新文稿，清除旧指定和视觉绑定，再应用模板。
- `video-template/src/StyleMotion.tsx`、`ChronicleMotion.tsx`、`DirectedStoryboard.tsx`、`DirectedInformation.tsx`：真实画面与运动，不能只改目录名称。
- `server.mjs`、`render-jobs.mjs`、`render-worker.mjs`、`video-template/make.mjs`：服务、队列及逐帧导出。
- `narration-timeline.mjs`、`speech-service.mjs`、`kokoro-service.mjs`：配音、字幕和音色。
- `export-quality.mjs`：尺寸、帧率、帧数、时长、音轨及完整解码。
- `ai-relay.mjs`、`cloud.js`：技能快照的可配置AI适配，不保留原WorkBuddy账号绑定。

## 修改后验证

动效检查早、中、晚阶段及横竖屏实际渲染；文稿、字幕、配音一致；换模板不覆盖当前项目。接口可用本地模拟服务验证，无须真实密钥。

数值图表只使用文稿已有、单位可比的值；无数据时退回文字或关系示意。年差只由已有年份计算。模板风格稳定，几何与内容依话题变化。

更新技能时，不打入用户原片、账号、私有目录、已导入项目和测试成片；保留工作目录里的用户数据。
