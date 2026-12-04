/**
 * Automatic Code Evaluation & Educational Feedback Module.
 *
 * Security / Production Note:
 * Client-side test sets and JS reference grading are visible in the browser and are
 * appropriate for this interactive educational prototype. Production grading and
 * hidden test verification must be executed on a secure backend server.
 */

import {
  BALANCED_BRACKETS_TESTS,
  solveBalancedBracketsReference,
} from '../tasks/balancedBrackets';
import { runPython } from './pythonRunner';
import { STACK_HELPERS_PY } from './stackHelpers';

const OPENING_BRACKETS = new Set(['(', '[', '{']);
const CLOSING_BRACKETS = new Set([')', ']', '}']);
const BRACKET_PAIRS = {
  ')': '(',
  ']': '[',
  '}': '{',
};

/**
 * Analyzes recorded Stack events and execution results to detect recognizable
 * educational mistakes while keeping functional correctness separate from
 * Stack-technique verification.
 */
export function analyzeStackMistakes(input, runResult, expected) {
  const events = Array.isArray(runResult?.events) ? runResult.events : [];
  const finalStack = Array.isArray(runResult?.finalStack)
    ? runResult.finalStack
    : [];
  const diagnostics = [];

  // 1. Pop or Peek on empty stack (Stack Underflow)
  const underflowEvent = events.find(
    (evt) => evt.error && (evt.op === 'pop' || evt.op === 'peek')
  );
  if (underflowEvent || (runResult?.errorType === 'IndexError' && /empty/i.test(runResult?.error || ''))) {
    const opName = underflowEvent?.op || 'pop';
    diagnostics.push({
      code: 'EMPTY_STACK_OP',
      titleAr: 'محاولة الوصول إلى مكدس فارغ (Stack Underflow)',
      detailAr: `تم استدعاء ${opName}() عندما كان المكدس فارغاً. تحقق دائماً باستخدام is_empty() قبل الحذف أو القراءة عند مواجهة قوس إغلاق.`,
    });
  }

  // 2. Closing bracket pushed onto the stack
  const pushedClosing = events.find(
    (evt) => evt.op === 'push' && CLOSING_BRACKETS.has(evt.value)
  );
  if (pushedClosing) {
    diagnostics.push({
      code: 'CLOSING_BRACKET_PUSHED',
      titleAr: 'دفع قوس إغلاق إلى المكدس',
      detailAr: `تم دفع قوس الإغلاق "${pushedClosing.value}" إلى المكدس. القاعدة الصحيحة هي دفع أقواس الفتح فقط ( [ {، ومقارنة أقواس الإغلاق مع أعلى المكدس عبر pop().`,
    });
  }

  // 3. Unclosed opening brackets left on the stack
  if (!runResult?.error && finalStack.length > 0 && runResult?.result !== expected) {
    diagnostics.push({
      code: 'UNCLOSED_OPENING_BRACKETS',
      titleAr: 'أقواس فتح متبقية لم تُغلق',
      detailAr: `انتهت الدالة وما زالت عناصر في المكدس: [${finalStack.join(', ')}]. تأكد من إرجاع is_empty() في نهاية الدالة للتأكد من إغلاق جميع الأقواس.`,
    });
  }

  // 4. Mismatched opening/closing brackets ignored or handled incorrectly
  if (!runResult?.error && runResult?.result !== expected) {
    // Trace expected mismatch in input vs what student code popped
    const popEvents = events.filter((evt) => evt.op === 'pop' && !evt.error);
    let hasMismatchEvidence = false;
    if (typeof input === 'string') {
      const refStack = [];
      for (const ch of input) {
        if (OPENING_BRACKETS.has(ch)) {
          refStack.push(ch);
        } else if (CLOSING_BRACKETS.has(ch)) {
          const top = refStack.pop();
          if (top && top !== BRACKET_PAIRS[ch]) {
            hasMismatchEvidence = true;
            break;
          }
        }
      }
    }
    if (
      hasMismatchEvidence &&
      (popEvents.length > 0 || (expected === false && runResult?.result === true))
    ) {
      diagnostics.push({
        code: 'BRACKET_MISMATCH',
        titleAr: 'عدم تطابق بين قوس الفتح وقوس الإغلاق',
        detailAr:
          'يحتوي الإدخال على أقواس متداخلة أو غير متطابقة (مثل ([)]). يجب التأكد من أن العنصر المحذوف عبر pop() يطابق قوس الفتح الخاص بقوس الإغلاق الحالي، وإرجاع False فوراً عند الاختلاف.',
      });
    }
  }

  // 5. Wrong return type
  if (!runResult?.error && typeof runResult?.result !== 'boolean') {
    diagnostics.push({
      code: 'INVALID_RETURN_TYPE',
      titleAr: 'نوع القيمة المُرجعة غير صحيح',
      detailAr: `الدالة أرجعت (${String(runResult?.result)}) بدلاً من قيمة منطقية True أو False.`,
    });
  }

  const usedStack = events.some(
    (evt) => evt.op === 'push' || evt.op === 'pop'
  );

  return {
    diagnostics,
    usedStack,
  };
}

