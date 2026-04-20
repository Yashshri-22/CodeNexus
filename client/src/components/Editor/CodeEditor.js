import React, { useRef, useEffect } from "react";
import Editor from "@monaco-editor/react";

const LANGUAGE_MAP = {
  javascript: "javascript",
  typescript: "typescript",
  python: "python",
  cpp: "cpp",
  java: "java",
  html: "html",
  css: "css",
  json: "json",
};

const DEFAULT_SNIPPETS = {
  javascript: `// Welcome to CodeNexus! 🚀
// Edit together in real-time

function greet(name) {
  return \`Hello, \${name}! Welcome to CodeNexus.\`;
}

console.log(greet("World"));
`,
  python: `# Welcome to CodeNexus! 🚀
def greet(name):
    return f"Hello, {name}! Welcome to CodeNexus."

print(greet("World"))
`,
  typescript: `// Welcome to CodeNexus! 🚀
interface Greeting {
  name: string;
  message: string;
}

function greet(name: string): Greeting {
  return { name, message: \`Hello, \${name}!\` };
}

console.log(greet("World"));
`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>CodeNexus</title>
</head>
<body>
  <h1>Hello from CodeNexus!</h1>
</body>
</html>
`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello from CodeNexus!" << endl;
    return 0;
}
`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from CodeNexus!");
    }
}
`,
};

export default function CodeEditor({ code, language, onChange }) {
  const editorRef = useRef(null);
  const prevLanguage = useRef(language);

  const handleEditorMount = (editor, monaco) => {
    editorRef.current = editor;

    // Custom theme
    monaco.editor.defineTheme("codenexus", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "4a4a6a", fontStyle: "italic" },
        { token: "keyword", foreground: "8b7cf8" },
        { token: "string", foreground: "50fa7b" },
        { token: "number", foreground: "f1fa8c" },
        { token: "type", foreground: "8be9fd" },
        { token: "function", foreground: "a29bfe" },
      ],
      colors: {
        "editor.background": "#0a0a0f",
        "editor.foreground": "#e0e0f0",
        "editor.lineHighlightBackground": "#16161f",
        "editor.selectionBackground": "#3d3d5c",
        "editor.inactiveSelectionBackground": "#2a2a3a",
        "editorLineNumber.foreground": "#3a3a5c",
        "editorLineNumber.activeForeground": "#6c63ff",
        "editorCursor.foreground": "#6c63ff",
        "editorWhitespace.foreground": "#2a2a3a",
        "editor.findMatchBackground": "#6c63ff44",
        "editor.findMatchHighlightBackground": "#6c63ff22",
        "editorBracketMatch.background": "#6c63ff33",
        "editorBracketMatch.border": "#6c63ff",
        "scrollbarSlider.background": "#2a2a3a88",
        "scrollbarSlider.hoverBackground": "#3d3d5c",
        "scrollbarSlider.activeBackground": "#6c63ff88",
      },
    });

    monaco.editor.setTheme("codenexus");

    // Format shortcut
    editor.addCommand(monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF, () => {
      editor.getAction("editor.action.formatDocument")?.run();
    });
  };

  // When language changes and code is default, load snippet
  useEffect(() => {
    if (language !== prevLanguage.current) {
      prevLanguage.current = language;
      if (!code || code.trim() === "" || Object.values(DEFAULT_SNIPPETS).includes(code)) {
        onChange(DEFAULT_SNIPPETS[language] || "");
      }
    }
  }, [language]);

  const displayCode = code !== undefined ? code : (DEFAULT_SNIPPETS[language] || "");

  return (
    <div style={{ height: "100%", background: "#0a0a0f" }}>
      <Editor
        height="100%"
        language={LANGUAGE_MAP[language] || "javascript"}
        value={displayCode}
        onChange={(val) => onChange(val || "")}
        onMount={handleEditorMount}
        theme="codenexus"
        options={{
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
          fontLigatures: true,
          lineHeight: 22,
          minimap: { enabled: true, scale: 1, showSlider: "mouseover" },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: "on",
          lineNumbers: "on",
          renderLineHighlight: "all",
          cursorBlinking: "smooth",
          cursorSmoothCaretAnimation: "on",
          smoothScrolling: true,
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: true, indentation: true },
          suggest: { preview: true },
          padding: { top: 16, bottom: 16 },
          scrollbar: {
            vertical: "auto",
            horizontal: "auto",
            useShadows: false,
            verticalScrollbarSize: 6,
            horizontalScrollbarSize: 6,
          },
        }}
      />
    </div>
  );
}
