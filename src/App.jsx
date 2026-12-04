import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Code2,
  Loader2,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import './App.css';
import { AssignmentStage } from './components/AssignmentStage';
import { CheckpointStage } from './components/CheckpointStage';
import { CodeEditor } from './components/CodeEditor';
import { CodeTask } from './components/CodeTask';
import { ConsoleOutput } from './components/ConsoleOutput';
import { Header } from './components/Header';
import { LearningOverview } from './components/LearningOverview';
import { SimoGuide } from './components/SimoGuide';
import { StackView } from './components/StackView';
import { StepExplanation } from './components/StepExplanation';
import { TimelineControls } from './components/TimelineControls';
import { useExecution } from './hooks/useExecution';
import { useTimeline } from './hooks/useTimeline';
import { BALANCED_BRACKETS_TASK } from './tasks/balancedBrackets';
import {
  CHECKPOINT_CORRECT_ID,
  CHECKPOINT_HINTS,
} from './tasks/checkpointData';
import {
  ASSIGNMENT_QUIZ_QUESTIONS,
  FINAL_ASSIGNMENT_TASK,
} from './tasks/finalAssignment';
import { GUIDED_WALKTHROUGH_TASK } from './tasks/guidedWalkthrough';

const LESSON_STEPS = [
  { id: 1, label: 'مقدمة: المكدس و LIFO', isCheckpoint: false },
  { id: 2, label: 'عملية الإضافة Push', isCheckpoint: false },
  { id: 3, label: 'عملية الحذف Pop والأخطاء', isCheckpoint: false },
  { id: 4, label: 'المعاينة والفحص Peek & is_empty', isCheckpoint: false },
  { id: 5, label: 'نقطة تحقق 1: توقّع Top', isCheckpoint: true },
  { id: 6, label: 'الجولة الموجهة بالكود (Mode A)', isCheckpoint: false },
  { id: 7, label: 'تحدي توازن الأقواس (Mode B)', isCheckpoint: false },
  { id: 8, label: 'التكليف الختامي', isCheckpoint: true },
];

const INITIAL_DEMO_STACK = [10, 20];
const SPEED_OPTIONS = [0.5, 1, 2];

