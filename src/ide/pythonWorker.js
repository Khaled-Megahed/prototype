/**
 * Dedicated ES Module Web Worker for executing student Python code via Pyodide.
 *
 * Security note:
 * Browser-side Web Worker execution is suitable for this interactive educational
 * prototype and keeps the main UI thread responsive (including terminating infinite
 * loops). However, a Web Worker is NOT a full security sandbox—production execution
 * of untrusted code and authoritative grading must run in an isolated backend sandbox.
 */
import { loadPyodide } from 'pyodide';

let pyodideInstance = null;
let initPromise = null;

const RUNNER_BOOTSTRAP_PY = `
import io
import json
import traceback
from contextlib import redirect_stdout, redirect_stderr

def __stack_lab_execute(setup_code, student_code, student_input):
    ns = {"__name__": "__main__"}
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    result_val = None
    ok = True
    error_msg = None
    error_type = None
    error_line = None
    tb_text = None

    with redirect_stdout(stdout_buf), redirect_stderr(stderr_buf):
        try:
            if setup_code:
                exec(compile(setup_code, "<stack_helpers>", "exec"), ns)
            compiled = compile(student_code, "solution.py", "exec")
            exec(compiled, ns)
            solve_fn = ns.get("solve")
            if solve_fn is None or not callable(solve_fn):
                raise NameError("Function 'solve(input)' must be defined in solution.py.")
            result_val = solve_fn(student_input)
        except SyntaxError as exc:
            ok = False
            error_type = type(exc).__name__
            error_msg = f"{error_type}: {exc.msg} (line {exc.lineno})"
            if exc.filename == "solution.py":
                error_line = exc.lineno
            tb_text = traceback.format_exc()
        except BaseException as exc:
            ok = False
            error_type = type(exc).__name__
            error_msg = f"{error_type}: {exc}"
            tb_text = traceback.format_exc()
            tb = exc.__traceback__
            while tb is not None:
                if tb.tb_frame.f_code.co_filename == "solution.py":
                    error_line = tb.tb_lineno
                tb = tb.tb_next

    events = ns.get("_events", [])
    stack = ns.get("_stack", [])
    serialize = ns.get("_serialize_value")

    if callable(serialize):
        serialized_stack = [serialize(item) for item in stack]
        serialized_result = serialize(result_val)
    else:
        serialized_stack = list(stack) if isinstance(stack, list) else []
        serialized_result = (
            result_val
            if isinstance(result_val, (type(None), bool, int, float, str))
            else repr(result_val)
        )

    return json.dumps({
        "ok": ok,
        "result": serialized_result,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "events": events,
        "finalStack": serialized_stack,
        "error": error_msg,
        "errorType": error_type,
        "errorLine": error_line,
        "traceback": tb_text,
    })
`;

const PYODIDE_CACHE_NAME = 'stack-lab-pyodide-314.0.8';

async function getCachedStdlibUrl(remoteUrl) {
  if (typeof caches === 'undefined') {
    return { url: remoteUrl, revoke: null };
  }
  try {
    const cache = await caches.open(PYODIDE_CACHE_NAME);
    let response = await cache.match(remoteUrl);
    if (!response) {
      const fetched = await fetch(remoteUrl, { cache: 'force-cache' });
      if (fetched.ok) {
        await cache.put(remoteUrl, fetched.clone());
        response = fetched;
      }
    }
    if (response) {
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      return { url: blobUrl, revoke: () => URL.revokeObjectURL(blobUrl) };
    }
  } catch {
    // Fall back to direct URL if Cache Storage is unavailable.
  }
  return { url: remoteUrl, revoke: null };
}

async function ensurePyodide() {
  if (pyodideInstance) {
    return pyodideInstance;
  }
  if (!initPromise) {
    self.postMessage({ type: 'status', status: 'loading' });
    initPromise = (async () => {
      const base = import.meta.env.BASE_URL || '/';
      const indexURL = new URL(`${base}pyodide/`, self.location.origin).href;
      const stdlibRemoteUrl = new URL(
        `${base}pyodide/python_stdlib.pystdlib`,
        self.location.origin
      ).href;
      const stdlibAsset = await getCachedStdlibUrl(stdlibRemoteUrl);

      let pyodide;
      try {
        pyodide = await loadPyodide({
          indexURL,
          stdLibURL: stdlibAsset.url,
        });
      } finally {
        if (stdlibAsset.revoke) {
          stdlibAsset.revoke();
        }
      }

      pyodide.runPython(RUNNER_BOOTSTRAP_PY);
      pyodideInstance = pyodide;
      self.postMessage({ type: 'status', status: 'ready' });
      return pyodide;
    })().catch((err) => {
      initPromise = null;
      self.postMessage({
        type: 'status',
        status: 'error',
        error: err?.message || 'Failed to initialize Pyodide.',
      });
      throw err;
    });
  }
  return initPromise;
}

self.onmessage = async (event) => {
  const data = event.data || {};

  if (data.type === 'preload') {
    try {
      await ensurePyodide();
      self.postMessage({ type: 'preload_done', requestId: data.requestId, ok: true });
    } catch (err) {
      self.postMessage({
        type: 'preload_done',
        requestId: data.requestId,
        ok: false,
        error: err?.message || 'Failed to load Python runtime.',
      });
    }
    return;
  }

  if (data.type === 'run') {
    const { requestId, setup = '', code = '', input = '' } = data;
    try {
      const pyodide = await ensurePyodide();
      // Signal that Pyodide runtime is ready and code execution is starting now
      // so the main-thread timeout measures execution time, not WASM download time.
      self.postMessage({ type: 'run_started', requestId });

      pyodide.globals.set('__sl_setup', setup);
      pyodide.globals.set('__sl_code', code);
      pyodide.globals.set('__sl_input', input);

      let payloadJson;
      try {
        payloadJson = pyodide.runPython(
          '__stack_lab_execute(__sl_setup, __sl_code, __sl_input)'
        );
      } finally {
        pyodide.globals.delete('__sl_setup');
        pyodide.globals.delete('__sl_code');
        pyodide.globals.delete('__sl_input');
      }

      const payload = JSON.parse(payloadJson);
      self.postMessage({ type: 'run_result', requestId, payload });
    } catch (err) {
      self.postMessage({
        type: 'run_result',
        requestId,
        payload: {
          ok: false,
          result: null,
          stdout: '',
          stderr: '',
          events: [],
          finalStack: [],
          error: err?.message || 'Unexpected worker execution error.',
          errorType: 'WorkerError',
          errorLine: null,
          traceback: null,
        },
      });
    }
  }
};
