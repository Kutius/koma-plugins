import type { KomaContext, KomaInput, KomaResult } from "../../sdk/koma-plugin";

async function translate(input: KomaInput, ctx: KomaContext): Promise<KomaResult> {
  const source = (input.selectedText || input.text || "").trim();
  if (!source) {
    return { toast: "未选中或未识别到可翻译的文本" };
  }

  const endpoint = String(ctx.options.endpoint || "https://api.openai.com/v1/chat/completions").trim();
  const model = String(ctx.options.model || "gpt-4o-mini").trim();
  const targetLang = String(ctx.options.targetLang || "简体中文").trim();
  const apiKey = String(ctx.secrets.apiKey || "").trim();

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
          role: "system",
          content: `你是一位专业、克制的翻译助手。请将用户输入精准自然地翻译为${targetLang}，保留专有名词、代码标识符和原有段落结构，只输出译文本身，不要添加解释。`,
        },
        { role: "user", content: source },
      ],
    }),
  });

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 200);
    return { toast: `翻译请求失败 (HTTP ${res.status}): ${detail}` };
  }

  const data = await res.json();
  const translated = String(data?.choices?.[0]?.message?.content || "").trim();
  if (!translated) {
    return { toast: "接口返回为空，请检查模型名称与接口格式" };
  }

  const out: KomaResult = {
    card_title: `译文 · ${targetLang}`,
    card_text: translated,
    toast: ctx.options.autoCopy ? "译文已复制到剪贴板" : "翻译完成",
  };
  if (ctx.options.autoCopy) {
    out.copy_text = translated;
  }
  return out;
}

export const onLiveOCR = translate;
export const onOverlayAction = translate;