/**
 * Evaluates a single Balanced Brackets run without modifying execution logic.
 */
export function evaluateSingleBalancedRun(input, runResult) {
  const expected = solveBalancedBracketsReference(input);
  const functionallyCorrect =
    Boolean(runResult?.ok) &&
    !runResult?.error &&
    runResult?.result === expected;

  const { diagnostics, usedStack } = analyzeStackMistakes(
    input,
    runResult,
    expected
  );

  const hasBrackets =
    typeof input === 'string' &&
    [...input].some((ch) => OPENING_BRACKETS.has(ch) || CLOSING_BRACKETS.has(ch));

  const demonstratedStack = hasBrackets ? usedStack : true;

  return {
    input,
    expected,
    actual: runResult?.result,
    ok: Boolean(runResult?.ok),
    passed: functionallyCorrect,
    usedStack,
    demonstratedStack,
    diagnostics,
    error: runResult?.error || null,
    errorLine: runResult?.errorLine ?? null,
    timedOut: Boolean(runResult?.timedOut),
    events: runResult?.events || [],
    finalStack: runResult?.finalStack || [],
  };
}

/**
 * Runs all Balanced Brackets sample tests sequentially in the isolated worker.
 */
export async function checkBalancedBracketsTask(code, tests = BALANCED_BRACKETS_TESTS) {
  const results = [];

  for (const testCase of tests) {
    const runResult = await runPython({
      setup: STACK_HELPERS_PY,
      code,
      input: testCase.input,
    });

    const evaluation = evaluateSingleBalancedRun(testCase.input, runResult);
    results.push({
      id: testCase.id,
      ...evaluation,
      stdout: runResult.stdout,
      traceback: runResult.traceback,
    });

    // If the student's code timed out (e.g. infinite loop), stop running remaining tests
    // rather than stalling the UI for 35 seconds.
    if (runResult.timedOut) {
      break;
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = tests.length;
  const allPassed = passedCount === totalCount && results.length === totalCount;
  const usedStackInSuite = results.some((r) => r.usedStack);

  // Aggregate unique educational diagnostics across failed cases
  const seenCodes = new Set();
  const summaryDiagnostics = [];
  for (const res of results) {
    for (const diag of res.diagnostics) {
      if (!seenCodes.has(diag.code)) {
        seenCodes.add(diag.code);
        summaryDiagnostics.push({ ...diag, exampleInput: res.input });
      }
    }
  }

  let methodStatus = 'pending';
  let methodMessageAr = '';
  if (allPassed && usedStackInSuite) {
    methodStatus = 'verified';
    methodMessageAr =
      'ممتاز! نجحت في جميع الاختبارات واستخدمت عمليات المكدس (push / pop) لتطبيق الخوارزمية بشكل صحيح.';
  } else if (allPassed && !usedStackInSuite) {
    methodStatus = 'missing_stack';
    methodMessageAr =
      'النتيجة صحيحة وظيفياً، لكن الحل لم يستخدم عمليات المكدس (push / pop). يهدف هذا التحدي إلى إتقان حل المشكلة باستخدام المكدس.';
  } else if (results.some((r) => r.timedOut)) {
    methodStatus = 'timeout';
    methodMessageAr =
      'توقف التقييم بسبب انتهاء المهلة الزمنية (Timeout) في أحد الاختبارات. تحقق من عدم وجود حلقة لا نهائية.';
  } else if (results.some((r) => r.error)) {
    methodStatus = 'error';
    methodMessageAr =
      'حدث خطأ برمجي أثناء تنفيذ أحد الاختبارات. راجع تفاصيل الخطأ وشرح المكدس أدناه.';
  } else {
    methodStatus = 'failed';
    methodMessageAr =
      'بعض الاختبارات لم تنجح بعد. يمكنك النقر على أي اختبار فاشل لمعاينة خطوات المكدس الخاصة به واكتشاف السبب.';
  }

  return {
    passedCount,
    totalCount,
    allPassed,
    usedStackInSuite,
    methodStatus,
    methodMessageAr,
    summaryDiagnostics,
    results,
  };
}
