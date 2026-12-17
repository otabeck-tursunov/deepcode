// Tanlangan rasmni markazdan kvadrat qilib kesib, 256 px ga kichraytiradi (taxminan 10–30 KB)
export async function toAvatarDataUrl(file, size = 256) {
  if (!file.type.startsWith("image/")) throw new Error("Bu rasm fayli emas");
  if (file.size > 12 * 1024 * 1024) throw new Error("Rasm juda katta (12 MB gacha)");
  const bmp = await createImageBitmap(file).catch(() => { throw new Error("Rasmni o'qib bo'lmadi"); });
  const side = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas.getContext("2d").drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
  bmp.close?.();
  let url = canvas.toDataURL("image/webp", 0.85);
  if (!url.startsWith("data:image/webp")) url = canvas.toDataURL("image/jpeg", 0.88);
  return url;
}
