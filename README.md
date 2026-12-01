# 视频工作台 · Video Workbench Skill

把一个主题或一份文稿，制作成具有统一视觉风格的知识短片。包含可安装的 Codex skill、Windows 本地工作台、七套主模板和每套10秒实际渲染预览。

[下载 Skill 安装包](../../releases/latest) · [技能入口](SKILL.md) · [配置说明](references/setup.md) · [制作流程](references/workflow.md)

## 先看风格

下方封面对应工作台里的10秒短片。点击“播放10秒”打开视频；工作台内也可直接播放、比较并选用。

| 风格 | 动效数 | 画面方向与预览 |
| --- | ---: | --- |
| **星河纪事** | 30 | 深蓝星空 · 年代叙事 · 点阵文字与空间网络<br>[![星河纪事](assets/workbench/video-template/public/template-previews/5fb81136-6906-4fc1-bf59-0a1ec5302fbf.jpg)](assets/workbench/video-template/public/template-previews/5fb81136-6906-4fc1-bf59-0a1ec5302fbf.mp4)<br>[播放10秒](assets/workbench/video-template/public/template-previews/5fb81136-6906-4fc1-bf59-0a1ec5302fbf.mp4) |
| **字有锋芒** | 30 | 黑底大字 · 词语接力与快节奏文字运动<br>[![字有锋芒](assets/workbench/video-template/public/template-previews/1d85d938-7b61-43a4-973e-35fab2f4a017.jpg)](assets/workbench/video-template/public/template-previews/1d85d938-7b61-43a4-973e-35fab2f4a017.mp4)<br>[播放10秒](assets/workbench/video-template/public/template-previews/1d85d938-7b61-43a4-973e-35fab2f4a017.mp4) |
| **纸上知行** | 30 | 米白纸面 · 翻页、折角与手绘便签<br>[![纸上知行](assets/workbench/video-template/public/template-previews/64da6e00-1adb-4a0d-b615-024ccc4b7835.jpg)](assets/workbench/video-template/public/template-previews/64da6e00-1adb-4a0d-b615-024ccc4b7835.mp4)<br>[播放10秒](assets/workbench/video-template/public/template-previews/64da6e00-1adb-4a0d-b615-024ccc4b7835.mp4) |
| **星尘万象** | 30 | 深蓝星尘 · 光束、编码与信息流<br>[![星尘万象](assets/workbench/video-template/public/template-previews/9a940708-2116-4457-83a7-c6786ce7b2bd.jpg)](assets/workbench/video-template/public/template-previews/9a940708-2116-4457-83a7-c6786ce7b2bd.mp4)<br>[播放10秒](assets/workbench/video-template/public/template-previews/9a940708-2116-4457-83a7-c6786ce7b2bd.mp4) |
| **鎏光生长** | 30 | 暖黑金光 · 宋体留白 · 积累与转折<br>[![鎏光生长](assets/workbench/video-template/public/template-previews/fbc58d04-99a5-4e8e-ba30-dc779bb118b7.jpg)](assets/workbench/video-template/public/template-previews/fbc58d04-99a5-4e8e-ba30-dc779bb118b7.mp4)<br>[播放10秒](assets/workbench/video-template/public/template-previews/fbc58d04-99a5-4e8e-ba30-dc779bb118b7.mp4) |
| **弦外之理** | 30 | 黑底琥珀 · 波形、旋转与结构图解<br>[![弦外之理](assets/workbench/video-template/public/template-previews/0cb89cd0-ee05-4cf1-92f7-48c15ce29418.jpg)](assets/workbench/video-template/public/template-previews/0cb89cd0-ee05-4cf1-92f7-48c15ce29418.mp4)<br>[播放10秒](assets/workbench/video-template/public/template-previews/0cb89cd0-ee05-4cf1-92f7-48c15ce29418.mp4) |
| **知微见著** | 50 | 深色蓝白 · 分层卡片、流程与关系讲解<br>[![知微见著](assets/workbench/video-template/public/template-previews/2993cff7-7d9d-4178-abac-e6c036400adc.jpg)](assets/workbench/video-template/public/template-previews/2993cff7-7d9d-4178-abac-e6c036400adc.mp4)<br>[播放10秒](assets/workbench/video-template/public/template-previews/2993cff7-7d9d-4178-abac-e6c036400adc.mp4) |

## 能做什么

- 根据文稿语义自动选择动效；内部动效可展开，分镜里也可单独指定。
- 七套主模板共230个动效配方/机制，内容、对象数量和时序随话题变化。
- 横屏、竖屏、方形画幅；可编辑的文字、图层、转场和场景时长。
- Windows系统配音、分句字幕、可选本地Kokoro音色。
- 本地渲染MP4，导出字幕、项目及验收报告；有配音时附音频。
- 可配置自己的兼容Chat Completions接口，也可让Codex直接撰稿后渲染。

“30个动效”表示可用选择，正式出片按内容编排，不把30个效果机械塞进每条视频。曲线、网络等机制示意不冒充实测数据。

## 安装为 Codex skill

从 Releases 下载ZIP，解压后将 `video-workbench` 文件夹放入：

```text
~/.codex/skills/video-workbench/
```

也可以在PowerShell克隆：

```powershell
git clone https://github.com/aqldtkjxljf-max/video-workbench-skill.git "$env:USERPROFILE/.codex/skills/video-workbench"
```

然后在Codex里说：

> 使用 $video-workbench 启动工作台，先让我看模板预览，再制作一条知识视频。

## 首次部署

基础环境：**Windows、Node.js 22以上、npm、Chrome或Edge**。包内不含运行依赖和模型权重，首次需联网安装npm依赖。

在技能目录中运行：

```powershell
./scripts/Setup-Workbench.ps1 -Workspace "$env:USERPROFILE/VideoWorkbench" -InstallDependencies
./scripts/Start-Workbench.ps1 -Workspace "$env:USERPROFILE/VideoWorkbench"
```

启动脚本打印实际地址，默认从 `http://127.0.0.1:4321/viewer.html` 开始；端口占用时另选端口，不停止其他项目。已有工作台不会被快照自动覆盖。

## AI 与配音配置

页面AI是可选功能。把工作目录 `.env.example` 复制为 `.env.local`，填写自己的服务：

```dotenv
VIDEO_AI_BASE_URL=https://your-provider.example/v1
VIDEO_AI_MODEL=your-model-id
VIDEO_AI_API_KEY=
```

密钥由本机服务读取，不随项目公开。未配置时，模板预览、编辑、Codex直接制作及本地渲染仍可用。Windows音色数量以实际机器为准；额外Kokoro音色需另装模型，详见[配置说明](references/setup.md)。

## 不包含什么

不包含API密钥、WorkBuddy账号绑定、用户原视频、上传素材、历史草稿/成片、node_modules、Python环境或语音模型。此版本完整流程以Windows为支持平台；macOS/Linux需要适配语音与FFmpeg路径。

## 验证与限制

已在Windows隔离副本验证启动、模板读取、可配置AI适配及1080p短片导出，导出通过尺寸、帧率、帧数和完整解码检查。预览均为10秒、30fps。字幕当前按实际合成短句对齐，不是WhisperX字级强制对齐。

## 许可

本项目原创代码与技能说明采用 [MIT](LICENSE)。第三方和化用部分保留原许可，尤其Remotion适用自己的许可条件；不把整个依赖链统一标为MIT。见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
