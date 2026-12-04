import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export function TimelineControls({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onTogglePlay,
  onNext,
  onPrev,
  onReset,
  onChangeSpeed,
  onGoToStep,
}) {
  const disabled = totalSteps === 0;
  const progressPercent =
    totalSteps > 0 ? Math.round((currentStep / totalSteps) * 100) : 0;

  return (
    <div className="timeline-card">
      <div className="timeline-top-row">
        <div className="timeline-buttons">
          <button
            type="button"
            className="tl-btn tl-btn--primary"
            onClick={onTogglePlay}
            disabled={disabled}
            title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل الخطوات'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            <span>{isPlaying ? 'إيقاف' : 'تشغيل العرض'}</span>
          </button>

          <button
            type="button"
            className="tl-btn"
            onClick={onPrev}
            disabled={disabled || currentStep <= 0}
            title="الخطوة السابقة"
            aria-label="Previous step"
          >
            <ChevronRight size={17} />
            <span>السابق</span>
          </button>

          <button
            type="button"
            className="tl-btn"
            onClick={onNext}
            disabled={disabled || currentStep >= totalSteps}
            title="الخطوة التالية"
            aria-label="Next step"
          >
            <span>التالي</span>
            <ChevronLeft size={17} />
          </button>

          <button
            type="button"
            className="tl-btn"
            onClick={onReset}
            disabled={disabled || currentStep === 0}
            title="إعادة إلى البداية"
            aria-label="Reset timeline"
          >
            <RotateCcw size={15} />
            <span>إعادة</span>
          </button>
        </div>

        <div className="timeline-meta">
          <div className="speed-control" aria-label="Playback speed">
            <span className="speed-label">السرعة:</span>
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`speed-pill ${speed === opt ? 'is-active' : ''}`}
                onClick={() => onChangeSpeed(opt)}
                dir="ltr"
              >
                {opt}x
              </button>
            ))}
          </div>

          <div className="step-counter" dir="ltr">
            {currentStep} / {totalSteps}
          </div>
        </div>
      </div>

      <div className="timeline-scrubber-wrap">
        <div
          className="timeline-progress-track"
          role="slider"
          aria-label="Execution timeline"
          aria-valuemin={0}
          aria-valuemax={totalSteps}
          aria-valuenow={currentStep}
          tabIndex={disabled ? -1 : 0}
          onClick={(e) => {
            if (disabled) return;
            const rect = e.currentTarget.getBoundingClientRect();
            // In RTL layout, progress fills from right-to-left or left-to-right;
            // keep the bar explicitly LTR so step 0 -> N flows intuitively left-to-right.
            const ratio = Math.max(
              0,
              Math.min(1, (e.clientX - rect.left) / rect.width)
            );
            onGoToStep(Math.round(ratio * totalSteps));
          }}
        >
          <div
            className="timeline-progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
          {totalSteps > 0 &&
            totalSteps <= 32 &&
            Array.from({ length: totalSteps + 1 }, (_, stepIdx) => {
              const leftPct = (stepIdx / totalSteps) * 100;
              return (
                <button
                  key={stepIdx}
                  type="button"
                  className={`timeline-tick ${
                    stepIdx === currentStep ? 'is-current' : ''
                  } ${stepIdx < currentStep ? 'is-visited' : ''}`}
                  style={{ left: `${leftPct}%` }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onGoToStep(stepIdx);
                  }}
                  title={`الانتقال إلى الخطوة ${stepIdx}`}
                  aria-label={`Go to step ${stepIdx}`}
                />
              );
            })}
        </div>
      </div>
    </div>
  );
}
