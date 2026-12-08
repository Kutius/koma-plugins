// Koma Plugin SDK Type Definitions (Host API ^1.0)
// Drop this file into your plugin project for full TypeScript autocomplete.

export type KomaSlot =
  | "overlay.action"
  | "live_ocr.action"
  | "export.target"
  | "image.processor"
  | "redact.detector"
  | "capture.mode";

export interface KomaImageInput {
  pngPath?: string;
  png_path?: string;
  shm_name?: string;
  width: number;
  height: number;
  stride: number;
}

export interface KomaInput {
  plugin_id: string;
  slot: KomaSlot;
  text?: string;
  selectedText?: string;
  selected_text?: string;
  locale: string;
  image?: KomaImageInput;
}

export interface KomaMultipartOptions {
  fileField?: string;
  filePath: string;
  fileName?: string;
  fields?: Record<string, string>;
  headers?: Record<string, string>;
}

export interface KomaMultipartResponse {
  status: number;
  body: string;
}

export interface KomaContext {
  pluginId: string;
  slot: KomaSlot;
  locale: string;
  /** Non-secret settings configured by the user in Koma's Plugins workspace. */
  options: Record<string, any>;
  /** DPAPI-decrypted secrets declared in manifest.permissions.secrets. */
  secrets: Record<string, string>;
  http: {
    multipart(url: string, opts: KomaMultipartOptions): KomaMultipartResponse;
  };
  image: {
    /** Reads the current capture PNG (sandboxed to the active capture only) as Base64. */
    readBase64(pngPath: string): string;
  };
  /** Explicitly rejects the operation (fail-closed for redact.detector). */
  reject(reason: string): never;
}

export interface KomaRedactionBox {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

export interface KomaResult {
  toast?: string;
  copy_text?: string;
  copy_image_path?: string;
  replace_image_path?: string;
  open_url?: string;
  card_title?: string;
  card_text?: string;
  redactions?: KomaRedactionBox[];
}
