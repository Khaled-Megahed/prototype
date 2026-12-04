/**
 * Python Stack helpers injected into each isolated student execution namespace.
 * Uses real Python list operations and sys._getframe() to record accurate
 * Stack snapshots and sourceLine numbers from "solution.py".
 */
export const STACK_HELPERS_PY = `
import sys

_stack = []
_events = []
MAX_EVENTS = 2000


def _serialize_value(value):
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, (list, tuple)):
        return [_serialize_value(item) for item in value]
    if isinstance(value, dict):
        return {str(k): _serialize_value(v) for k, v in value.items()}
    return repr(value)


def _snapshot_stack():
    return [_serialize_value(item) for item in _stack]


def _get_student_line():
    try:
        frame = sys._getframe(1)
        while frame is not None:
            if frame.f_code.co_filename == "solution.py":
                return frame.f_lineno
            frame = frame.f_back
    except Exception:
        return None
    return None


def _record_event(op, value=None, result=None, error=None):
    if len(_events) >= MAX_EVENTS:
        raise RuntimeError(
            f"Event limit exceeded: maximum {MAX_EVENTS} stack operations allowed per execution."
        )
    event = {
        "step": len(_events) + 1,
        "op": op,
        "value": _serialize_value(value),
        "stack": _snapshot_stack(),
        "result": _serialize_value(result),
        "sourceLine": _get_student_line(),
    }
    if error is not None:
        event["error"] = str(error)
    _events.append(event)
    return event


def push(value):
    if len(_events) >= MAX_EVENTS:
        raise RuntimeError(
            f"Event limit exceeded: maximum {MAX_EVENTS} stack operations allowed per execution."
        )
    _stack.append(value)
    _record_event("push", value=value, result=None)


def pop():
    if len(_events) >= MAX_EVENTS:
        raise RuntimeError(
            f"Event limit exceeded: maximum {MAX_EVENTS} stack operations allowed per execution."
        )
    if len(_stack) == 0:
        msg = "Stack Underflow: cannot call pop() on an empty stack."
        _record_event("pop", value=None, result=None, error=msg)
        raise IndexError(msg)
    val = _stack.pop()
    _record_event("pop", value=val, result=val)
    return val


def peek():
    if len(_events) >= MAX_EVENTS:
        raise RuntimeError(
            f"Event limit exceeded: maximum {MAX_EVENTS} stack operations allowed per execution."
        )
    if len(_stack) == 0:
        msg = "Stack Underflow: cannot call peek() on an empty stack."
        _record_event("peek", value=None, result=None, error=msg)
        raise IndexError(msg)
    val = _stack[-1]
    _record_event("peek", value=val, result=val)
    return val


def is_empty():
    if len(_events) >= MAX_EVENTS:
        raise RuntimeError(
            f"Event limit exceeded: maximum {MAX_EVENTS} stack operations allowed per execution."
        )
    empty = len(_stack) == 0
    _record_event("is_empty", value=None, result=empty)
    return empty
`;
