import { Terminal, AlertOctagon, CheckCircle2 } from 'lucide-react';

function formatReturn(val) {
  if (val === undefined) return 'None';
  if (val === null) return 'None';
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (typeof val === 'string') return `"${val}"`;
  if (Array.isArray(val) || typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

export function ConsoleOutput({ executionResult, isRunning, isSubmitting }) {
  const hasOutput =
    Boolean(executionResult?.stdout) ||
    Boolean(executionResult?.stderr) ||
    Boolean(executionResult?.error) ||
    executionResult?.ok;

  return (
    <div className="console-panel" dir="ltr">
      <div className="console-header">
        <div className="console-title">
          <Terminal size={15} />
          <span>Console / Output</span>
        </div>
        {executionResult && !isRunning && !isSubmitting && (
          <div className="console-status">
            {executionResult.ok ? (
              <span className="console-badge console-badge--ok">
                <CheckCircle2 size={13} />
                Return: {formatReturn(executionResult.result)}
              </span>
            ) : (
              <span className="console-badge console-badge--err">
                <AlertOctagon size={13} />
                {executionResult.timedOut ? 'Timeout' : executionResult.errorType || 'Error'}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="console-body">
        {(isRunning || isSubmitting) && (
          <div className="console-placeholder">
            Running Python inside isolated Web Worker...
          </div>
        )}

        {!isRunning && !isSubmitting && !hasOutput && (
          <div className="console-placeholder">
            Click &quot;Run&quot; to execute Python code and inspect print output here.
          </div>
        )}

        {!isRunning && !isSubmitting && executionResult?.stdout && (
          <pre className="console-stdout">{executionResult.stdout}</pre>
        )}

        {!isRunning &&
          !isSubmitting &&
          executionResult?.ok &&
          !executionResult?.stdout &&
          !executionResult?.stderr && (
            <div className="console-placeholder">
              Execution succeeded with no print() output. Returned:{' '}
              {formatReturn(executionResult.result)}
            </div>
          )}

        {!isRunning && !isSubmitting && executionResult?.stderr && (
          <pre className="console-stderr">{executionResult.stderr}</pre>
        )}

        {!isRunning && !isSubmitting && executionResult?.error && (
          <div className="console-error-box">
            <div className="console-error-title">{executionResult.error}</div>
            {executionResult.traceback && (
              <pre className="console-traceback">{executionResult.traceback}</pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
