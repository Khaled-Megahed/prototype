import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, HelpCircle, Lightbulb, AlertTriangle } from 'lucide-react';

const BASE = import.meta.env.BASE_URL || '/';

const SIMO_POSES = {
  wave: `${BASE}assets/simo/simo-wave.png`,
  hint: `${BASE}assets/simo/simo-hint.png`,
  celebrate: `${BASE}assets/simo/simo-celebrate.png`,
};

export function SimoGuide({
  pose = 'wave', // 'wave' | 'hint' | 'celebrate'
  tone = 'default', // 'default' | 'hint' | 'success' | 'error'
  kicker = '',
  title = '',
  body = '',
  codeMeta = null, // { line?: number, result?: string, stackStr?: string }
  hintControls = null, // { hintsUsed, maxHints, onRequestHint, onGiveUp, disabled }
}) {
  const poseSrc = SIMO_POSES[pose] || SIMO_POSES.wave;

  return (
    <aside className="simo-column" dir="rtl" aria-label="Simo AI Guide">
      <div className="simo-bubble-wrap">
        <motion.div
          key={`${tone}-${kicker}-${title}-${body}`}
          initial={{ opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22 }}
          className={`simo-bubble simo-bubble--${tone}`}
        >
          <div className="simo-bubble-top">
            <div className="simo-kicker">
              {tone === 'hint' && <Lightbulb size={14} />}
              {tone === 'success' && <CheckCircle2 size={14} />}
              {tone === 'error' && <AlertTriangle size={14} />}
              {tone === 'default' &&
                (kicker.includes('تحقق') || kicker.includes('تكليف') ? (
                  <HelpCircle size={14} />
                ) : (
                  <span className="simo-kicker-dot" />
                ))}
              <span>{kicker || 'مرشدك التفاعلي'}</span>
            </div>

            {hintControls && hintControls.hintsUsed > 0 && (
              <div className="simo-inline-dots" aria-hidden="true">
                {Array.from({ length: hintControls.maxHints }, (_, idx) => (
                  <span
                    key={idx}
                    className={`hint-dot ${
                      idx < hintControls.hintsUsed ? 'is-filled' : ''
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {title && <h3 className="simo-bubble-title">{title}</h3>}
          {body && <p className="simo-bubble-body">{body}</p>}

          {codeMeta && (
            <div className="simo-code-meta" dir="ltr">
              {typeof codeMeta.line === 'number' && (
                <span className="simo-meta-chip">line {codeMeta.line}</span>
              )}
              {codeMeta.result && (
                <span className="simo-meta-chip simo-meta-chip--amber">
                  ret: {codeMeta.result}
                </span>
              )}
              {codeMeta.stackStr && (
                <span className="simo-meta-chip simo-meta-chip--teal">
                  stack: {codeMeta.stackStr}
                </span>
              )}
            </div>
          )}
        </motion.div>

        <div className="simo-thought-dots" aria-hidden="true">
          <span className="thought-dot thought-dot--lg" />
          <span className="thought-dot thought-dot--md" />
          <span className="thought-dot thought-dot--sm" />
        </div>
      </div>

      <div className="simo-avatar-stage">
        <div className={`simo-aura simo-aura--${tone}`} aria-hidden="true" />
        <AnimatePresence mode="wait">
          <motion.img
            key={poseSrc}
            src={poseSrc}
            alt="Simo character guide"
            className="simo-character-img"
            initial={{ opacity: 0, scale: 0.92, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{
              opacity: { duration: 0.2 },
              scale: { duration: 0.25 },
              y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
            }}
          />
        </AnimatePresence>
        <span className="simo-name-label" dir="ltr">
          simo
        </span>

        {hintControls && (
          <div className="simo-hint-bar">
            <button
              type="button"
              className="simo-hint-btn"
              onClick={hintControls.onRequestHint}
              disabled={
                hintControls.disabled ||
                hintControls.hintsUsed >= hintControls.maxHints
              }
            >
              {hintControls.hintsUsed === 0
                ? 'أحتاج تلميحاً'
                : hintControls.hintsUsed < hintControls.maxHints
                ? 'تلميح إضافي'
                : 'تم عرض كل التلميحات'}
            </button>

            <button
              type="button"
              className="simo-giveup-btn"
              onClick={hintControls.onGiveUp}
              disabled={hintControls.disabled}
            >
              لا أعرف
            </button>

            <div className="simo-hint-dots" aria-label="Hints used">
              {Array.from({ length: hintControls.maxHints }, (_, idx) => (
                <span
                  key={idx}
                  className={`hint-dot ${
                    idx < hintControls.hintsUsed ? 'is-filled' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