function fmtVal(val) {
  if (val === null || val === undefined) return 'None';
  if (typeof val === 'string') return `"${val}"`;
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (Array.isArray(val) || typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

function buildSimoFromEvent(event, fallbackKicker, fallbackTitle, fallbackBody) {
  if (!event) {
    return {
      pose: 'wave',
      tone: 'default',
      kicker: fallbackKicker,
      title: fallbackTitle,
      body: fallbackBody,
      codeMeta: null,
    };
  }

  const stack = Array.isArray(event.stack) ? event.stack : [];
  const stackStr = `[${stack.map(fmtVal).join(', ')}]`;
  const valStr = fmtVal(event.value);
  const resStr = fmtVal(event.result);

  if (event.error) {
    return {
      pose: 'hint',
      tone: 'error',
      kicker: `خطأ: ${event.op}() على مكدس فارغ`,
      title: 'حدث Stack Underflow!',
      body: `حاول البرنامج ${
        event.op === 'pop' ? 'حذف عنصر من' : 'قراءة القمة في'
      } مكدس فارغ. استخدم is_empty() قبل التنفيذ لحماية برنامجك.`,
      codeMeta: {
        line: event.sourceLine ?? undefined,
        result: 'IndexError',
        stackStr,
      },
    };
  }

  switch (event.op) {
    case 'push':
      return {
        pose: 'wave',
        tone: 'default',
        kicker: `عملية الإضافة • push(${valStr})`,
        title: `أضفنا ${valStr} إلى قمة المكدس`,
        body: `أصبح العنصر ${valStr} الآن هو TOP، وارتفع عدد العناصر إلى ${stack.length}.`,
        codeMeta: {
          line: event.sourceLine ?? undefined,
          stackStr,
        },
      };
    case 'pop':
      return {
        pose: 'wave',
        tone: 'hint',
        kicker: `عملية الحذف • pop() → ${resStr}`,
        title: `أزلنا العنصر العلوي ${resStr}`,
        body:
          stack.length > 0
            ? `عادت القيمة ${resStr} وأصبح العنصر السابق (${fmtVal(
                stack[stack.length - 1]
              )}) هو TOP الجديد.`
            : `عادت القيمة ${resStr} وأصبح المكدس فارغاً الآن.`,
        codeMeta: {
          line: event.sourceLine ?? undefined,
          result: resStr,
          stackStr,
        },
      };
    case 'peek':
      return {
        pose: 'wave',
        tone: 'default',
        kicker: `عملية المعاينة • peek() → ${resStr}`,
        title: `قرأنا القمة (${resStr}) دون حذفها`,
        body: 'عملية peek() تعرض العنصر الموجود في TOP فقط ولا تغيّر محتويات المكدس.',
        codeMeta: {
          line: event.sourceLine ?? undefined,
          result: resStr,
          stackStr,
        },
      };
    case 'is_empty':
      return {
        pose: 'wave',
        tone: 'default',
        kicker: `فحص الفراغ • is_empty() → ${resStr}`,
        title: event.result ? 'المكدس فارغ تماماً' : 'المكدس يحتوي على عناصر',
        body: `أرجعت الدالة ${resStr} دون إضافة أو حذف أي عنصر من المكدس.`,
        codeMeta: {
          line: event.sourceLine ?? undefined,
          result: resStr,
          stackStr,
        },
      };
    default:
      return {
        pose: 'wave',
        tone: 'default',
        kicker: fallbackKicker,
        title: fallbackTitle,
        body: fallbackBody,
        codeMeta: null,
      };
  }
}

export function App() {
  const [lessonStep, setLessonStep] = useState(1); // 1..8
  const [completedStepIds, setCompletedStepIds] = useState(() => new Set([1]));

  // Interactive concept sandbox state (Steps 1-4)
  const [demoStack, setDemoStack] = useState(INITIAL_DEMO_STACK);
  const [demoHistory, setDemoHistory] = useState([]);

  // Checkpoint 1 state (Step 5)
  const [cpChoice, setCpChoice] = useState('');
  const [cpStatus, setCpStatus] = useState('idle'); // 'idle' | 'wrong' | 'passed' | 'revealed'
  const [cpHintsUsed, setCpHintsUsed] = useState(0);

  // Code editors state (Steps 6, 7, 8)
  const [walkthroughCode, setWalkthroughCode] = useState(
    GUIDED_WALKTHROUGH_TASK.starterCode
  );
  const [challengeCode, setChallengeCode] = useState(
    BALANCED_BRACKETS_TASK.starterCode
  );
  const [challengeInput, setChallengeInput] = useState(
    BALANCED_BRACKETS_TASK.defaultInput
  );
  const [assignmentCode, setAssignmentCode] = useState(
    FINAL_ASSIGNMENT_TASK.starterCode
  );
  const [assignmentInput, setAssignmentInput] = useState(
    FINAL_ASSIGNMENT_TASK.defaultInput
  );

  // Assignment quiz & hints state (Step 8)
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [assignHintsUsed, setAssignHintsUsed] = useState(0);

  const {
    runtimeStatus,
    runtimeError,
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
  } = useExecution();

  const events = useMemo(
    () => executionResult?.events || [],
    [executionResult]
  );

  const timeline = useTimeline(events);

  const markStepCompleted = useCallback((stepId) => {
    setCompletedStepIds((prev) => {
      if (prev.has(stepId)) return prev;
      const next = new Set(prev);
      next.add(stepId);
      return next;
    });
  }, []);

  const goToLessonStep = useCallback(
    (nextStep) => {
      const clamped = Math.max(1, Math.min(LESSON_STEPS.length, nextStep));
      if (clamped === lessonStep) return;

      if (lessonStep >= 6 || clamped >= 6) {
        timeline.reset();
        clearExecution();
      }

      setLessonStep(clamped);
      if (clamped <= 4) {
        markStepCompleted(clamped);
      }
    },
    [lessonStep, timeline, clearExecution, markStepCompleted]
  );

  // Keyboard shortcuts matching Simular bottom hint: Space = Next, ArrowLeft/Right = Step
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const isEditing =
        tag === 'input' ||
        tag === 'textarea' ||
        Boolean(e.target?.closest?.('.monaco-editor'));
      if (isEditing) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (lessonStep < LESSON_STEPS.length) {
          goToLessonStep(lessonStep + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (lessonStep < LESSON_STEPS.length) {
          goToLessonStep(lessonStep + 1);
        }
      } else if (e.key === 'ArrowRight') {
        if (lessonStep > 1) {
          goToLessonStep(lessonStep - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lessonStep, goToLessonStep]);

  // Concept Sandbox Actions (Steps 1-4)
  const handleTryPush = useCallback((rawVal) => {
    const parsed = /^-?\d+$/.test(rawVal) ? Number(rawVal) : rawVal;
    setDemoStack((prev) => {
      const nextStack = [...prev, parsed];
      setDemoHistory((h) => [
        ...h,
        {
          step: h.length + 1,
          op: 'push',
          value: parsed,
          stack: nextStack,
          result: null,
          sourceLine: null,
        },
      ]);
      return nextStack;
    });
  }, []);

  const handleTryPop = useCallback(() => {
    setDemoStack((prev) => {
      if (prev.length === 0) {
        setDemoHistory((h) => [
          ...h,
          {
            step: h.length + 1,
            op: 'pop',
            value: null,
            stack: [],
            result: null,
            error: 'Stack Underflow: cannot call pop() on an empty stack.',
            sourceLine: null,
          },
        ]);
        return prev;
      }
      const popped = prev[prev.length - 1];
      const nextStack = prev.slice(0, -1);
      setDemoHistory((h) => [
        ...h,
        {
          step: h.length + 1,
          op: 'pop',
          value: popped,
          stack: nextStack,
          result: popped,
          sourceLine: null,
        },
      ]);
      return nextStack;
    });
  }, []);

  const handleTryPeek = useCallback(() => {
    if (demoStack.length === 0) {
      setDemoHistory((h) => [
        ...h,
        {
          step: h.length + 1,
          op: 'peek',
          value: null,
          stack: [],
          result: null,
          error: 'Stack Underflow: cannot call peek() on an empty stack.',
          sourceLine: null,
        },
      ]);
      return;
    }
    const topVal = demoStack[demoStack.length - 1];
    setDemoHistory((h) => [
      ...h,
      {
        step: h.length + 1,
        op: 'peek',
        value: topVal,
        stack: [...demoStack],
        result: topVal,
        sourceLine: null,
      },
    ]);
  }, [demoStack]);

  const handleTryIsEmpty = useCallback(() => {
    const empty = demoStack.length === 0;
    setDemoHistory((h) => [
      ...h,
      {
        step: h.length + 1,
        op: 'is_empty',
        value: null,
        stack: [...demoStack],
        result: empty,
        sourceLine: null,
      },
    ]);
  }, [demoStack]);

  const handleResetDemo = useCallback(() => {
    setDemoStack(INITIAL_DEMO_STACK);
    setDemoHistory([]);
  }, []);

  // Checkpoint 1 Actions (Step 5)
  const handleVerifyCheckpoint = useCallback(() => {
    if (!cpChoice) return;
    if (cpChoice === CHECKPOINT_CORRECT_ID) {
      setCpStatus('passed');
      markStepCompleted(5);
    } else {
      setCpStatus('wrong');
      setCpHintsUsed((prev) => Math.min(3, Math.max(1, prev + 1)));
    }
  }, [cpChoice, markStepCompleted]);

  // Mode A & Mode B Execution (Steps 6 & 7)
  const handleRunWalkthrough = useCallback(async () => {
    const res = await executeCode({
      code: walkthroughCode,
      input: '',
      mode: 'walkthrough',
    });
    const recordedEvents = res?.events || [];
    timeline.startPlaybackFromBeginning(recordedEvents.length);
    if (res?.ok && recordedEvents.length > 0) {
      markStepCompleted(6);
    }
  }, [executeCode, walkthroughCode, timeline, markStepCompleted]);

  const handleRunChallenge = useCallback(async () => {
    const res = await executeCode({
      code: challengeCode,
      input: challengeInput,
      mode: 'challenge',
    });
    const recordedEvents = res?.events || [];
    timeline.startPlaybackFromBeginning(recordedEvents.length);
  }, [executeCode, challengeCode, challengeInput, timeline]);

  const handleSubmitChallenge = useCallback(async () => {
    const report = await submitChallenge({ code: challengeCode });
    const firstTraceLen =
      (report?.results?.find((r) => !r.passed) || report?.results?.[0])?.events
        ?.length || 0;
    timeline.startPlaybackFromBeginning(firstTraceLen);
    if (report?.allPassed && report?.usedStackInSuite) {
      markStepCompleted(7);
    }
  }, [submitChallenge, challengeCode, timeline, markStepCompleted]);

  // Step 8 Final Assignment Execution
  const handleRunAssignment = useCallback(async () => {
    const res = await executeCode({
      code: assignmentCode,
      input: assignmentInput,
      mode: 'assignment',
    });
    timeline.startPlaybackFromBeginning(res?.events?.length || 0);
  }, [executeCode, assignmentCode, assignmentInput, timeline]);

  const handleSubmitAssignment = useCallback(async () => {
    const report = await submitAssignment({ code: assignmentCode });
    const firstTraceLen =
      (report?.results?.find((r) => !r.passed) || report?.results?.[0])?.events
        ?.length || 0;
    timeline.startPlaybackFromBeginning(firstTraceLen);

    const quizAllRight =
      quizSubmitted &&
      ASSIGNMENT_QUIZ_QUESTIONS.every((q) => quizAnswers[q.id] === q.correctId);
    if (report?.allPassed && report?.usedStackInSuite && quizAllRight) {
      markStepCompleted(8);
    }
  }, [
    submitAssignment,
    assignmentCode,
    timeline,
    quizSubmitted,
    quizAnswers,
    markStepCompleted,
  ]);

  const handleSubmitQuiz = useCallback(() => {
    setQuizSubmitted(true);
    const quizAllRight = ASSIGNMENT_QUIZ_QUESTIONS.every(
      (q) => quizAnswers[q.id] === q.correctId
    );
    if (
      quizAllRight &&
      assignmentReport?.allPassed &&
      assignmentReport?.usedStackInSuite
    ) {
      markStepCompleted(8);
    }
  }, [quizAnswers, assignmentReport, markStepCompleted]);

  const handleInspectTestResult = useCallback(
    (testResult) => {
      inspectTestResult(testResult);
      timeline.startPlaybackFromBeginning(testResult?.events?.length || 0);
    },
    [inspectTestResult, timeline]
  );

  // Reset active step vs full lesson
  const handleResetCurrentStep = useCallback(() => {
    if (lessonStep <= 4) {
      handleResetDemo();
    } else if (lessonStep === 5) {
      setCpChoice('');
      setCpStatus('idle');
      setCpHintsUsed(0);
    } else if (lessonStep === 6) {
      timeline.reset();
      clearExecution();
      setWalkthroughCode(GUIDED_WALKTHROUGH_TASK.starterCode);
    } else if (lessonStep === 7) {
      timeline.reset();
      clearExecution();
      setChallengeCode(BALANCED_BRACKETS_TASK.starterCode);
      setChallengeInput(BALANCED_BRACKETS_TASK.defaultInput);
    } else if (lessonStep === 8) {
      timeline.reset();
      clearExecution();
      setAssignmentCode(FINAL_ASSIGNMENT_TASK.starterCode);
      setAssignmentInput(FINAL_ASSIGNMENT_TASK.defaultInput);
      setQuizAnswers({});
      setQuizSubmitted(false);
      setAssignHintsUsed(0);
    }
  }, [lessonStep, handleResetDemo, timeline, clearExecution]);

  const handleResetLesson = useCallback(() => {
    timeline.reset();
    clearExecution();
    setDemoStack(INITIAL_DEMO_STACK);
    setDemoHistory([]);
    setCpChoice('');
    setCpStatus('idle');
    setCpHintsUsed(0);
    setWalkthroughCode(GUIDED_WALKTHROUGH_TASK.starterCode);
    setChallengeCode(BALANCED_BRACKETS_TASK.starterCode);
    setChallengeInput(BALANCED_BRACKETS_TASK.defaultInput);
    setAssignmentCode(FINAL_ASSIGNMENT_TASK.starterCode);
    setAssignmentInput(FINAL_ASSIGNMENT_TASK.defaultInput);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setAssignHintsUsed(0);
    setLessonStep(1);
    setCompletedStepIds(new Set([1]));
  }, [timeline, clearExecution]);

  // Compute Simo Character Companion props dynamically per step & state
  const lastDemoEvent =
    demoHistory.length > 0 ? demoHistory[demoHistory.length - 1] : null;

  const simoState = useMemo(() => {
    // Steps 1-4: Concept Explorer
    if (lessonStep === 1) {
      return buildSimoFromEvent(
        lastDemoEvent,
        'مقدمة: ما هو المكدس (Stack)؟',
        'أهلاً! لنرَ كيف يعمل مبدأ LIFO.',
        'المكدس مثل كومة الأطباق: آخر عنصر يدخل هو أول عنصر يخرج! جرّب push(30) و pop() الآن لترى بنفسك.'
      );
    }
    if (lessonStep === 2) {
      return buildSimoFromEvent(
        lastDemoEvent,
        'عملية الإضافة • Push(value)',
        'نضع العناصر الجديدة دائماً في الأعلى!',
        'أدخل أي قيمة واضغط push(...) وشاهد كيف يصبح العنصر الجديد هو TOP في المكدس.'
      );
    }
    if (lessonStep === 3) {
      return buildSimoFromEvent(
        lastDemoEvent,
        'عملية الحذف • Pop() والأخطاء',
        'الحذف يتم من القمة فقط!',
        'اضغط pop() حتى يفرغ المكدس، ثم جرّب الضغط مرة أخرى لتشاهد حالة Stack Underflow.'
      );
    }
    if (lessonStep === 4) {
      return buildSimoFromEvent(
        lastDemoEvent,
        'المعاينة والفحص • Peek & is_empty',
        'افحص المكدس دون تعديله!',
        'جرّب peek() لقراءة TOP دون حذفه، و is_empty() للتأكد إن كان المكدس فارغاً قبل الحذف.'
      );
    }

    // Step 5: Checkpoint 1
    if (lessonStep === 5) {
      const hintControls = {
        hintsUsed: cpHintsUsed,
        maxHints: 3,
        disabled: cpStatus === 'passed',
        onRequestHint: () => setCpHintsUsed((prev) => Math.min(3, prev + 1)),
        onGiveUp: () => {
          setCpStatus('revealed');
          setCpHintsUsed(3);
          setCpChoice(CHECKPOINT_CORRECT_ID);
          markStepCompleted(5);
        },
      };

      if (cpStatus === 'passed') {
        return {
          pose: 'celebrate',
          tone: 'success',
          kicker: '✓ أحسنت! لنكمل.',
          title: 'إجابة صحيحة: TOP = 8',
          body: 'بعد push(5) و push(12) أزلنا 12 عبر pop() فبقي [5]، ثم وضعنا 8 في الأعلى فأصبح TOP هو 8.',
          hintControls: null,
        };
      }
      if (cpStatus === 'revealed' || cpHintsUsed > 0) {
        const hint = CHECKPOINT_HINTS[Math.min(cpHintsUsed, 3) - 1];
        return {
          pose: 'hint',
          tone: 'hint',
          kicker: hint.kicker,
          title: hint.title,
          body: hint.body,
          hintControls,
        };
      }
      return {
        pose: 'wave',
        tone: 'default',
        kicker: 'توقع الناتج • نقطة تحقق 1',
        title: 'ما قيمة TOP بعد العمليات الأربع؟',
        body: 'تتبّع العمليات في اللوحة المجاورة واختر القيمة المتوقعة لـ TOP ثم اضغط «تحقق من التوقع».',
        hintControls,
      };
    }

    // Step 6: Mode A Guided Walkthrough
    if (lessonStep === 6) {
      if (timeline.currentEvent) {
        return buildSimoFromEvent(
          timeline.currentEvent,
          'الجولة الموجهة • Mode A',
          '',
          ''
        );
      }
      if (executionResult?.error) {
        return {
          pose: 'hint',
          tone: 'error',
          kicker: 'خطأ في تنفيذ بايثون',
          title: executionResult.errorType || 'Execution Error',
          body: executionResult.error,
          codeMeta: executionResult.errorLine
            ? { line: executionResult.errorLine }
            : null,
        };
      }
      if (executionResult?.ok) {
        return {
          pose: 'celebrate',
          tone: 'success',
          kicker: 'تم تسجيل كل عمليات المكدس!',
          title: 'الآن استكشف الخطوات خطوة بخطوة',
          body: 'استخدم أزرار التشغيل والتنقل لمراقبة كل سطر كود يتزامن مع المكدس والـ Console.',
        };
      }
      return {
        pose: 'wave',
        tone: 'default',
        kicker: 'الخطوة 6 • الجولة الموجهة بالكود',
        title: 'شاهد كود بايثون الحقيقي يعمل!',
        body: 'اضغط على زر «تشغيل Run» لتنفيذ الكود في المتصفح ومشاهدة كل عملية push و pop و peek مباشرة.',
      };
    }

    // Step 7: Mode B Balanced Brackets
    if (lessonStep === 7) {
      if (submissionReport?.allPassed && submissionReport?.usedStackInSuite) {
        return {
          pose: 'celebrate',
          tone: 'success',
          kicker: '✓ تحدي توازن الأقواس مكتمل!',
          title: `نجحت في ${submissionReport.passedCount} / ${submissionReport.totalCount} اختبارات`,
          body: submissionReport.methodMessageAr,
        };
      }
      if (timeline.currentEvent) {
        return buildSimoFromEvent(
          timeline.currentEvent,
          'تحدي الأقواس • تتبع الخطوة',
          '',
          ''
        );
      }
      if (submissionReport && !submissionReport.allPassed) {
        return {
          pose: 'hint',
          tone: 'hint',
          kicker: `النتيجة: ${submissionReport.passedCount} / ${submissionReport.totalCount}`,
          title: 'بعض الاختبارات تحتاج مراجعة',
          body:
            submissionReport.summaryDiagnostics?.[0]?.detailAr ||
            submissionReport.methodMessageAr,
        };
      }
      return {
        pose: 'wave',
        tone: 'default',
        kicker: 'الخطوة 7 • تحدي توازن الأقواس',
        title: 'اختبر فهمك في تحدٍ برمجي حقيقي',
        body: 'جرّب تشغيل الكود على الإدخال {[()()]} ثم اضغط «تقييم جميع الاختبارات» لاختبار حلك على 7 حالات.',
      };
    }

    // Step 8: Final Assignment
    const quizCorrect = ASSIGNMENT_QUIZ_QUESTIONS.filter(
      (q) => quizAnswers[q.id] === q.correctId
    ).length;
    const quizAllRight =
      quizSubmitted && quizCorrect === ASSIGNMENT_QUIZ_QUESTIONS.length;
    const codeAllRight = Boolean(
      assignmentReport?.allPassed && assignmentReport?.usedStackInSuite
    );

    const assignHintControls = {
      hintsUsed: assignHintsUsed,
      maxHints: 3,
      disabled: codeAllRight,
      onRequestHint: () => setAssignHintsUsed((prev) => Math.min(3, prev + 1)),
      onGiveUp: () => {
        setAssignHintsUsed(3);
        setAssignmentCode(FINAL_ASSIGNMENT_TASK.solutionCode);
      },
    };

    if (quizAllRight && codeAllRight) {
      return {
        pose: 'celebrate',
        tone: 'success',
        kicker: '🏆 أحسنت! أنهيت التكليف الختامي 100%',
        title: 'أتقنت بنية البيانات المكدس (Stack)!',
        body: 'اجتزت أسئلة الفهم الـ 3 ونجحت في تكليف عكس النص باستخدام push() و pop() عبر جميع الاختبارات.',
        hintControls: null,
      };
    }

    if (timeline.currentEvent) {
      return {
        ...buildSimoFromEvent(
          timeline.currentEvent,
          'التكليف الختامي • تتبع المكدس',
          '',
          ''
        ),
        hintControls: assignHintControls,
      };
    }

    if (assignHintsUsed > 0) {
      const h = FINAL_ASSIGNMENT_TASK.hints[Math.min(assignHintsUsed, 3) - 1];
      return {
        pose: 'hint',
        tone: 'hint',
        kicker: h.kicker,
        title: h.title,
        body: h.body,
        hintControls: assignHintControls,
      };
    }

    if (assignmentReport && (!assignmentReport.allPassed || !assignmentReport.usedStackInSuite)) {
      return {
        pose: 'hint',
        tone: 'hint',
        kicker: `اختبارات التكليف: ${assignmentReport.passedCount} / ${assignmentReport.totalCount}`,
        title: !assignmentReport.usedStackInSuite
          ? 'تأكد من استخدام push() و pop()'
          : 'اقتربت! راجع الكود وحاول مجدداً',
        body: 'تذكّر دفع كل حرف بـ push(ch) ثم سحب الأحرف بـ pop() ما دام المكدس غير فارغ.',
        hintControls: assignHintControls,
      };
    }

    if (quizSubmitted && !quizAllRight) {
      return {
        pose: 'hint',
        tone: 'hint',
        kicker: `أسئلة الفهم: ${quizCorrect} / 3`,
        title: 'راجع الإجابات المظلّلة باللون الأخضر',
        body: 'يمكنك تصحيح اختيارك ثم الانتقال لتبويب «تكليف بايثون العملي» لإكمال عكس النص بالمكدس.',
        hintControls: assignHintControls,
      };
    }

    return {
      pose: 'wave',
      tone: 'default',
      kicker: 'الخطوة 8 • التكليف الختامي',
      title: 'أثبت إتقانك للمكدس الآن!',
      body: 'أجب عن أسئلة الفهم السريعة الـ 3، ثم أكمل دالة عكس النص في بايثون باستخدام push و pop لتجتاز الدرس 100%.',
      hintControls: assignHintControls,
    };
  }, [
    lessonStep,
    lastDemoEvent,
    cpStatus,
    cpHintsUsed,
    timeline.currentEvent,
    executionResult,
    submissionReport,
    quizAnswers,
    quizSubmitted,
    assignmentReport,
    assignHintsUsed,
    markStepCompleted,
  ]);

  const busy = isRunning || isSubmitting;

  return (
    <div className="app-shell">
      <Header
        lessonSteps={LESSON_STEPS}
        currentStep={lessonStep}
        completedStepIds={completedStepIds}
        onSelectStep={goToLessonStep}
        onResetLesson={handleResetLesson}
        runtimeStatus={runtimeStatus}
        isRunning={isRunning}
        isSubmitting={isSubmitting}
      />

      {runtimeError && (
        <div className="runtime-error-alert" dir="rtl">
          تعذر تهيئة بيئة بايثون داخل المتصفح: {runtimeError}
        </div>
      )}

      {/* Main Split Stage matching Simular 17a-17f: Right = Simo Guide, Left = Simulation/IDE Stage */}
      <main className="simular-lesson-body" dir="ltr">
        <div className="simular-stage-column">
          {lessonStep <= 4 && (
            <LearningOverview
              activeStep={lessonStep}
              demoStack={demoStack}
              demoHistory={demoHistory}
              lastDemoEvent={lastDemoEvent}
              onTryPush={handleTryPush}
              onTryPop={handleTryPop}
              onTryPeek={handleTryPeek}
              onTryIsEmpty={handleTryIsEmpty}
              onResetDemo={handleResetDemo}
            />
          )}

          {lessonStep === 5 && (
            <CheckpointStage
              selectedChoice={cpChoice}
              onSelectChoice={(choice) => {
                setCpChoice(choice);
                if (cpStatus === 'wrong') setCpStatus('idle');
              }}
              status={cpStatus}
              hintsUsed={cpHintsUsed}
              onVerify={handleVerifyCheckpoint}
            />
          )}

          {lessonStep === 6 && (
            <div className="stage-card" dir="ltr">
              <div className="stage-card-topbar">
                <div className="stage-pills-group">
                  <span className="stage-pill stage-pill--teal">
                    MODE A • Guided Walkthrough
                  </span>
                  <span className="stage-pill stage-pill--muted">
                    Python 3 • Pyodide Web Worker
                  </span>
                </div>
                <span className="stage-topbar-meta">
                  Helpers: push(v), pop(), peek(), is_empty()
                </span>
              </div>

              <div className="stage-ide-split">
                <div className="stage-ide-left" dir="rtl">
                  <div className="ide-toolbar">
                    <div className="ide-action-buttons">
                      <button
                        type="button"
                        className="action-btn action-btn--run"
                        onClick={handleRunWalkthrough}
                        disabled={busy}
                      >
                        {isRunning ? (
                          <Loader2 size={14} className="spin-icon" />
                        ) : (
                          <Play size={14} />
                        )}
                        <span>تشغيل</span>
                        <span className="btn-en" dir="ltr">
                          Run
                        </span>
                      </button>

                      <button
                        type="button"
                        className="action-btn action-btn--reset"
                        onClick={handleResetCurrentStep}
                        disabled={busy}
                      >
                        <RotateCcw size={14} />
                        <span>إعادة الكود</span>
                      </button>
                    </div>
                  </div>

                  <CodeEditor
                    code={walkthroughCode}
                    onChange={setWalkthroughCode}
                    activeLine={timeline.activeLine}
                    errorLine={executionResult?.errorLine ?? null}
                  />

                  <ConsoleOutput
                    executionResult={executionResult}
                    isRunning={isRunning}
                    isSubmitting={isSubmitting}
                  />
                </div>

                <div className="stage-ide-right" dir="rtl">
                  <StackView
                    stack={timeline.currentStack}
                    currentEvent={timeline.currentEvent}
                    currentStep={timeline.currentStep}
                    totalSteps={timeline.totalSteps}
                    hasExecuted={Boolean(executionResult)}
                    compact={true}
                  />

                  <TimelineControls
                    currentStep={timeline.currentStep}
                    totalSteps={timeline.totalSteps}
                    isPlaying={timeline.isPlaying}
                    speed={timeline.speed}
                    onTogglePlay={timeline.togglePlay}
                    onNext={timeline.nextStep}
                    onPrev={timeline.prevStep}
                    onReset={timeline.reset}
                    onChangeSpeed={timeline.setSpeed}
                    onGoToStep={timeline.goToStep}
                  />

                  <StepExplanation
                    currentEvent={timeline.currentEvent}
                    hasExecuted={Boolean(executionResult)}
                  />
                </div>
              </div>
            </div>
          )}

          {lessonStep === 7 && (
            <div className="stage-card" dir="ltr">
              <div className="stage-card-topbar">
                <div className="stage-pills-group">
                  <span className="stage-pill stage-pill--teal">
                    MODE B • Check Balanced Brackets
                  </span>
                  {submissionReport?.allPassed ? (
                    <span className="stage-pill stage-pill--green">
                      {submissionReport.passedCount}/{submissionReport.totalCount}{' '}
                      Tests Passed
                    </span>
                  ) : (
                    <span className="stage-pill stage-pill--amber">
                      Coding Challenge • 7 Tests
                    </span>
                  )}
                </div>
                <span className="stage-topbar-meta">
                  Input: {JSON.stringify(activeInputLabel || challengeInput)}
                </span>
              </div>

              <div className="stage-ide-split">
                <div className="stage-ide-left" dir="rtl">
                  <CodeTask
                    inputValue={challengeInput}
                    onChangeInput={setChallengeInput}
                    singleEvaluation={singleEvaluation}
                    submissionReport={submissionReport}
                    activeInputLabel={activeInputLabel}
                    onInspectTestResult={handleInspectTestResult}
                  />

                  <div className="ide-toolbar">
                    <div className="ide-action-buttons">
                      <button
                        type="button"
                        className="action-btn action-btn--run"
                        onClick={handleRunChallenge}
                        disabled={busy}
                      >
                        {isRunning ? (
                          <Loader2 size={14} className="spin-icon" />
                        ) : (
                          <Play size={14} />
                        )}
                        <span>تشغيل</span>
                        <span className="btn-en" dir="ltr">
                          Run
                        </span>
                      </button>

                      <button
                        type="button"
                        className="action-btn action-btn--submit"
                        onClick={handleSubmitChallenge}
                        disabled={busy}
                      >
                        {isSubmitting ? (
                          <Loader2 size={14} className="spin-icon" />
                        ) : (
                          <Send size={14} />
                        )}
                        <span>تقييم جميع الاختبارات</span>
                        <span className="btn-en" dir="ltr">
                          Submit
                        </span>
                      </button>

                      <button
                        type="button"
                        className="action-btn action-btn--reset"
                        onClick={handleResetCurrentStep}
                        disabled={busy}
                      >
                        <RotateCcw size={14} />
                        <span>إعادة</span>
                      </button>
                    </div>
                  </div>

                  <CodeEditor
                    code={challengeCode}
                    onChange={setChallengeCode}
                    activeLine={timeline.activeLine}
                    errorLine={executionResult?.errorLine ?? null}
                  />

                  <ConsoleOutput
                    executionResult={executionResult}
                    isRunning={isRunning}
                    isSubmitting={isSubmitting}
                  />
                </div>

                <div className="stage-ide-right" dir="rtl">
                  <StackView
                    stack={timeline.currentStack}
                    currentEvent={timeline.currentEvent}
                    currentStep={timeline.currentStep}
                    totalSteps={timeline.totalSteps}
                    hasExecuted={Boolean(executionResult)}
                    compact={true}
                  />

                  <TimelineControls
                    currentStep={timeline.currentStep}
                    totalSteps={timeline.totalSteps}
                    isPlaying={timeline.isPlaying}
                    speed={timeline.speed}
                    onTogglePlay={timeline.togglePlay}
                    onNext={timeline.nextStep}
                    onPrev={timeline.prevStep}
                    onReset={timeline.reset}
                    onChangeSpeed={timeline.setSpeed}
                    onGoToStep={timeline.goToStep}
                  />

                  <StepExplanation
                    currentEvent={timeline.currentEvent}
                    hasExecuted={Boolean(executionResult)}
                  />
                </div>
              </div>
            </div>
          )}

          {lessonStep === 8 && (
            <AssignmentStage
              quizAnswers={quizAnswers}
              quizSubmitted={quizSubmitted}
              onSelectQuizAnswer={(qId, optId) =>
                setQuizAnswers((prev) => ({ ...prev, [qId]: optId }))
              }
              onSubmitQuiz={handleSubmitQuiz}
              code={assignmentCode}
              onChangeCode={setAssignmentCode}
              inputValue={assignmentInput}
              onChangeInput={setAssignmentInput}
              onRunCode={handleRunAssignment}
              onSubmitCode={handleSubmitAssignment}
              onResetCode={handleResetCurrentStep}
              onApplySolution={() =>
                setAssignmentCode(FINAL_ASSIGNMENT_TASK.solutionCode)
              }
              showApplySolution={assignHintsUsed >= 2}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
              executionResult={executionResult}
              assignmentReport={assignmentReport}
              timeline={timeline}
              onInspectTestResult={handleInspectTestResult}
            />
          )}
        </div>

        {/* Right Companion Column: Simo Owl Character + Thought Bubble */}
        <SimoGuide
          pose={simoState.pose}
          tone={simoState.tone}
          kicker={simoState.kicker}
          title={simoState.title}
          body={simoState.body}
          codeMeta={simoState.codeMeta}
          hintControls={simoState.hintControls}
        />
      </main>

      {/* Bottom Fixed Simular Control Bar (Exact match to 17a-17f) */}
      <footer className="simular-bottom-bar-wrap" dir="rtl">
        <div className="simular-bottom-bar">
          <div className="bottom-bar-right">
            <button
              type="button"
              className="bb-btn bb-btn--secondary"
              disabled={lessonStep <= 1}
              onClick={() => goToLessonStep(lessonStep - 1)}
            >
              السابق
            </button>

            <button
              type="button"
              className="bb-btn bb-btn--primary"
              disabled={lessonStep >= LESSON_STEPS.length}
              onClick={() => goToLessonStep(lessonStep + 1)}
            >
              <span>التالي</span>
              <ArrowLeft size={15} />
            </button>

            <button
              type="button"
              className="bb-btn bb-btn--ghost"
              onClick={handleResetCurrentStep}
              title="إعادة الخطوة الحالية"
            >
              <RotateCcw size={14} />
              <span>إعادة</span>
            </button>
          </div>

          <div className="bottom-bar-center">
            <span>Space = التالي • الأسهم = خطوة</span>
          </div>

          <div className="bottom-bar-left" dir="ltr">
            <div className="bb-speed-group" aria-label="Playback speed">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`bb-speed-btn ${
                    timeline.speed === opt ? 'is-active' : ''
                  }`}
                  onClick={() => timeline.setSpeed(opt)}
                >
                  {opt}x
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`bb-code-toggle ${lessonStep >= 6 ? 'is-active' : ''}`}
              onClick={() => goToLessonStep(lessonStep < 6 ? 6 : 1)}
            >
              <Code2 size={15} />
              <span>{lessonStep < 6 ? 'عرض الكود' : 'العودة للشرح'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
