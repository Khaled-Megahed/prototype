import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  RotateCcw,
} from 'lucide-react';
import { StackView } from './StackView';

const STEP_META = {
  1: {
    pill: 'STACK • LIFO (Last In, First Out)',
    status: 'Interactive Intro',
    rightMeta: 'All operations happen at TOP',
  },
  2: {
    pill: 'OPERATION • push(value)',
    status: 'Try Adding Elements',
    rightMeta: 'Time Complexity: O(1)',
  },
  3: {
    pill: 'OPERATION • pop() & Edge Cases',
    status: 'Try Removing & Underflow',
    rightMeta: 'Time Complexity: O(1)',
  },
  4: {
    pill: 'INSPECT • peek() & is_empty()',
    status: 'Read Without Modifying',
    rightMeta: 'Non-destructive • O(1)',
  },
};

export function LearningOverview({
  activeStep,
  demoStack,
  demoHistory,
  lastDemoEvent,
  onTryPush,
  onTryPop,
  onTryPeek,
  onTryIsEmpty,
  onResetDemo,
}) {
  const [pushInput, setPushInput] = useState('30');
  const meta = STEP_META[activeStep] || STEP_META[1];

  const handlePushClick = (overrideVal) => {
    const raw = overrideVal !== undefined ? String(overrideVal) : pushInput.trim();
    if (!raw) return;
    onTryPush(raw);
    if (overrideVal === undefined && /^-?\d+$/.test(raw)) {
      setPushInput(String(Number(raw) + 10));
    }
  };

  return (
    <div className="stage-card" dir="ltr">
      {/* Top Status Strip matching Simular 17a */}
      <div className="stage-card-topbar">
        <div className="stage-pills-group">
          <span className="stage-pill stage-pill--teal">{meta.pill}</span>
          <span className="stage-pill stage-pill--muted">{meta.status}</span>
        </div>
        <span className="stage-topbar-meta">{meta.rightMeta}</span>
      </div>

      {/* Main Split Inner Area: Interactive Control / Concept Panel + Live Stack Container */}
      <div className="stage-split-two">
        {/* Left Sub-panel: Interactive Concept Lab */}
        <div className="stage-subpanel stage-subpanel--wide" dir="rtl">
          <div className="subpanel-header" dir="ltr">
            <span>
              {activeStep === 1 && 'LIFO Analogy & Interactive Plates'}
              {activeStep === 2 && 'Push(value) Interactive Lab'}
              {activeStep === 3 && 'Pop() & Underflow / Overflow Lab'}
              {activeStep === 4 && 'Peek() & is_empty() Inspector'}
            </span>
            <span className="subpanel-count">
              {demoStack.length} {demoStack.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="concept-inner-content">
            {activeStep === 1 && (
              <div className="step1-plates-wrap">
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
                    stroke="rgba(20, 230, 200, 0.42)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <rect x="90" y="122" width="128" height="22" rx="7" fill="#0d1e24" stroke="rgba(20,230,200,0.3)" strokeWidth="1.5" />
                  <text x="154" y="137" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#cbd5e1">
                    الطبق 1 (دخل أولاً)
                  </text>
                  <rect x="90" y="92" width="128" height="22" rx="7" fill="#102b33" stroke="rgba(20,230,200,0.45)" strokeWidth="1.5" />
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

                <div className="concept-rule-strip">
                  <strong>قاعدة LIFO:</strong> آخر طبق تضعه فوق الكومة هو أول طبق
                  تأخذه! جرّب الأزرار بالأسفل لترى ذلك على المكدس الحي.
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="concept-cards-mini">
                <div className="mini-fact-card">
                  <span className="mini-fact-kicker">ماذا تفعل؟</span>
                  <p>تضيف العنصر الجديد مباشرة فوق القمة (Top).</p>
                </div>
                <div className="mini-fact-card">
                  <span className="mini-fact-kicker">ما يتغير في المكدس؟</span>
                  <p>يزداد حجم المكدس بمقدار 1 ويصبح العنصر المضاف هو Top الجديد.</p>
                </div>
                <div className="mini-fact-card">
                  <span className="mini-fact-kicker">مثال بايثون</span>
                  <code dir="ltr">push({pushInput || '30'})  # Top = {pushInput || '30'}</code>
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="concept-cards-mini">
                <div className="mini-fact-card">
                  <span className="mini-fact-kicker">عملية pop()</span>
                  <p>تحذف العنصر العلوي فقط وتُرجع قيمته، ويصبح العنصر أسفله هو Top.</p>
                </div>
                <div className="mini-fact-card mini-fact-card--warn">
                  <span className="mini-fact-kicker">
                    <AlertTriangle size={13} /> Stack Underflow
                  </span>
                  <p>
                    محاولة <code dir="ltr">pop()</code> عندما يكون المكدس فارغاً
                    تُطلق خطأ <code dir="ltr">IndexError</code>. جرّب إفراغ المكدس
                    والضغط مجدداً!
                  </p>
                </div>
                <div className="mini-fact-card">
                  <span className="mini-fact-kicker">Stack Overflow</span>
                  <p>
                    في المكدسات ذات السعة المحدودة (أو التكرار اللانهائي)، محاولة
                    الإضافة لمكدس ممتلئ تسبب Overflow.
                  </p>
                </div>
              </div>
            )}

            {activeStep === 4 && (
              <div className="concept-cards-mini">
                <div className="mini-fact-card">
                  <span className="mini-fact-kicker">عملية peek()</span>
                  <p>تقرأ قيمة Top دون حذفه — حجم المكدس وعناصره لا تتغير أبداً.</p>
                </div>
                <div className="mini-fact-card">
                  <span className="mini-fact-kicker">عملية is_empty()</span>
                  <p>تُرجع True إذا كان المكدس فارغاً و False إذا احتوى عناصر.</p>
                </div>
                <div className="mini-fact-card">
                  <span className="mini-fact-kicker">أفضل ممارسة</span>
                  <code dir="ltr">if not is_empty(): top = pop()</code>
                </div>
              </div>
            )}

            {/* Interactive Action Buttons inside Panel */}
            <div className="lab-action-row">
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

              {(activeStep === 1 || activeStep === 2 || activeStep === 4) && (
                <button
                  type="button"
                  className="try-btn try-btn--push"
                  onClick={() =>
                    handlePushClick(activeStep === 2 ? undefined : 30)
                  }
                >
                  <ArrowDown size={15} />
                  <span dir="ltr">
                    push({activeStep === 2 ? pushInput || '30' : '30'})
                  </span>
                </button>
              )}

              {(activeStep === 1 || activeStep === 3 || activeStep === 4) && (
                <button
                  type="button"
                  className="try-btn try-btn--pop"
                  onClick={onTryPop}
                >
                  <ArrowUp size={15} />
                  <span dir="ltr">pop()</span>
                </button>
              )}

              {activeStep === 3 && (
                <button
                  type="button"
                  className="try-btn try-btn--push"
                  onClick={() => handlePushClick(40)}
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
                    onClick={onTryPeek}
                  >
                    <Eye size={15} />
                    <span dir="ltr">peek()</span>
                  </button>
                  <button
                    type="button"
                    className="try-btn try-btn--check"
                    onClick={onTryIsEmpty}
                  >
                    <CheckCircle2 size={15} />
                    <span dir="ltr">is_empty()</span>
                  </button>
                </>
              )}

              <button
                type="button"
                className="try-btn try-btn--muted"
                onClick={onResetDemo}
              >
                <RotateCcw size={14} />
                <span>إعادة</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Sub-panel: Live Stack State (like CPU panel in 17a) */}
        <div className="stage-subpanel stage-subpanel--stack" dir="rtl">
          <StackView
            stack={demoStack}
            currentEvent={lastDemoEvent}
            currentStep={demoHistory.length}
            totalSteps={demoHistory.length}
            hasExecuted={true}
            compact={true}
          />
        </div>
      </div>

      {/* Bottom Trace Strip (like Gantt Timeline bar in 17a) */}
      <div className="stage-bottom-trace" dir="ltr">
        <div className="trace-strip-head">
          <span>Operations Trace</span>
          <span className="trace-strip-t">
            ops = {demoHistory.length} • Top ={' '}
            {demoStack.length > 0 ? JSON.stringify(demoStack[demoStack.length - 1]) : 'Empty'}
          </span>
        </div>
        <div className="trace-strip-pills">
          {demoHistory.length === 0 ? (
            <span className="trace-empty-hint">
              Click any operation button above (push, pop, peek, is_empty) to watch live events here...
            </span>
          ) : (
            demoHistory.slice(-10).map((evt) => (
              <span
                key={evt.step}
                className={`trace-event-chip trace-event-chip--${
                  evt.error ? 'error' : evt.op
                }`}
              >
                #{evt.step} {evt.op}(
                {evt.op === 'push' ? JSON.stringify(evt.value) : ''})
                {evt.result !== null && evt.result !== undefined
                  ? ` → ${String(evt.result)}`
                  : evt.error
                  ? ' ⚠'
                  : ''}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
