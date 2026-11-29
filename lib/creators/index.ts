const JPEG = [0xff, 0xd8, 0xff];
const PDF = [0x25, 0x50, 0x44, 0x46];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function hasPrefix(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;
  return signature.every((byte, index) => bytes[index] === byte);
}

function isWebp(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  const riff = String.fromCharCode(bytes[0]!, bytes[1]!, bytes[2]!, bytes[3]!);
  const webp = String.fromCharCode(bytes[8]!, bytes[9]!, bytes[10]!, bytes[11]!);
  return riff === "RIFF" && webp === "WEBP";
}

/** SVG uploads are served from the shop origin, so active content is rejected before storage. */
function isSafeSvg(bytes: Uint8Array): boolean {
  const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes).replace(/^\uFEFF/, "");
  const start = text.trimStart();
  if (!start.startsWith("<") || !/<svg[\s>]/i.test(text)) return false;
  if (/<script\b/i.test(text)) return false;
  if (/javascript\s*:/i.test(text)) return false;
  if (/<(?:embed|foreignObject|iframe|object)\b/i.test(text)) return false;
  if (/<!ENTITY/i.test(text)) return false;
  if (/\son[a-z]+\s*=/i.test(text)) return false;
  return true;
}

/** Confirms the bytes match the declared MIME type. `file.type` alone is attacker-controlled. */
export async function fileMatchesDeclaredType(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  switch (file.type) {
    case "application/pdf":
      return hasPrefix(bytes, PDF);
    case "image/jpeg":
      return hasPrefix(bytes, JPEG);
    case "image/png":
      return hasPrefix(bytes, PNG);
    case "image/svg+xml":
      return isSafeSvg(bytes);
    case "image/webp":
      return isWebp(bytes);
    default:
      return false;
  }
}
