import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUp, CheckCircle2, Eye, Layers, AlertTriangle } from 'lucide-react';

function formatValue(val) {
  if (val === null || val === undefined) return 'None';
  if (typeof val === 'string') return `"${val}"`;
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (Array.isArray(val) || typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

function getOperationSummary(event) {
  if (!event) {
    return {
      label: 'Initial State',
      badge: 'EMPTY',
      tone: 'neutral',
      detail: 'المكدس فارغ قبل بدء التنفيذ',
    };
  }

  if (event.error) {
    return {
      label: `${event.op}()`,
      badge: 'ERROR',
      tone: 'error',
      detail: event.error,
    };
  }

  switch (event.op) {
    case 'push':
      return {
        label: `push(${formatValue(event.value)})`,
        badge: 'PUSH',
        tone: 'push',
        detail: `إضافة ${formatValue(event.value)} إلى أعلى المكدس`,
      };
    case 'pop':
      return {
        label: `pop() -> ${formatValue(event.result)}`,
        badge: 'POP',
        tone: 'pop',
        detail: `حذف وإرجاع ${formatValue(event.result)} من الأعلى`,
      };
    case 'peek':
      return {
        label: `peek() -> ${formatValue(event.result)}`,
        badge: 'PEEK',
        tone: 'peek',
        detail: `قراءة العنصر العلوي ${formatValue(event.result)} دون حذفه`,
      };
    case 'is_empty':
      return {
        label: `is_empty() -> ${formatValue(event.result)}`,
        badge: 'IS_EMPTY',
        tone: 'check',
        detail: event.result ? 'المكدس فارغ (True)' : 'المكدس يحتوي على عناصر (False)',
      };
    default:
      return {
        label: event.op,
        badge: 'OP',
        tone: 'neutral',
        detail: '',
      };
  }
}

export function StackView({
  stack = [],
  currentEvent = null,
  currentStep = 0,
  totalSteps = 0,
  hasExecuted = false,
  compact = false,
}) {
  const opMeta = getOperationSummary(currentEvent);
  const isPeekOp = currentEvent?.op === 'peek' && !currentEvent?.error;
  const isEmptyCheckOp = currentEvent?.op === 'is_empty';
  const isErrorOp = Boolean(currentEvent?.error);

  // Render top-to-bottom visually (top index first) inside a vertical container
  const itemsFromTop = [...stack]
    .map((val, idx) => ({ val, idx }))
    .reverse();

  return (
    <div className={`stack-view-card ${compact ? 'stack-view-card--compact' : ''}`}>
      <div className="stack-view-header">
        <div className="stack-op-group">
          <span className={`op-pill op-pill--${opMeta.tone}`}>
            {currentEvent?.op === 'push' && <ArrowDown size={14} />}
            {currentEvent?.op === 'pop' && !isErrorOp && <ArrowUp size={14} />}
            {currentEvent?.op === 'peek' && !isErrorOp && <Eye size={14} />}
            {currentEvent?.op === 'is_empty' && <CheckCircle2 size={14} />}
            {isErrorOp && <AlertTriangle size={14} />}
            {!currentEvent && <Layers size={14} />}
            <span>{opMeta.badge}</span>
          </span>
          <code className="op-signature" dir="ltr">
            {opMeta.label}
          </code>
        </div>

        <div className="stack-step-pill">
          <span>الخطوة</span>
          <strong dir="ltr">
            {currentStep} / {totalSteps}
          </strong>
        </div>
      </div>

      {isEmptyCheckOp && (
        <motion.div
          key={`empty-check-${currentStep}`}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="stack-status-banner stack-status-banner--check"
        >
          <span>نتيجة فحص</span>
          <code dir="ltr">is_empty()</code>
          <span>هي</span>
          <strong dir="ltr">{currentEvent.result ? 'True' : 'False'}</strong>
        </motion.div>
      )}

      {isErrorOp && (
        <motion.div
          key={`err-banner-${currentStep}`}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="stack-status-banner stack-status-banner--error"
        >
          <AlertTriangle size={16} />
          <span>{opMeta.detail}</span>
        </motion.div>
      )}

      <div className="stack-stage">
        <div className="stack-lifo-hints">
          <span className="lifo-hint">
            <ArrowDown size={13} /> دخول من الأعلى (Push)
          </span>
          <span className="lifo-hint">
            <ArrowUp size={13} /> خروج من الأعلى (Pop)
          </span>
        </div>

        <div
          className={`stack-well ${
            stack.length === 0 ? 'stack-well--empty' : ''
          } ${isErrorOp ? 'stack-well--error' : ''}`}
        >
          {stack.length === 0 ? (
            <div className="stack-empty-state">
              <svg
                width="68"
                height="56"
                viewBox="0 0 68 56"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 10V44C12 46.2091 13.7909 48 16 48H52C54.2091 48 56 46.2091 56 44V10"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                />
                <rect
                  x="20"
                  y="32"
                  width="28"
                  height="8"
                  rx="2.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeDasharray="3 3"
                  opacity="0.55"
                />
              </svg>
              <p className="stack-empty-title">
                {hasExecuted ? 'المكدس فارغ حالياً' : 'بانتظار تشغيل الكود'}
              </p>
              <p className="stack-empty-sub">
                {hasExecuted
                  ? 'لا توجد عناصر داخل المكدس في هذه الخطوة.'
                  : 'اضغط على "تشغيل" (Run) لتسجيل عمليات المكدس ومشاهدتها هنا.'}
              </p>
            </div>
          ) : (
            <div className="stack-blocks-list">
              <AnimatePresence initial={false}>
                {itemsFromTop.map(({ val, idx }) => {
                  const isTop = idx === stack.length - 1;
                  const isNewlyPushed =
                    isTop && currentEvent?.op === 'push' && !isErrorOp;
                  const isPeeked = isTop && isPeekOp;

                  return (
                    <motion.div
                      key={`stack-slot-${idx}`}
                      layout
                      initial={{ opacity: 0, y: -34, scale: 0.92 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: isPeeked ? 1.03 : 1,
                      }}
                      exit={{ opacity: 0, y: -36, scale: 0.9 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 26,
                      }}
                      className={`stack-block ${
                        isTop ? 'stack-block--top' : ''
                      } ${isNewlyPushed ? 'stack-block--pushed' : ''} ${
                        isPeeked ? 'stack-block--peeked' : ''
                      }`}
                    >
                      <span className="stack-block-index" dir="ltr">
                        [{idx}]
                      </span>
                      <span className="stack-block-value" dir="ltr">
                        {formatValue(val)}
                      </span>
                      {isTop ? (
                        <span className="stack-top-tag">
                          {isPeeked ? 'TOP • PEEK' : 'TOP'}
                        </span>
                      ) : (
                        <span className="stack-spacer" />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="stack-snapshot-footer" dir="ltr">
          <span className="snapshot-label">Stack (bottom → top):</span>
          <code className="snapshot-array">
            [{stack.map(formatValue).join(', ')}]
          </code>
        </div>
      </div>
    </div>
  );
}
