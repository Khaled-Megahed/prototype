import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { StackView } from './StackView';
import { StepExplanation } from './StepExplanation';

const INITIAL_DEMO_STACK = [10, 20];

const STEP_CONTENT = {
  1: {
    kicker: 'الخطوة 1 • مفهوم المكدس',
    sig: 'LIFO • Last In, First Out',
    titlePrefix: 'ما هو المكدس',
    titleAccent: 'وكيف يعمل؟',
    lead: 'المكدس (Stack) هو بنية بيانات خطية تتميز بأن إضافة العناصر وحذفها يحدثان من طرف واحد فقط يُسمى القمة (Top).',
    does: 'يخزن العناصر فوق بعضها بترتيب زمني من الأسفل إلى الأعلى.',
    changes: 'أي عنصر جديد يوضع فوق القمة، وأي حذف يزيل العنصر الموجود في القمة فقط.',
    understand: 'آخر عنصر يدخل هو أول عنصر يخرج (LIFO) — تماماً مثل تكديس الأطباق!',
  },
  2: {
    kicker: 'الخطوة 2 • عملية الإضافة',
    sig: 'push(value)',
    titlePrefix: 'الإضافة إلى القمة',
    titleAccent: 'Push(value)',
    lead: 'تضيف دالة push(value) عنصراً جديداً إلى أعلى المكدس مباشرة، ليصبح هو العنصر العلوي الجديد (Top).',
    does: 'تضع القيمة الجديدة فوق جميع العناصر الموجودة في المكدس.',
    changes: 'يزداد عدد العناصر بمقدار 1، وينتقل مؤشر Top إلى العنصر المضاف.',
    understand: 'لا يمكنك الإضافة في الأسفل أو المنتصف؛ الإضافة دائماً في Top.',
  },
  3: {
    kicker: 'الخطوة 3 • عملية الحذف',
    sig: 'pop()',
    titlePrefix: 'الحذف من القمة',
    titleAccent: 'Pop()',
    lead: 'تُزيل دالة pop() العنصر الموجود في أعلى المكدس وتُرجع قيمته، ليصبح العنصر الذي يليه في الأسفل هو القمة الجديدة.',
    does: 'تحذف آخر عنصر تم إدخاله وتُرجع قيمته للبرنامج.',
    changes: 'ينقص عدد العناصر بمقدار 1، ويعود مؤشر Top خطوة للأسفل.',
    understand: 'محاولة pop() على مكدس فارغ تسبب Stack Underflow؛ وامتلأه فوق السعة يسبب Stack Overflow.',
  },
  4: {
    kicker: 'الخطوة 4 • المعاينة والفحص',
    sig: 'peek() & is_empty()',
    titlePrefix: 'فحص المكدس دون تعديله',
    titleAccent: 'Peek & is_empty',
    lead: 'تقرأ peek() العنصر العلوي دون حذفه، بينما تتحقق is_empty() مما إذا كان المكدس فارغاً قبل الحذف لتفادي الأخطاء.',
    does: 'peek() تُرجع Top كما هو؛ و is_empty() تُرجع True أو False.',
    changes: 'لا تضيفان ولا تحذفان أي عنصر؛ حالة المكدس تبقى ثابتة تماماً.',
    understand: 'استخدم is_empty() قبل pop() أو peek() لحماية برنامجك من الأخطاء.',
  },
};

