import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { EditorView, keymap } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { javascript } from "@codemirror/lang-javascript";

// Ranglar CSS o'zgaruvchilardan olinadi, shuning uchun yorug'/qorong'i rejimda o'zi almashadi.
const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword], color: "var(--syn-kw)", fontWeight: "500" },
  { tag: [t.string, t.special(t.string)], color: "var(--syn-str)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--syn-num)" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--syn-com)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName))], color: "var(--syn-fn)" },
  { tag: [t.className, t.typeName], color: "var(--syn-type)" },
  { tag: t.operator, color: "var(--muted)" },
]);

const theme = EditorView.theme({
  "&": { backgroundColor: "var(--editor-bg)", color: "var(--ink)", border: "1px solid var(--line-strong)" },
  ".cm-content": { caretColor: "var(--brand-text)", padding: "10px 0" },
  ".cm-cursor": { borderLeftColor: "var(--brand-text)" },
  ".cm-gutters": { backgroundColor: "var(--editor-bg)", color: "var(--muted)", border: "none", opacity: ".8" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--ink) 5%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--ink)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "color-mix(in srgb, var(--brand) 28%, transparent)" },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--brand) 25%, transparent)", outline: "none" },
});

// Til o'zgarsa tashqaridan key={language} beriladi, muharrir qayta quriladi.
const CodeEditor = forwardRef(function CodeEditor({ value, language, onChange, minHeight }, ref) {
  const host = useRef(null);
  const view = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    view.current = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup, theme, syntaxHighlighting(highlight),
          keymap.of([indentWithTab]),
          language === "python" ? python() : javascript(),
          EditorView.updateListener.of((u) => u.docChanged && onChangeRef.current(u.state.doc.toString())),
          EditorView.contentAttributes.of({ autocapitalize: "off", autocorrect: "off", spellcheck: "false", "aria-label": "Kod muharriri" }),
        ],
      }),
    });
    return () => view.current.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useImperativeHandle(ref, () => ({
    insert(text) { const v = view.current; v.dispatch(v.state.replaceSelection(text)); v.focus(); },
    reset(text) { const v = view.current; v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: text } }); },
  }));

  return <div ref={host} className="h-full overflow-auto rounded-[10px]" style={{ minHeight: minHeight ?? 192 }} />;
});
export default CodeEditor;
