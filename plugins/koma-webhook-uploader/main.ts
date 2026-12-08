import type { KomaContext, KomaInput, KomaResult } from "../../sdk/koma-plugin";

function pickPath(obj: any, dotPath: string): string {
  if (!obj || typeof obj !== "object") return "";
  const candidates = [dotPath, "data.links.url", "data.url", "url", "link"].filter(Boolean);
  for (const path of candidates) {
    let cur: any = obj;
    for (const seg of path.split(".")) {
      if (cur == null || typeof cur !== "object") {
        cur = undefined;
        break;
      }
      cur = cur[seg];
    }
    if (typeof cur === "string" && /^https?:\/\//i.test(cur.trim())) {
      return cur.trim();
    }
  }
  return "";
}

async function upload(input: KomaInput, ctx: KomaContext): Promise<KomaResult> {
  const pngPath = input.image?.pngPath;
  if (!pngPath) {
    return { toast: "当前调用没有可上传的截图" };
  }

  const uploadUrl = String(ctx.options.uploadUrl || "").trim();
  if (!uploadUrl) {
    return { toast: "请先在「扩展插件」页面配置上传地址" };
  }

  const fileField = String(ctx.options.fileField || "file").trim() || "file";
  const headerName = String(ctx.options.headerName || "Authorization").trim() || "Authorization";
  const authHeader = String(ctx.secrets.authHeader || "").trim();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (authHeader) {
    headers[headerName] = authHeader;
  }

  const res = ctx.http.multipart(uploadUrl, {
    fileField,
    filePath: pngPath,
    fileName: "koma-capture.png",
    headers,
  });

  if (res.status < 200 || res.status >= 300) {
    return { toast: `上传失败 (HTTP ${res.status}): ${String(res.body || "").slice(0, 140)}` };
  }

  let extracted = "";
  try {
    const parsed = JSON.parse(res.body);
    extracted = pickPath(parsed, String(ctx.options.urlJsonPath || "").trim());
  } catch {
    const trimmed = String(res.body || "").trim();
    if (/^https?:\/\//i.test(trimmed)) {
      extracted = trimmed;
    }
  }

  if (!extracted) {
    return {
      card_title: "图床上传完成（未匹配链接路径）",
      card_text: String(res.body || "").slice(0, 1200),
      toast: "上传成功，但未在响应中提取到 URL",
    };
  }

  const copyFormat = String(ctx.options.copyFormat || "Markdown");
  const copied = copyFormat === "Markdown" ? `![](${extracted})` : extracted;
  return {
    copy_text: copied,
    toast: copyFormat === "Markdown" ? "已上传并复制 Markdown 链接" : "已上传并复制图片链接",
  };
}

export const onExport = upload;
export const onOverlayAction = upload;
