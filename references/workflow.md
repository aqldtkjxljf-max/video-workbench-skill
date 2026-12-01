# 用Codex直接制作

先写逻辑清楚的稿件，再按关系、步骤拆场景。涉及需核对的事实时做相应查证。

```json
{"title":"整理，让查找更容易","ratio":"16:9","scenes":[
 {"text":"怎样让资料更容易查找？","duration":3},
 {"text":"先记录标题，再按主题分类。","duration":4},
 {"text":"如果标签不符，先检查分类，再调整标签。","duration":5},
 {"text":"整理是为了下一次使用。","duration":3}
]}
```

从技能目录运行，使用实际绝对路径和启动端口：

```powershell
node ./scripts/create-project.mjs --workspace C:/VideoWorkbench --input C:/draft.json --output C:/project.json --template 纸上知行
node ./scripts/workbench-api.mjs templates --url http://127.0.0.1:4321
node ./scripts/workbench-api.mjs render --url http://127.0.0.1:4321 --content C:/project.json --wait
```

`render --wait` 只提交一次，并跟踪自己的任务到完成；失败时输出具体状态并退出。`status --id <任务ID>` 可单独跟踪。

真实校验规则在工作台 `video-content.mjs`：普通场景含 `text`、`.6–60` 秒的 `duration`；画幅支持 `16:9`、`9:16`、`1:1`。`visual` 是派生数据，不手写；用 `directVisuals()` 计算，再用 `renderSource()` 发送源稿。指定动效可从该模板 `motionPack.recipes` 取ID，填写场景 `motionRecipe`；换题或换模板时先清除旧指定。

## 配音与字幕

`GET /api/voices` 查询音色。`POST /api/narration` 请求体为 `{texts:[场景文字...],voice:实际音色名,rate:0,alignCaptions:true}`。将结果交给 `narration-timeline.mjs` 的 `applyNarrationResult(content,result)`，再校验渲染。字幕拼接后须与文稿一致，场景时长覆盖音频。短句对齐不描述为字级对齐。

## 交付

等待任务 `done`，读取 `output`，核对工作目录 `video-template/out/`。交付实际MP4、可用下载链接，以及已生成的SRT、项目JSON、验收报告；有配音时交付音频。不要将测试旁白或旧主题音轨用于新稿。
