# 部署与配置

`Setup-Workbench.ps1 -Workspace <空目录> -InstallDependencies` 复制快照，并在 `video-template/` 执行 `npm ci --no-audit --no-fund`。已有项目不自动覆盖。

`Start-Workbench.ps1 -Workspace <目录> [-Port 4321] [-NodePath <node.exe>]` 隐藏窗口启动服务，日志写入 `.runtime/`，输出实际网址；端口冲突时另选端口，不停止其他进程。

## 可选的页面AI生成

复制工作目录 `.env.example` 为 `.env.local`，由用户在本机填写：

```text
VIDEO_AI_BASE_URL=https://your-provider.example/v1
VIDEO_AI_MODEL=your-model-id
VIDEO_AI_API_KEY=
```

接口须兼容Chat Completions；本地服务可以不填key。key只由服务端读取，不传到浏览器或保存进项目。可选 `VIDEO_BROWSER_EXECUTABLE` 指定Chrome/Edge。更改配置后重新启动相应服务，不停止别的工程。

不配置接口不影响模板预览、编辑、Codex直接制作项目和本地渲染。页面AI按钮会提示未配置，不再联系原WorkBuddy账号。

## 配音

默认使用Windows已安装的SAPI音色，`GET /api/voices` 查询实际数量。额外音色可准备含 `sherpa-onnx`、`numpy` 的Python环境，将 `VIDEO_KOKORO_PYTHON` 指向解释器，`VIDEO_KOKORO_MODEL_DIR` 指向已下载并核对许可的模型目录。所需模型文件与原来源记录见工作台 `third-party/kokoro/NOTICE.md`。技能包不下载或携带模型权重，不宣称新电脑已有105个音色。

## 排错

- 缺node/npm：安装Node.js或传入已有node路径。
- 缺依赖：在 `video-template/` 安装锁定依赖。
- 端口冲突：使用启动脚本输出的实际端口。
- AI未配置/401：核对用户自己的base URL、model和key，不输出密钥。
- 无配音：检查Windows语音包；Kokoro模型是可选依赖。
- 缺浏览器：设置 `VIDEO_BROWSER_EXECUTABLE`，或安装Chrome/Edge。
- 渲染失败：读对应 `/api/jobs/<id>` 的阶段与日志，保留源稿，不清空整个项目。

Remotion及化用组件的许可文本随包保存；分发和商业使用按实际所用版本的条款处理。
