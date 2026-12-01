---
name: video-workbench
description: 启动和使用本地视频工作台，将主题或文稿制作成带动效、字幕和可选配音的知识视频；分析参考片、扩展可换题模板或维护工作台时使用。包含Windows源码、七套主模板及每套10秒预览。
---

# 视频工作台

源码快照位于 `assets/workbench/`。七套主模板：星河纪事、鎏光生长、弦外之理、星尘万象、纸上知行、字有锋芒（各30个风格动效），以及知微见著（50个动效）。选择区提供每套10秒实际渲染预览。

## 确定工作目录

用户指定现有项目时，检查其 `server.mjs`、`video-template/package.json` 和 `data/templates/`，沿用该项目，不用快照覆盖用户模板、草稿或成片。新部署使用用户指定的空目录；未指定时可用用户目录下的 `VideoWorkbench`。

从技能目录运行：

```powershell
& ./scripts/Setup-Workbench.ps1 -Workspace 'C:/VideoWorkbench' -InstallDependencies
& ./scripts/Start-Workbench.ps1 -Workspace 'C:/VideoWorkbench'
```

基础环境为Windows、Node.js 22以上、npm及Chrome/Edge。首次安装锁定的npm依赖；技能包不携带 `node_modules` 或语音模型。启动脚本打印实际网址，端口占用时另选端口，不停止其他服务。部署和AI/配音配置见 [references/setup.md](references/setup.md)。

## 制作视频

- 先展示模板预览或「浏览全部风格」，供用户选择。预览不加载示例分镜，不覆盖当前项目。
- 已配置用户自己的兼容Chat Completions接口时，可在页面填写主题生成。没有接口时，Codex可直接撰稿、拆分镜并写结构化项目，无须先申请另一份API key。
- 将源稿写成UTF-8 JSON，至少含 `title` 和 `scenes:[{text,duration}]`。通过 `scripts/create-project.mjs` 应用模板，使用 `scripts/workbench-api.mjs` 提交渲染并跟踪到完成。格式及命令见 [references/workflow.md](references/workflow.md)。
- 配音前先确定文稿；改文字后重新合成相应配音，按实际音频更新时长和字幕。Windows系统音色可用，额外Kokoro音色需另装模型。当前短句对齐不等于WhisperX字级强制对齐。

完成后检查实际导出文件，交付MP4的绝对路径和工作台下载入口；有字幕、音频或项目文件时一起说明。不要把入队成功当作出片完成。

## 模板扩展与维护

观察参考片全程的配色、字体、构图及运动顺序，提炼风格，再根据新文稿安排内容。模板不是固定镜头循环；无相关内容时不塞入棋盘、波形或历史年表。年份、数值和引文来自文稿或核对的来源，不把原片数据照搬成新话题的事实。

每种风格只占一个主模板，内部动效展开查看，并附可播放的10秒样片。新增动效要实现真实几何与运动，接入自动选择和分镜手动选择，不能只增加名称。修改实现时读 [references/architecture.md](references/architecture.md)。

本包不含原机器路径、WorkBuddy账号配置、API密钥、个人原视频、上传素材、历史草稿或历史成片。内含视频均为生成的风格预览；只支持Windows完整流程，其他系统需适配配音和FFmpeg路径。依赖及化用代码的许可文本见 `assets/workbench/third-party/`。
