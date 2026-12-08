import type { KomaContext, KomaInput, KomaResult } from "../../sdk/koma-plugin";

const PROMPTS: Record<string, string> = {
  "智能解读与总结": "请用简洁清晰的中文总结这张截图的核心内容与关键信息，结构化分点输出。",
  "提取表格 (Markdown)": "请精准提取截图中的所有表格数据，直接输出标准 Markdown 表格；若无表格则提取结构化列表。",
  "识别公式 (LaTeX)": "请精准识别截图中的数学或物理公式，输出规范的 LaTeX 代码（用 $$ 包裹块级公式），不添加多余废话。",
  "解释代码与报错": "请分析截图中的代码或终端报错信息，直接指出根因并给出可执行的修复建议。",
};

export async function onOverlayAction(input: KomaInput, ctx: KomaContext): Promise<KomaResult> {
  const pngPath = input.image?.pngPath;
  if (!pngPath) {
    return { toast: "当前调用没有可分析的截图" };
  }

  const endpoint = String(ctx.options.endpoint || "https://api.openai.com/v1/chat/completions").trim();
  const model = String(ctx.options.model || "gpt-4o-mini").trim();
  const mode = String(ctx.options.mode || "智能解读与总结").trim();
  const apiKey = String(ctx.secrets.apiKey || "").trim();
  const prompt = PROMPTS[mode] || PROMPTS["智能解读与总结"];

  const b64 = ctx.image.readBase64(pngPath);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: `data:image/png;base64,${b64}`,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 200);
    return { toast: `识图请求失败 (HTTP ${res.status}): ${detail}` };
  }

  const data = await res.json();
  const answer = String(data?.choices?.[0]?.message?.content || "").trim();
  if (!answer) {
    return { toast: "多模态接口返回为空，请检查模型是否支持视觉输入" };
  }

  const out: KomaResult = {
    card_title: `AI 识图 · ${mode}`,
    card_text: answer,
    toast: ctx.options.autoCopy ? "识图结果已复制" : "AI 识图完成",
  };
  if (ctx.options.autoCopy) {
    out.copy_text = answer;
  }
  return out;
}
