import { Loader2, Layers, RotateCcw } from 'lucide-react';

function getRuntimeBadge(status, isRunning, isSubmitting) {
  if (isRunning || isSubmitting || status === 'running') {
    return { label: 'جاري التنفيذ...', tone: 'running', spinning: true };
  }
  if (status === 'loading' || status === 'idle') {
    return { label: 'جاري تهيئة بايثون...', tone: 'loading', spinning: true };
  }
  if (status === 'error') {
    return { label: 'تعذر تحميل بايثون', tone: 'error', spinning: false };
  }
  return { label: 'Python جاهز', tone: 'ready', spinning: false };
}

export function Header({
  completedStepsCount,
  totalProgressSteps,
  onResetLesson,
  runtimeStatus,
  isRunning,
  isSubmitting,
}) {
  const progressPct = Math.round(
    (completedStepsCount / totalProgressSteps) * 100
  );
  const runtimeBadge = getRuntimeBadge(runtimeStatus, isRunning, isSubmitting);

  return (
    <header className="app-header" dir="rtl">
      <div className="header-inner">
        <div className="brand-group">
          <div className="brand-logo" aria-hidden="true">
            <Layers size={20} />
          </div>
          <div>
            <div className="brand-title-row">
              <span className="brand-name" dir="ltr">
                Stack Lab
              </span>
              <span className="lesson-divider">•</span>
              <h1 className="lesson-title">
                فهم المكدس{' '}
                <span className="lesson-title-en" dir="ltr">
                  (Understanding the Stack)
                </span>
              </h1>
            </div>
          </div>
        </div>

        <div className="header-actions">
          <div className={`runtime-pill runtime-pill--${runtimeBadge.tone}`}>
            {runtimeBadge.spinning && (
              <Loader2 size={13} className="spin-icon" />
            )}
            <span>{runtimeBadge.label}</span>
          </div>

          <div className="progress-widget" aria-label="Lesson progress">
            <div className="progress-label-row">
              <span>تقدّم الدرس</span>
              <strong dir="ltr">
                {completedStepsCount} / {totalProgressSteps}
              </strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            className="reset-lesson-btn"
            onClick={onResetLesson}
            title="إعادة تعيين الدرس بالكامل"
          >
            <RotateCcw size={14} />
            <span>إعادة الدرس</span>
          </button>
        </div>
      </div>
    </header>
  );
}
