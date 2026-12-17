import { useMemo } from "react";
import qrcode from "qrcode-generator";

// QR kod oddiy SVG sifatida chiziladi (innerHTML ishlatilmaydi). Doim qora-oq: qorong'i rejimda ham skanerlanadi.
export default function QrCode({ value, size = 192, label = "QR kod" }) {
  const { count, d } = useMemo(() => {
    const qr = qrcode(0, "M");   // 0 — hajmga qarab avtomatik versiya
    qr.addData(value);
    qr.make();
    const n = qr.getModuleCount();
    let path = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    return { count: n, d: path };
  }, [value]);
  const quiet = 4; // standart bo'sh chegara
  const total = count + quiet * 2;
  return (
    <svg width={size} height={size} viewBox={`${-quiet} ${-quiet} ${total} ${total}`} role="img" aria-label={`${label}: ${value}`} shapeRendering="crispEdges" className="rounded-lg">
      <rect x={-quiet} y={-quiet} width={total} height={total} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}
