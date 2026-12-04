import { useCallback, useEffect, useState } from 'react';
import {
  checkBalancedBracketsTask,
  evaluateSingleBalancedRun,
} from '../ide/checkTask';
import {
  getPythonStatus,
  preloadPython,
  runPython,
  subscribePythonStatus,
} from '../ide/pythonRunner';
import { STACK_HELPERS_PY } from '../ide/stackHelpers';
import { gradeFinalAssignmentCode } from '../tasks/finalAssignment';

export function useExecution() {
  const [runtimeState, setRuntimeState] = useState(() => getPythonStatus());
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [singleEvaluation, setSingleEvaluation] = useState(null);
  const [submissionReport, setSubmissionReport] = useState(null);
  const [assignmentReport, setAssignmentReport] = useState(null);
  const [activeInputLabel, setActiveInputLabel] = useState('');

  useEffect(() => {
    const unsubscribe = subscribePythonStatus(setRuntimeState);
    preloadPython().catch(() => {
      // Status listener updates UI state on load errors.
    });
    return unsubscribe;
  }, []);

  const executeCode = useCallback(async ({ code, input = '', mode = 'walkthrough' }) => {
    setIsRunning(true);
    setSubmissionReport(null);
    setActiveInputLabel(mode === 'challenge' ? input : '');

    try {
      const result = await runPython({
        setup: STACK_HELPERS_PY,
        code,
        input,
      });

      setExecutionResult(result);

      if (mode === 'challenge') {
        setSingleEvaluation(evaluateSingleBalancedRun(input, result));
      } else {
        setSingleEvaluation(null);
      }

      return result;
    } finally {
      setIsRunning(false);
    }
  }, []);

  const submitChallenge = useCallback(async ({ code }) => {
    setIsSubmitting(true);
    setSingleEvaluation(null);

    try {
      const report = await checkBalancedBracketsTask(code);
      setSubmissionReport(report);

      // Load the first failing test case (or the first passing test case) into the visualizer
      // so the student immediately sees a concrete execution trace after Submit.
      const focusTest =
        report.results.find((r) => !r.passed) || report.results[0];

      if (focusTest) {
        setActiveInputLabel(focusTest.input);
        setExecutionResult({
          ok: focusTest.ok,
          result: focusTest.actual,
          stdout: focusTest.stdout || '',
          stderr: '',
          events: focusTest.events || [],
          finalStack: focusTest.finalStack || [],
          error: focusTest.error,
          errorLine: focusTest.errorLine,
          traceback: focusTest.traceback,
          timedOut: focusTest.timedOut,
        });
      }

      return report;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const submitAssignment = useCallback(async ({ code }) => {
    setIsSubmitting(true);
    setSingleEvaluation(null);

    try {
      const report = await gradeFinalAssignmentCode(code);
      setAssignmentReport(report);

      const focusTest =
        report.results.find((r) => !r.passed) || report.results[0];

      if (focusTest) {
        setActiveInputLabel(focusTest.input);
        setExecutionResult({
          ok: focusTest.ok,
          result: focusTest.actual,
          stdout: focusTest.stdout || '',
          stderr: '',
          events: focusTest.events || [],
          finalStack: focusTest.finalStack || [],
          error: focusTest.error,
          errorLine: focusTest.errorLine,
          traceback: focusTest.traceback,
          timedOut: focusTest.timedOut,
        });
      }

      return report;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const inspectTestResult = useCallback((testResult) => {
    if (!testResult) return;
    setActiveInputLabel(testResult.input);
    setExecutionResult({
      ok: testResult.ok,
      result: testResult.actual,
      stdout: testResult.stdout || '',
      stderr: '',
      events: testResult.events || [],
      finalStack: testResult.finalStack || [],
      error: testResult.error,
      errorLine: testResult.errorLine,
      traceback: testResult.traceback,
      timedOut: testResult.timedOut,
    });
  }, []);

  const clearExecution = useCallback(() => {
    setExecutionResult(null);
    setSingleEvaluation(null);
    setSubmissionReport(null);
    setAssignmentReport(null);
    setActiveInputLabel('');
  }, []);

  return {
    runtimeStatus: runtimeState.status,
    runtimeError: runtimeState.error,
    isRunning,
    isSubmitting,
    executionResult,
    singleEvaluation,
    submissionReport,
    assignmentReport,
    activeInputLabel,
    executeCode,
    submitChallenge,
    submitAssignment,
    inspectTestResult,
    clearExecution,
  };
}