export function LearningOverview({ activeStep }) {
  const [demoStack, setDemoStack] = useState(INITIAL_DEMO_STACK);
  const [pushInput, setPushInput] = useState('30');
  const [stepCount, setStepCount] = useState(0);
  const [lastEvent, setLastEvent] = useState(null);

  const info = STEP_CONTENT[activeStep] || STEP_CONTENT[1];

  const handleTryPush = (customVal) => {
    const raw = customVal !== undefined ? String(customVal) : pushInput.trim();
    if (!raw) return;
    const parsed = /^-?\d+$/.test(raw) ? Number(raw) : raw;
    const nextStack = [...demoStack, parsed];
    const nextStep = stepCount + 1;
    setDemoStack(nextStack);
    setStepCount(nextStep);
    setLastEvent({
      step: nextStep,
      op: 'push',
      value: parsed,
      stack: nextStack,
      result: null,
      sourceLine: null,
    });
    if (customVal === undefined && /^-?\d+$/.test(raw)) {
      setPushInput(String(Number(raw) + 10));
    }
  };

  const handleTryPop = () => {
    const nextStep = stepCount + 1;
    if (demoStack.length === 0) {
      setStepCount(nextStep);
      setLastEvent({
        step: nextStep,
        op: 'pop',
        value: null,
        stack: [],
        result: null,
        error: 'Stack Underflow: cannot call pop() on an empty stack.',
        sourceLine: null,
      });
      return;
    }
    const popped = demoStack[demoStack.length - 1];
    const nextStack = demoStack.slice(0, -1);
    setDemoStack(nextStack);
    setStepCount(nextStep);
    setLastEvent({
      step: nextStep,
      op: 'pop',
      value: popped,
      stack: nextStack,
      result: popped,
      sourceLine: null,
    });
  };

  const handleTryPeek = () => {
    const nextStep = stepCount + 1;
    if (demoStack.length === 0) {
      setStepCount(nextStep);
      setLastEvent({
        step: nextStep,
        op: 'peek',
        value: null,
        stack: [],
        result: null,
        error: 'Stack Underflow: cannot call peek() on an empty stack.',
        sourceLine: null,
      });
      return;
    }
    const topVal = demoStack[demoStack.length - 1];
    setStepCount(nextStep);
    setLastEvent({
      step: nextStep,
      op: 'peek',
      value: topVal,
      stack: [...demoStack],
      result: topVal,
      sourceLine: null,
    });
  };

  const handleTryIsEmpty = () => {
    const nextStep = stepCount + 1;
    const empty = demoStack.length === 0;
    setStepCount(nextStep);
    setLastEvent({
      step: nextStep,
      op: 'is_empty',
      value: null,
      stack: [...demoStack],
      result: empty,
      sourceLine: null,
    });
  };

  const handleResetDemo = () => {
    setDemoStack(INITIAL_DEMO_STACK);
    setStepCount(0);
    setLastEvent(null);
  };

  return (
    <section className="concept-stage-grid" dir="ltr" aria-label="Interactive Concept Step">
      {/* Left Side visually in LTR grid (Explanation + Try Controls) */}
      <div className="concept-panel" dir="rtl">
        <div className="concept-top">
          <div className="concept-badge-row">
            <span className="concept-kicker">
              <Sparkles size={14} />
              {info.kicker}
            </span>
            <code className="concept-code-sig" dir="ltr">
              {info.sig}
            </code>
          </div>

          <h2 className="concept-headline">
            {info.titlePrefix}{' '}
            <span className="concept-headline-accent">{info.titleAccent}</span>
          </h2>

          <p className="concept-lead">{info.lead}</p>

          {activeStep === 1 && (
            <div className="lifo-callout">
              <span className="lifo-badge" dir="ltr">
                LIFO — Last In, First Out
              </span>
              <p>
                تخيل كومة أطباق: عندما تضع طبقاً جديداً تضعه في الأعلى، وعندما
                تأخذ طبقاً تأخذ الطبق العلوي أولاً — آخر ما يدخل أول ما يخرج!
              </p>
            </div>
          )}

          <div className="concept-details-grid">
            <div className="detail-tile">
              <span className="detail-tile-label">ماذا يفعل؟</span>
              <p>{info.does}</p>
            </div>
            <div className="detail-tile">
              <span className="detail-tile-label">ما يتغير في المكدس؟</span>
              <p>{info.changes}</p>
            </div>
            <div className="detail-tile">
              <span className="detail-tile-label">ما يجب فهمه</span>
              <p>{info.understand}</p>
            </div>
          </div>

          {activeStep === 3 && (
            <div className="edge-note-box">
              <AlertTriangle size={16} />
              <div>
                <strong>Stack Underflow vs Overflow:</strong> استدعاء{' '}
                <code dir="ltr">pop()</code> على مكدس فارغ يسبب{' '}
                <strong>Underflow</strong>، أما محاولة الإضافة لمكدس ممتلئ سعته
                محدودة فتسبب <strong>Overflow</strong>. جرّب تفريغ المكدس ثم
                اضغط <code dir="ltr">pop()</code> لترى النتيجة!
              </div>
            </div>
          )}
        </div>

        {/* Interactive Explore Controls tailored to the active step */}
        <div className="try-box">
          <div className="try-box-header">
            <span className="try-box-title">
              <Layers size={15} />
              لا تحفظ.. جرّب بنفسك الآن!
            </span>
            <code className="try-code-preview" dir="ltr">
              {lastEvent
                ? `${lastEvent.op}(${
                    lastEvent.op === 'push' ? JSON.stringify(lastEvent.value) : ''
                  })`
                : 'stack = [10, 20]'}
            </code>
          </div>

          <div className="try-controls-row">
            {(activeStep === 1 || activeStep === 2 || activeStep === 4) && (
              <>
                {activeStep === 2 && (
                  <input
                    type="text"
                    dir="ltr"
                    className="try-input"
                    value={pushInput}
                    onChange={(e) => setPushInput(e.target.value)}
                    aria-label="Value to push"
                    placeholder="30"
                  />
                )}
                <button
                  type="button"
                  className="try-btn try-btn--push"
                  onClick={() =>
                    handleTryPush(activeStep === 2 ? undefined : 30)
                  }
                >
                  <ArrowDown size={15} />
                  <span dir="ltr">
                    push({activeStep === 2 ? pushInput || '30' : '30'})
                  </span>
                </button>
              </>
            )}

            {(activeStep === 1 || activeStep === 3 || activeStep === 4) && (
              <button
                type="button"
                className="try-btn try-btn--pop"
                onClick={handleTryPop}
              >
                <ArrowUp size={15} />
                <span dir="ltr">pop()</span>
              </button>
            )}

            {activeStep === 3 && (
              <button
                type="button"
                className="try-btn try-btn--push"
                onClick={() => handleTryPush(40)}
              >
                <ArrowDown size={15} />
                <span dir="ltr">push(40)</span>
              </button>
            )}

            {activeStep === 4 && (
              <>
                <button
                  type="button"
                  className="try-btn try-btn--peek"
                  onClick={handleTryPeek}
                >
                  <Eye size={15} />
                  <span dir="ltr">peek()</span>
                </button>
                <button
                  type="button"
                  className="try-btn try-btn--check"
                  onClick={handleTryIsEmpty}
                >
                  <CheckCircle2 size={15} />
                  <span dir="ltr">is_empty()</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="try-btn try-btn--muted"
              onClick={handleResetDemo}
              title="إعادة ضبط المكدس التجريبي"
            >
              <RotateCcw size={14} />
              <span>إعادة</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Side: Live Stack Visualization + Step Explanation (or Plates Analogy on Step 1) */}
      <div className="concept-visual-col" dir="rtl">
        {activeStep === 1 && (
          <div className="plates-analogy-card">
            <svg
              viewBox="0 0 340 165"
              className="plates-svg"
              role="img"
              aria-label="LIFO stacked plates visual"
            >
              <defs>
                <linearGradient id="topPlateGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0d9488" />
                  <stop offset="100%" stopColor="#14e6c8" />
                </linearGradient>
              </defs>
              <path
                d="M72 30 V142 C72 148 77 153 83 153 H225 C231 153 236 148 236 142 V30"
                fill="none"
                stroke="rgba(20, 230, 200, 0.4)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect x="90" y="122" width="128" height="22" rx="7" fill="#0c2128" stroke="rgba(20,230,200,0.3)" strokeWidth="1.5" />
              <text x="154" y="137" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#cbd5e1">
                الطبق 1 (دخل أولاً)
              </text>

              <rect x="90" y="92" width="128" height="22" rx="7" fill="#102c35" stroke="rgba(20,230,200,0.45)" strokeWidth="1.5" />
              <text x="154" y="107" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#e2e8f0">
                الطبق 2
              </text>

              <rect x="90" y="60" width="128" height="24" rx="7" fill="url(#topPlateGrad)" />
              <text x="154" y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#031519">
                الطبق 3 (TOP)
              </text>

              <path d="M124 16 V50" stroke="#14e6c8" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M118 44 L124 52 L130 44" fill="none" stroke="#14e6c8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <text x="98" y="14" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14e6c8">
                Push
              </text>

              <path d="M184 52 V18" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M178 24 L184 16 L190 24" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <text x="208" y="14" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fbbf24">
                Pop
              </text>

              <line x1="252" y1="72" x2="226" y2="72" stroke="#f59e0b" strokeWidth="2" />
              <polygon points="226,72 233,68 233,76" fill="#f59e0b" />
              <text x="290" y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fbbf24">
                TOP
              </text>
            </svg>
          </div>
        )}

        <StackView
          stack={demoStack}
          currentEvent={lastEvent}
          currentStep={stepCount}
          totalSteps={stepCount}
          hasExecuted={true}
        />

        <StepExplanation currentEvent={lastEvent} hasExecuted={true} />
      </div>
    </section>
  );
}
