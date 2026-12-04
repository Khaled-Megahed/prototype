import Editor from '@monaco-editor/react';
import { useEffect, useRef } from 'react';
import { FileCode2 } from 'lucide-react';

export function CodeEditor({
  code,
  onChange,
  activeLine = null,
  errorLine = null,
  readOnly = false,
}) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef(null);

  const handleMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    decorationsRef.current = editor.createDecorationsCollection([]);
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const collection = decorationsRef.current;
    if (!editor || !monaco || !collection) return;

    const model = editor.getModel();
    const lineCount = model ? model.getLineCount() : 0;
    const nextDecorations = [];

    if (
      typeof activeLine === 'number' &&
      activeLine >= 1 &&
      activeLine <= lineCount
    ) {
      nextDecorations.push({
        range: new monaco.Range(activeLine, 1, activeLine, 1),
        options: {
          isWholeLine: true,
          className: 'monaco-active-step-line',
          glyphMarginClassName: 'monaco-active-step-glyph',
          linesDecorationsClassName: 'monaco-active-step-bar',
        },
      });
    }

    if (
      typeof errorLine === 'number' &&
      errorLine >= 1 &&
      errorLine <= lineCount &&
      errorLine !== activeLine
    ) {
      nextDecorations.push({
        range: new monaco.Range(errorLine, 1, errorLine, 1),
        options: {
          isWholeLine: true,
          className: 'monaco-error-line',
          linesDecorationsClassName: 'monaco-error-bar',
        },
      });
    }

    collection.set(nextDecorations);

    if (
      typeof activeLine === 'number' &&
      activeLine >= 1 &&
      activeLine <= lineCount
    ) {
      editor.revealLineInCenterIfOutsideViewport(activeLine);
    } else if (
      typeof errorLine === 'number' &&
      errorLine >= 1 &&
      errorLine <= lineCount
    ) {
      editor.revealLineInCenterIfOutsideViewport(errorLine);
    }
  }, [activeLine, errorLine, code]);

  return (
    <div className="code-editor-shell" dir="ltr">
      <div className="code-editor-bar">
        <div className="code-editor-file">
          <FileCode2 size={15} />
          <span>solution.py</span>
          <span className="code-editor-lang">Python 3</span>
        </div>
        <div className="code-editor-line-badges">
          {typeof activeLine === 'number' && (
            <span className="line-badge line-badge--active">
              Executing line {activeLine}
            </span>
          )}
          {typeof errorLine === 'number' && (
            <span className="line-badge line-badge--error">
              Error line {errorLine}
            </span>
          )}
        </div>
      </div>

      <div className="code-editor-canvas">
        <Editor
          height="100%"
          wrapperProps={{ className: 'monaco-fill-wrapper' }}
          defaultLanguage="python"
          theme="vs-dark"
          value={code}
          onChange={(val) => onChange(val ?? '')}
          onMount={handleMount}
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 14,
            lineHeight: 22,
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
            glyphMargin: true,
            lineNumbersMinChars: 3,
            tabSize: 4,
            insertSpaces: true,
            renderLineHighlight: 'gutter',
          }}
        />
      </div>
    </div>
  );
}
