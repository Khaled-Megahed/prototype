import { runPython } from '../ide/pythonRunner';
import { STACK_HELPERS_PY } from '../ide/stackHelpers';

export const ASSIGNMENT_QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: '1. أي مبدأ يحدد ترتيب دخول وخروج العناصر في المكدس (Stack)؟',
    options: [
      { id: 'fifo', label: 'FIFO — أول ما يدخل أول ما يخرج' },
      { id: 'lifo', label: 'LIFO — آخر ما يدخل أول ما يخرج' },
      { id: 'rand', label: 'ترتيب عشوائي حسب الفهرس' },
    ],
    correctId: 'lifo',
    explanation: 'المكدس يعمل بمبدأ LIFO (Last In, First Out) لأن الإضافة والحذف يتمان من القمة (Top) فقط.',
  },
  {
    id: 'q2',
    question: '2. أي عملية تقرأ قيمة العنصر العلوي (Top) دون حذفه من المكدس؟',
    options: [
      { id: 'pop', label: 'pop()' },
      { id: 'peek', label: 'peek()' },
      { id: 'push', label: 'push()' },
    ],
    correctId: 'peek',
    explanation: 'عملية peek() تعاين القمة دون تعديل حجم المكدس، بينما pop() تحذف العنصر وتُرجعه.',
  },
  {
    id: 'q3',
    question: '3. ماذا يحدث عند استدعاء pop() على مكدس فارغ تماماً؟',
    options: [
      { id: 'underflow', label: 'Stack Underflow (خطأ IndexError)' },
      { id: 'overflow', label: 'Stack Overflow' },
      { id: 'zero', label: 'تُرجع القيمة 0 دون خطأ' },
    ],
    correctId: 'underflow',
    explanation: 'حذف عنصر من مكدس فارغ يسبب Stack Underflow؛ لذا نتحقق أولاً باستخدام is_empty().',
  },
];

export const ASSIGNMENT_TESTS = ['STACK', 'Simular', '12345', 'A', ''].map(
  (input, idx) => ({
    id: `assign-${idx + 1}`,
    input,
    expected: [...input].reverse().join(''),
  })
);

export const FINAL_ASSIGNMENT_TASK = {
  id: 'reverse-string-stack',
  titleAr: 'التكليف الختامي: عكس النص باستخدام المكدس',
  titleEn: 'Assignment: Reverse String with Stack',
  descriptionAr:
    'أكمل دالة solve(text) لتعكس أي نص باستخدام عمليات المكدس (push, pop, is_empty). تذكّر: عند دفع أحرف الكلمة بالترتيب ثم سحبها من الأعلى، تخرج معكوسة تلقائياً بسبب مبدأ LIFO!',
  defaultInput: 'STACK',
  starterCode: `def solve(text):
    # 1. ادفع كل حرف في النص إلى المكدس باستخدام push(ch)
    for ch in text:
        pass

    # 2. ما دام المكدس غير فارغ، اسحب من الأعلى باستخدام pop()
    reversed_text = ""
    while not is_empty():
        pass

    return reversed_text
`,
  solutionCode: `def solve(text):
    # 1. ادفع كل حرف في النص إلى المكدس باستخدام push(ch)
    for ch in text:
        push(ch)

    # 2. ما دام المكدس غير فارغ، اسحب من الأعلى باستخدام pop()
    reversed_text = ""
    while not is_empty():
        reversed_text += pop()

    return reversed_text
`,
  hints: [
    {
      kicker: 'تلميح التكليف 1 من 3',
      title: 'ابدأ بدفع أحرف النص إلى المكدس',
      body: 'داخل الحلقة الأولى for ch in text، استبدل pass بـ push(ch) لوضع كل حرف فوق الآخر في المكدس.',
    },
    {
      kicker: 'تلميح التكليف 2 من 3',
      title: 'اسحب الأحرف بترتيب LIFO العكسي',
      body: 'داخل while not is_empty(): استخدم reversed_text += pop() لإخراج آخر حرف دخل وإضافته أولاً للناتج.',
    },
    {
      kicker: 'التلميح 3 • الحل الكامل',
      title: 'راجع الصيغة النهائية أو طبّقها للتجربة',
      body: 'ادفع كل حرف بـ push(ch) ثم اجمعهم بـ reversed_text += pop(). يمكنك الضغط على «تطبيق الحل النموذجي» لمعاينته وتشغيله!',
    },
  ],
};

export async function gradeFinalAssignmentCode(code) {
  const results = [];

  for (const tc of ASSIGNMENT_TESTS) {
    const runResult = await runPython({
      setup: STACK_HELPERS_PY,
      code,
      input: tc.input,
    });

    const events = Array.isArray(runResult?.events) ? runResult.events : [];
    const usedPush = events.some((e) => e.op === 'push');
    const usedPop = events.some((e) => e.op === 'pop' && !e.error);
    const usedStack = tc.input.length === 0 ? true : usedPush && usedPop;

    const passed =
      Boolean(runResult?.ok) &&
      !runResult?.error &&
      runResult?.result === tc.expected;

    results.push({
      id: tc.id,
      input: tc.input,
      expected: tc.expected,
      actual: runResult?.result,
      ok: Boolean(runResult?.ok),
      passed,
      usedStack,
      error: runResult?.error || null,
      errorLine: runResult?.errorLine ?? null,
      timedOut: Boolean(runResult?.timedOut),
      events,
      finalStack: runResult?.finalStack || [],
      stdout: runResult?.stdout || '',
      traceback: runResult?.traceback || null,
    });

    if (runResult?.timedOut) {
      break;
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = ASSIGNMENT_TESTS.length;
  const allPassed = passedCount === totalCount && results.length === totalCount;
  const usedStackInSuite = results
    .filter((r) => r.input.length > 0)
    .every((r) => r.usedStack);

  return {
    passedCount,
    totalCount,
    allPassed,
    usedStackInSuite,
    results,
  };
}
