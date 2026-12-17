const SYMBOLS = ["\t", "(", ")", "[", "]", "{", "}", ":", "=", '"', "'"];
// Telefonda klaviatura ustidagi belgilar qatori
export default function SymbolBar({ onInsert }) {
  return (
    <div className="-mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1 pb-1 md:hidden" role="toolbar" aria-label="Belgilar">
      {SYMBOLS.map((s) => (
        <button key={s} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onInsert(s)}
          className="min-h-11 min-w-11 rounded-lg border border-line-strong bg-surface px-2 font-mono text-[15px] font-medium shadow-card active:bg-sunken">
          {s === "\t" ? "Tab" : s}
        </button>
      ))}
    </div>
  );
}
