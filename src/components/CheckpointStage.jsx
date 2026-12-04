import { CheckCircle2, Layers } from 'lucide-react';
import {
  CHECKPOINT_CHOICES,
  CHECKPOINT_CORRECT_ID,
  CHECKPOINT_OPS,
} from '../tasks/checkpointData';
import { StackView } from './StackView';

export function CheckpointStage({
  selectedChoice,
  onSelectChoice,
  status, // 'idle' | 'wrong' | 'passed' | 'revealed'
  hintsUsed,
  onVerify,
}) {
  const showSolution = status === 'passed' || status === 'revealed' || hintsUsed >= 3;

  const previewStack = showSolution ? [5, 8] : [5];
  const previewEvent = showSolution
    ? {
        step: 4,
        op: 'push',
        value: 8,
        stack: [5, 8],
        result: null,
        sourceLine: null,
      }
    : null;

  return (
    <div className="stage-card" dir="ltr">
      <div className="stage-card-topbar">
        <div className="stage-pills-group">
          <span className="stage-pill stage-pill--teal">
            STACK • LIFO (Last In, First Out)
          </span>
          {status === 'passed' ? (
            <span className="stage-pill stage-pill--green">
              Checkpoint 1 Passed
            </span>
          ) : hintsUsed > 0 ? (
            <span className="stage-pill stage-pill--amber">
              Hint {hintsUsed} / 3 • Trace the Top element
            </span>
          ) : (
            <span className="stage-pill stage-pill--amber">
              Paused • Predict TOP value
            </span>
          )}
        </div>
        <span className="stage-topbar-meta">Initial stack = [ ]</span>
      </div>

      <div className="stage-split-two">
        {/* Sequence of Operations */}
        <div className="stage-subpanel stage-subpanel--wide" dir="rtl">
          <div className="subpanel-header" dir="ltr">
            <span>Executed Operations Sequence</span>
            <span className="subpanel-count">4 operations</span>
          </div>

          <div className="checkpoint-ops-area">
            <p className="checkpoint-prompt-text">
              بدأنا بمكدس فارغ، ثم نفّذنا العمليات الأربع التالية بالترتيب:
            </p>
            <div className="checkpoint-ops-list" dir="ltr">
              {CHECKPOINT_OPS.map((op) => {
                const highlighted =
                  showSolution || (hintsUsed > 0 && op.hintGroup <= hintsUsed);
                return (
                  <div
                    key={op.id}
                    className={`checkpoint-op-card ${
                      highlighted ? 'is-highlighted' : ''
                    }`}
                  >
                    <span className="cp-op-step">#{op.id}</span>
                    <code>{op.label}</code>
                    {highlighted && (
                      <span className="cp-op-after">
                        → [{op.stackAfter.join(', ')}]
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="checkpoint-question-foot">
              ما هي القيمة الموجودة في قمة المكدس (<code dir="ltr">TOP</code>) بعد
              تنفيذ العملية #4؟
            </p>
          </div>
        </div>

        {/* Stack Preview Panel */}
        <div className="stage-subpanel stage-subpanel--stack" dir="rtl">
          {showSolution ? (
            <StackView
              stack={previewStack}
              currentEvent={previewEvent}
              currentStep={4}
              totalSteps={4}
              hasExecuted={true}
              compact={true}
            />
          ) : (
            <div className="mystery-stack-panel">
              <div className="subpanel-header" dir="ltr">
                <span>Stack TOP</span>
                <span className="subpanel-count">?</span>
              </div>
              <div className="mystery-stack-box">
                <Layers size={28} />
                <div className="mystery-block">
                  <span>?</span>
                  <small>TOP</small>
                </div>
                <p>اختر إجابتك من الشريط بالأسفل واضغط «تحقق من التوقع»</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Prediction Strip (Exact Simular 17c-17f style) */}
      <div
        className={`checkpoint-selector-bar ${
          status === 'passed'
            ? 'is-passed'
            : status === 'wrong'
            ? 'is-wrong'
            : ''
        }`}
        dir="rtl"
      >
        <div className="checkpoint-selector-head">
          <span>اختر قيمة الـ TOP المتوقعة:</span>
          <span className="checkpoint-selector-status" dir="ltr">
            {status === 'passed' ? (
              <>
                <CheckCircle2 size={14} /> TOP = 8 confirmed
              </>
            ) : status === 'wrong' ? (
              `Selected ${selectedChoice} (not quite)`
            ) : (
              'TOP = ?'
            )}
          </span>
        </div>

        <div className="checkpoint-choices-row">
          <div className="checkpoint-choice-pills" dir="ltr">
            {CHECKPOINT_CHOICES.map((ch) => {
              const isSelected = selectedChoice === ch.id;
              const isCorrectChoice =
                (status === 'passed' || status === 'revealed') &&
                ch.id === CHECKPOINT_CORRECT_ID;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`cp-choice-btn ${isSelected ? 'is-selected' : ''} ${
                    isCorrectChoice ? 'is-correct' : ''
                  } ${
                    status === 'wrong' && isSelected ? 'is-wrong-choice' : ''
                  }`}
                  onClick={() => onSelectChoice(ch.id)}
                >
                  {isCorrectChoice && '✓ '}
                  {ch.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="cp-verify-btn"
            onClick={onVerify}
            disabled={!selectedChoice || status === 'passed'}
          >
            {status === 'passed' ? 'تم التحقق ✓' : 'تحقق من التوقع'}
          </button>
        </div>
      </div>
    </div>
  );
}
