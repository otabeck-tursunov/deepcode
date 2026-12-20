// Yangi yil bezaklari. Ranglar mavjud tizimdan, bosishga xalaqit bermaydi.
const LIGHTS = ["bg-ok-text", "bg-warn-text", "bg-info-text", "bg-bad-text"];

// Sarlavha ostidagi chiroqchalar
export function Garland() {
  return (
    <div aria-hidden="true" className="garland pointer-events-none absolute inset-x-0 top-full flex justify-between overflow-hidden px-2">
      {Array.from({ length: 36 }, (_, i) => <span key={i} className={`h-2 w-1.5 shrink-0 rounded-b-full ${LIGHTS[i % 4]} ${i % 3 ? "max-sm:hidden" : ""}`} style={{ animationDelay: `${(i % 4) * 0.45}s`, marginTop: i % 2 ? 3 : 0 }} />)}
    </div>
  );
}

// Logotip ustidagi qalpoqcha
export function Hat() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 20" className="pointer-events-none absolute -top-2 -left-2 w-5 -rotate-[24deg]">
      <path d="M3 15C5 7 10 2 16 3c3 .5 5 2.500 5.500 5L17 8c1 2 2 4.500 2 7z" fill="#e11d48" />
      <rect x="1" y="13.500" width="20" height="5" rx="2.500" fill="#fff" stroke="#cdd4de" strokeWidth=".6" />
      <circle cx="21" cy="9.500" r="2.800" fill="#fff" stroke="#cdd4de" strokeWidth=".6" />
    </svg>
  );
}

// Yengil qor. O'rinlar indeksdan hisoblanadi: har renderda bir xil, sakrab ketmaydi.
export function Snow() {
  return (
    <div aria-hidden="true" className="snow pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {Array.from({ length: 28 }, (_, i) => (
        <span key={i} style={{ left: `${(i * 37) % 100}%`, width: 3 + (i % 3) * 1.5, height: 3 + (i % 3) * 1.5, animationDuration: `${11 + (i % 7) * 2}s`, animationDelay: `-${(i * 1.7) % 19}s` }} />
      ))}
    </div>
  );
}

export function Greeting({ year }) {
  return (
    <p className="mx-auto mb-4 flex max-w-2xl items-center gap-2 rounded-xl border border-line bg-brand-soft px-4 py-2.5 text-sm font-medium text-brand-text">
      <span aria-hidden="true">🎄</span>Yangi {year}-yilingiz bilan! Yangi yilda yangi bilimlar tilaymiz.
    </p>
  );
}
