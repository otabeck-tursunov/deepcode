// Profil rasmi: klient 256 px ga kichraytirib JPEG/WebP/PNG sifatida yuboradi. Serverda yana tekshiriladi.
export const MAX_AVATAR_BYTES = 120_000;

function sniff(buf) {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 12 && buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

// "data:image/webp;base64,...." → { buffer, mime } yoki { error }
export function parseAvatar(dataUrl) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl));
  if (!m) return { error: "Rasm JPEG, PNG yoki WebP bo'lishi kerak" };
  const buffer = Buffer.from(m[2], "base64");
  if (buffer.length > MAX_AVATAR_BYTES) return { error: "Rasm juda katta (120 KB gacha)" };
  const mime = sniff(buffer);
  if (!mime) return { error: "Rasm fayli yaroqsiz" }; // fayl ichidagi haqiqiy format tekshiriladi
  if (mime !== `image/${m[1]}`) return { error: "Rasm turi mos kelmadi" };
  return { buffer, mime };
}
