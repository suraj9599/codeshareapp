
import { useEffect, useRef } from "react";

import { basicSetup } from "codemirror";
import { EditorView, placeholder } from "@codemirror/view";
import { oneDark } from "@codemirror/theme-one-dark";

import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { xml } from "@codemirror/lang-xml";

const languageExtensions = {
  javascript: javascript(),
  typescript: javascript({ typescript: true }),
  python: python(),
  java: java(),
  html: html(),
  css: css(),
  json: json(),
  markdown: markdown(),
  xml: xml(),
  plaintext: [],
};

export default function CodeEditor({
  value,
  onChange,
  language,
  fontSize = 15,
  lineWrapping = false,
  readOnly = false,
}) {
  const editorRef = useRef(null);
  const viewRef = useRef(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [value, onChange]);

  useEffect(() => {
    if (!editorRef.current) return;

    const extensions = [
      basicSetup,
      oneDark,
      languageExtensions[language] || [],
      placeholder("Write or paste code here, then share."),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !readOnly) {
          const newValue = update.state.doc.toString();
          valueRef.current = newValue;
          onChangeRef.current?.(newValue);
        }
      }),
      ...(lineWrapping ? [EditorView.lineWrapping] : []),
      EditorView.editable.of(!readOnly),
      EditorView.theme({
        "&": {
          height: "100%",
          fontSize: `${fontSize}px`,
          backgroundColor: "#252623",
        },
        ".cm-content": {
          caretColor: readOnly ? "transparent" : "#ffffff",
          paddingTop: "8px",
        },
        ".cm-gutters": {
          backgroundColor: "#252623",
          color: "#858585",
        },
        ".cm-activeLineGutter": {
          backgroundColor: "#30312c",
        },
        ".cm-cursor": {
          display: readOnly ? "none" : "block",
          borderLeftColor: "#ffffff",
        },
      }),
    ];

    const view = new EditorView({
      doc: valueRef.current,
      extensions,
      parent: editorRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [language, fontSize, lineWrapping, readOnly]);

  useEffect(() => {
    const view = viewRef.current;

    if (!view) return;

    const currentValue = view.state.doc.toString();

    if (currentValue !== value) {
      view.dispatch({
        changes: {
          from: 0,
          to: view.state.doc.length,
          insert: value,
        },
      });
    }
  }, [value]);

  return (
    <div
      ref={editorRef}
      className="h-full w-full overflow-hidden"
    />
  );
}
