"use client";

import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import {
  bracketMatching,
  defaultHighlightStyle,
  foldGutter,
  foldKeymap,
  syntaxHighlighting,
} from "@codemirror/language";
import { forceLinting, linter, lintGutter, lintKeymap, type Diagnostic } from "@codemirror/lint";
import { json } from "@codemirror/lang-json";
import { yaml } from "@codemirror/lang-yaml";
import { StreamLanguage } from "@codemirror/language";
import { go } from "@codemirror/legacy-modes/mode/go";
import { javascript } from "@codemirror/legacy-modes/mode/javascript";
import { python } from "@codemirror/legacy-modes/mode/python";
import { oneDark } from "@codemirror/theme-one-dark";
import { Compartment, EditorState, StateEffect, StateField } from "@codemirror/state";
import {
  Decoration,
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  type DecorationSet,
} from "@codemirror/view";
import { useEffect, useRef } from "react";
import type { JsonError } from "@/lib/json/format";

export type EditorLanguage = "json" | "yaml" | "javascript" | "python" | "go" | "plain";

export interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  dark?: boolean;
  error?: JsonError | null;
  language?: EditorLanguage;
  ariaLabel: string;
  onViewReady?: (view: EditorView) => void;
}

function languageExtension(language: EditorLanguage) {
  switch (language) {
    case "yaml":
      return yaml();
    case "javascript":
      return StreamLanguage.define(javascript);
    case "python":
      return StreamLanguage.define(python);
    case "go":
      return StreamLanguage.define(go);
    case "plain":
      return [];
    default:
      return json();
  }
}

const setErrorRange = StateEffect.define<JsonError | null>();

const errorHighlightField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(decorations, tr) {
    let next = decorations.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setErrorRange)) {
        const err = effect.value;
        if (!err || err.offset > tr.state.doc.length) {
          next = Decoration.none;
        } else {
          const from = Math.max(0, Math.min(err.offset, tr.state.doc.length));
          const to = Math.max(from + 1, Math.min(from + err.length, tr.state.doc.length));
          next = Decoration.set([Decoration.mark({ class: "cm-json-error" }).range(from, to)]);
        }
      }
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const lightEditorTheme = EditorView.theme({
  "&": {
    backgroundColor: "#ffffff",
    color: "#0f172a",
  },
  ".cm-gutters": {
    backgroundColor: "#f8fafc",
    color: "#64748b",
  },
  ".cm-activeLine": {
    backgroundColor: "#f1f5f980",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "#f1f5f9",
    color: "#0f172a",
  },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
    backgroundColor: "#c7d2fe !important",
  },
  ".cm-cursor": {
    borderLeftColor: "#4f46e5",
  },
});

export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  dark = false,
  error = null,
  language = "json",
  ariaLabel,
  onViewReady,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartment = useRef(new Compartment());
  const readOnlyCompartment = useRef(new Compartment());
  const currentErrorRef = useRef<JsonError | null>(error);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current) return;

    const lintExtension = linter((view): Diagnostic[] => {
      const currentError = currentErrorRef.current;
      if (!currentError || currentError.offset > view.state.doc.length) return [];
      const from = Math.min(currentError.offset, view.state.doc.length);
      const to = Math.max(from + 1, Math.min(from + currentError.length, view.state.doc.length));
      return [
        {
          from,
          to,
          severity: "error",
          message: `${currentError.message} (Line ${currentError.line}, Col ${currentError.column})`,
        },
      ];
    });

    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          foldGutter(),
          drawSelection(),
          history(),
          bracketMatching(),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          errorHighlightField,
          themeCompartment.current.of(dark ? oneDark : lightEditorTheme),
          lintExtension,
          lintGutter(),
          readOnlyCompartment.current.of(EditorState.readOnly.of(readOnly)),
          languageExtension(language),
          keymap.of([...defaultKeymap, ...historyKeymap, ...foldKeymap, ...lintKeymap, indentWithTab]),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ "aria-label": ariaLabel }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current?.(update.state.doc.toString());
            }
          }),
        ],
      }),
      parent: containerRef.current,
    });

    viewRef.current = view;
    onViewReady?.(view);

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
        selection: { anchor: Math.min(view.state.selection.main.head, value.length) },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        themeCompartment.current.reconfigure(dark ? oneDark : lightEditorTheme),
        readOnlyCompartment.current.reconfigure(EditorState.readOnly.of(readOnly)),
      ],
    });
  }, [dark, readOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    currentErrorRef.current = error;
    view.dispatch({ effects: setErrorRange.of(error) });
    forceLinting(view);
    if (error) {
      const pos = Math.min(error.offset, view.state.doc.length);
      view.dispatch({
        selection: { anchor: pos },
        effects: EditorView.scrollIntoView(pos, { y: "center" }),
      });
    }
  }, [error]);

  return <div ref={containerRef} className="h-full w-full" />;
}
