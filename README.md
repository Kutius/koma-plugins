# Koma Plugins

[Koma](https://github.com/Kutius/koma) 的官方插件目录与开发者 SDK。

Koma 主程序保持轻量纯净，不内嵌第三方或非核心插件源码；所有官方与社区插件均通过本仓库的 `registry.json` 或 GitHub 生态按需安装与更新。

## 官方插件列表

| 插件 | 槽位 | 权限模型 | 说明 |
| :--- | :--- | :--- | :--- |
| [AI 划词翻译](./plugins/koma-ai-translate) | `live_ocr.action`, `overlay.action` | 自定义 API 域名 · 加密密钥 | 调用任意 OpenAI 兼容或本地 Ollama 接口翻译 OCR / 划词文本 |
| [AI 识图解读](./plugins/koma-ai-vision) | `overlay.action` | 自定义 API 域名 · 加密密钥 | 多模态识图：总结截图、提取 Markdown 表格、识别 LaTeX 公式、解释报错 |
| [图床上传 (Webhook)](./plugins/koma-webhook-uploader) | `export.target`, `overlay.action` | 自定义上传域名 · 可选密钥 | 上传截图至兰空 / PicGo / 自建图床并自动复制链接或 Markdown |
| [OCR 排版整理](./plugins/koma-text-cleaner) | `live_ocr.action` | 零权限（纯离线） | 合并 OCR 断行、中英文加空格、一键提取链接与邮箱 |

## 如何安装

在 Koma 主窗口打开 **「扩展插件 → 发现」**：
- 直接点击官方插件卡片的 **「安装」** 即可一键安装（首次安装 JS 插件时 Koma 会自动按需下载轻量级 `koma-js-host` 沙箱引擎）。
- 在底部安装栏输入任意 `github:owner/repo`、`.zip` / `.koma.ts` 链接，或选择本地文件夹即可安装第三方/自研插件。

## 编写你自己的 Koma 插件

1. **单文件最快起步（`my-tool.koma.ts`）**：

```ts
// @koma {"name":"字数统计","slots":["live_ocr.action"],"description":"统计选中 OCR 文本字数"}
export function onLiveOCR(input: any) {
  const s = (input.selectedText || input.text || "").trim();
  return { toast: `共 ${s.length} 个字符` };
}
```

2. **标准目录插件（`manifest.json` + `main.ts`）**：
   - 可参考 `./plugins/` 目录下的官方插件与 `./sdk/koma-plugin.d.ts` 类型声明。
   - 若需要用户配置自定义 API 端点，只需在对应的 `settings` 字段添加 `"grants_network_host": true`，Koma 会自动仅放行用户亲手填写的域名，拒绝全局 `*` 通配。

3. **发布到 Koma 社区生态**：
   - **自动发现**：给你的 GitHub 仓库添加 Topic **`koma-plugin`**，即可自动出现在 Koma 的「发现 → 社区开源」列表中。
   - **进入官方精选**：向本仓库的 `registry.json` 提交 Pull Request。

## License

MIT
