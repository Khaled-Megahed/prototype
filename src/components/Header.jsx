import { Check, Loader2, RotateCcw } from 'lucide-react';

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
  lessonSteps,
  currentStep,
  completedStepIds,
  onSelectStep,
  onResetLesson,
  runtimeStatus,
  isRunning,
  isSubmitting,
}) {
  const runtimeBadge = getRuntimeBadge(runtimeStatus, isRunning, isSubmitting);

  return (
    <header className="simular-header-shell" dir="rtl">
      {/* Top Simular Navbar */}
      <div className="simular-navbar">
        <div className="simular-brand">
          <div className="simular-logo-box" aria-hidden="true">
            <span className="simular-logo-s">S</span>
          </div>
          <span className="simular-brand-name" dir="ltr">
            Simular
          </span>
          <span className="simular-brand-tag" dir="ltr">
            Stack Lab
          </span>
        </div>

        <nav className="simular-nav-links" aria-label="Primary sections">
          <button
            type="button"
            className={`simular-nav-link ${currentStep <= 4 ? 'is-active' : ''}`}
            onClick={() => onSelectStep(1)}
          >
            استكشف المفهوم
          </button>
          <button
            type="button"
            className={`simular-nav-link ${currentStep === 5 ? 'is-active' : ''}`}
            onClick={() => onSelectStep(5)}
          >
            نقطة التحقق
          </button>
          <button
            type="button"
            className={`simular-nav-link ${
              currentStep === 6 || currentStep === 7 ? 'is-active' : ''
            }`}
            onClick={() => onSelectStep(6)}
          >
            مساحة العمل
          </button>
          <button
            type="button"
            className={`simular-nav-link ${currentStep === 8 ? 'is-active' : ''}`}
            onClick={() => onSelectStep(8)}
          >
            التكليف الختامي
          </button>
        </nav>

        <div className="simular-user-actions">
          <div className={`runtime-pill runtime-pill--${runtimeBadge.tone}`}>
            {runtimeBadge.spinning && (
              <Loader2 size={13} className="spin-icon" />
            )}
            <span>{runtimeBadge.label}</span>
          </div>

          <button
            type="button"
            className="simular-icon-btn"
            onClick={onResetLesson}
            title="إعادة تعيين الدرس بالكامل"
            aria-label="Reset lesson"
          >
            <RotateCcw size={15} />
          </button>

          <div className="simular-profile-chip">
            <span className="simular-avatar-circle">ط</span>
            <span>الطالب</span>
          </div>
        </div>
      </div>

      {/* Breadcrumb Row */}
      <div className="simular-breadcrumb-row">
        <div className="simular-breadcrumb">
          <span>استكشف</span>
          <span className="bc-sep">/</span>
          <span dir="ltr">Data Structures</span>
          <span className="bc-sep">/</span>
          <span>المكدس (Stack)</span>
          <span className="bc-sep">/</span>
          <strong className="bc-current" dir="ltr">
            Understanding the Stack (LIFO)
          </strong>
        </div>
      </div>

      {/* Horizontal Connected Progress Track (Exact Simular Style) */}
      <div className="simular-progress-capsule" aria-label="Lesson progress track">
        <div className="simular-step-counter">
          الخطوة {currentStep} من {lessonSteps.length}
        </div>

        <div className="simular-nodes-track" role="tablist">
          {lessonSteps.map((step, idx) => {
            const isActive = step.id === currentStep;
            const isCompleted = completedStepIds.has(step.id);
            const prevCompleted =
              idx > 0 && completedStepIds.has(lessonSteps[idx - 1].id);
            const connectorDone = prevCompleted && (isCompleted || isActive);

            return (
              <div key={step.id} className="simular-node-segment">
                {idx > 0 && (
                  <div
                    className={`simular-node-line ${
                      connectorDone ? 'is-done' : ''
                    } ${prevCompleted && isActive ? 'is-approaching' : ''}`}
                  />
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  title={`${step.id}. ${step.label}`}
                  className={`simular-node-btn ${isActive ? 'is-active' : ''} ${
                    isCompleted ? 'is-completed' : ''
                  } ${step.isCheckpoint ? 'is-checkpoint' : ''}`}
                  onClick={() => onSelectStep(step.id)}
                >
                  {isCompleted && !isActive ? (
                    <Check size={13} strokeWidth={3} />
                  ) : step.isCheckpoint ? (
                    <span>?</span>
                  ) : isActive ? (
                    <span dir="ltr">{step.id}</span>
                  ) : (
                    <span className="node-subtle-num" dir="ltr">
                      {step.id}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
