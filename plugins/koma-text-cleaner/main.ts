import type { KomaContext, KomaInput, KomaResult } from "../../sdk/koma-plugin";

function addCJKSpacing(s: string): string {
  return s
    .replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, "$1 $2")
    .replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, "$1 $2");
}

function smartJoinLines(raw: string): string {
  const lines = raw.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim());
  const paras: string[] = [];
  let cur = "";
  for (const line of lines) {
    if (!line) {
      if (cur) {
        paras.push(cur);
        cur = "";
      }
      continue;
    }
    if (!cur) {
      cur = line;
      continue;
    }
    const prevEndsCJK = /[\u4e00-\u9fff，。！？；：、）】》」]$/.test(cur);
    const nextStartsCJK = /^[\u4e00-\u9fff（【《「]/.test(line);
    const prevEndsSentence = /[。！？!?.:：;；]$/.test(cur);
    if (prevEndsSentence && line.length > 2) {
      paras.push(cur);
      cur = line;
    } else if (prevEndsCJK && nextStartsCJK) {
      cur += line;
    } else {
      cur += " " + line;
    }
  }
  if (cur) paras.push(cur);
  return paras.join("\n\n");
}

export function onLiveOCR(input: KomaInput, ctx: KomaContext): KomaResult {
  const raw = (input.selectedText || input.text || "").trim();
  if (!raw) {
    return { toast: "没有可整理的文本" };
  }

  const mode = String(ctx.options.mode || "智能排版");
  if (mode === "提取链接与邮箱") {
    const matches = raw.match(/(?:https?:\/\/[^\s"'<>）)]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g) || [];
    const unique = Array.from(new Set(matches));
    if (unique.length === 0) {
      return { toast: "未在文本中找到链接或邮箱" };
    }
    const outText = unique.join("\n");
    return {
      copy_text: outText,
      card_title: `提取结果 (${unique.length} 项)`,
      card_text: outText,
      toast: `已提取并复制 ${unique.length} 条链接/邮箱`,
    };
  }

  let cleaned = mode === "合并为单段"
    ? raw.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean).join(" ")
    : smartJoinLines(raw);

  cleaned = cleaned.replace(/[ \t]{2,}/g, " ").trim();
  if (ctx.options.cjkSpacing !== false) {
    cleaned = addCJKSpacing(cleaned);
  }

  return {
    copy_text: cleaned,
    card_title: `OCR 排版整理 · ${mode}`,
    card_text: cleaned,
    toast: "整理完成并已复制到剪贴板",
  };
}
