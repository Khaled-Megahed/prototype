# Stack Lab — Interactive Stack Learning Platform

An interactive Computer Science learning prototype built with **React**, **Vite**, **Monaco Editor**, **Motion for React**, and **Pyodide (WebAssembly Python in a dedicated Web Worker)**.

## Features

- **6-Step Window-Sized Guided Flow**
  1. Stack & LIFO concept + plate-stacking visual
  2. Interactive `push(value)` explorer
  3. Interactive `pop()` explorer + Stack Underflow / Overflow
  4. Interactive `peek()` & `is_empty()` explorer
  5. **Mode A — Guided Walkthrough:** Run real Python code, record execution events, and step through the Stack timeline
  6. **Mode B — Coding Challenge (Balanced Brackets):** Editable input, single `Run`, full 7-test `Submit`, and Stack mistake diagnostics
- **Synchronized IDE + Visualization:** Stepping through recorded events highlights the exact `solution.py` line in Monaco and animates the Stack snapshot.
- **Dedicated ES Module Web Worker:** Executes Python off the main thread with an isolated namespace per run, 5-second timeout protection, and `MAX_EVENTS = 2000` event limit.

## Setup & Run

```bash
npm install
npm run dev
```

Build & lint:

```bash
npm run lint
npm run build
npm run preview
```

> **Note:** Browser-side Pyodide execution and client-side sample tests are designed for this educational prototype. Production execution of untrusted code and authoritative grading with hidden tests must run in an isolated backend sandbox.
