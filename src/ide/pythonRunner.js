import { STACK_HELPERS_PY } from './stackHelpers';

const DEFAULT_EXECUTION_TIMEOUT_MS = 5000;

let worker = null;
let status = 'idle'; // 'idle' | 'loading' | 'ready' | 'running' | 'error'
let statusError = null;
let nextRequestId = 1;
let preloadPromise = null;

// Serialized execution queue so overlapping runPython calls don't race the worker.
let runQueue = Promise.resolve();
let activeRun = null;

const statusListeners = new Set();

function emitStatus(nextStatus, err = null) {
  status = nextStatus;
  statusError = err;
  for (const listener of statusListeners) {
    try {
      listener({ status, error: statusError });
    } catch {
      // Never allow a UI listener error to break worker management.
    }
  }
}

export function getPythonStatus() {
  return { status, error: statusError };
}

export function subscribePythonStatus(listener) {
  statusListeners.add(listener);
  listener({ status, error: statusError });
  return () => {
    statusListeners.delete(listener);
  };
}

function attachWorkerHandlers(targetWorker) {
  targetWorker.onmessage = (event) => {
    const msg = event.data || {};

    if (msg.type === 'status') {
      if (msg.status === 'loading') {
        emitStatus('loading', null);
      } else if (msg.status === 'ready') {
        emitStatus(activeRun ? 'running' : 'ready', null);
      } else if (msg.status === 'error') {
        emitStatus('error', msg.error || 'Pyodide initialization failed.');
      }
      return;
    }

    if (msg.type === 'preload_done') {
      if (preloadPromise && preloadPromise.requestId === msg.requestId) {
        const { resolve, reject } = preloadPromise;
        preloadPromise = null;
        if (msg.ok) {
          resolve(true);
        } else {
          reject(new Error(msg.error || 'Failed to preload Python runtime.'));
        }
      }
      return;
    }

    if (msg.type === 'run_started') {
      if (activeRun && activeRun.requestId === msg.requestId) {
        activeRun.startTimer();
      }
      return;
    }

    if (msg.type === 'run_result') {
      if (activeRun && activeRun.requestId === msg.requestId) {
        const current = activeRun;
        activeRun = null;
        current.clearTimer();
        emitStatus('ready', null);
        current.resolve(msg.payload);
      }
    }
  };

  targetWorker.onerror = (err) => {
    const message = err?.message || 'Python worker crashed unexpectedly.';
    if (activeRun) {
      const current = activeRun;
      activeRun = null;
      current.clearTimer();
      current.resolve({
        ok: false,
        result: null,
        stdout: '',
        stderr: '',
        events: [],
        finalStack: [],
        error: message,
        errorType: 'WorkerError',
        errorLine: null,
        traceback: null,
      });
    }
    if (preloadPromise) {
      const { reject } = preloadPromise;
      preloadPromise = null;
      reject(new Error(message));
    }
    resetWorker();
    emitStatus('error', message);
  };
}

function ensureWorker() {
  if (!worker) {
    worker = new Worker(new URL('./pythonWorker.js', import.meta.url), {
      type: 'module',
    });
    attachWorkerHandlers(worker);
  }
  return worker;
}

function resetWorker() {
  if (worker) {
    worker.terminate();
    worker = null;
  }
  preloadPromise = null;
}

/**
 * Initializes Pyodide inside the dedicated Web Worker so it is ready before
 * the student clicks Run.
 */
export function preloadPython() {
  if (status === 'ready' && worker) {
    return Promise.resolve(true);
  }
  if (preloadPromise) {
    return preloadPromise.promise;
  }

  const w = ensureWorker();
  const requestId = nextRequestId++;
  emitStatus('loading', null);

  let resolveFn;
  let rejectFn;
  const promise = new Promise((resolve, reject) => {
    resolveFn = resolve;
    rejectFn = reject;
  });

  preloadPromise = { requestId, resolve: resolveFn, reject: rejectFn, promise };
  w.postMessage({ type: 'preload', requestId });
  return promise;
}

function executeSingleRun({
  setup = STACK_HELPERS_PY,
  code,
  input = '',
  timeoutMs = DEFAULT_EXECUTION_TIMEOUT_MS,
}) {
  return new Promise((resolve) => {
    const w = ensureWorker();
    const requestId = nextRequestId++;
    let timerId = null;
    let settled = false;

    const clearTimer = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
    };

    const startTimer = () => {
      clearTimer();
      timerId = setTimeout(() => {
        if (settled) return;
        settled = true;
        activeRun = null;

        // Terminate hung worker (e.g. infinite loop) and spawn a fresh one for next run.
        resetWorker();
        emitStatus('loading', null);
        // Warm up replacement worker in background without blocking the timeout resolution.
        preloadPython().catch(() => {});

        resolve({
          ok: false,
          timedOut: true,
          result: null,
          stdout: '',
          stderr: '',
          events: [],
          finalStack: [],
          error: `Execution timed out after ${Math.round(timeoutMs / 1000)}s (possible infinite loop). Worker was terminated and restarted.`,
          errorType: 'TimeoutError',
          errorLine: null,
          traceback: null,
        });
      }, timeoutMs);
    };

    activeRun = {
      requestId,
      startTimer,
      clearTimer,
      resolve: (payload) => {
        if (settled) return;
        settled = true;
        resolve(payload);
      },
    };

    emitStatus(status === 'ready' ? 'running' : 'loading', null);
    w.postMessage({
      type: 'run',
      requestId,
      setup,
      code,
      input,
    });
  });
}

/**
 * Executes Python code inside the Web Worker with an isolated namespace and timeout.
 * Serialized so multiple test-case evaluations share the worker safely.
 */
export function runPython(options) {
  const next = runQueue.then(() => executeSingleRun(options));
  runQueue = next.catch(() => {});
  return next;
}
