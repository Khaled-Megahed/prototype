import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { BALANCED_BRACKETS_TASK } from '../tasks/balancedBrackets';

function formatBool(val) {
  if (val === true) return 'True';
  if (val === false) return 'False';
  if (val === null || val === undefined) return 'None';
  return String(val);
}

export function CodeTask({
  inputValue,
  onChangeInput,
  singleEvaluation,
  submissionReport,
  activeInputLabel,
  onInspectTestResult,
}) {
  return (
    <div className="code-task-panel">
      <div className="task-header">
        <div>
          <span className="task-kicker">Mode B • تحدي عملي</span>
          <h3 className="task-title">{BALANCED_BRACKETS_TASK.titleAr}</h3>
        </div>
        <span className="task-en-badge" dir="ltr">
          {BALANCED_BRACKETS_TASK.titleEn}
        </span>
      </div>

      <p className="task-description">{BALANCED_BRACKETS_TASK.descriptionAr}</p>

      <div className="task-examples">
        <span className="examples-label">أمثلة سريعة (اضغط للتجربة):</span>
        <div className="examples-chips" dir="ltr">
          {BALANCED_BRACKETS_TASK.examples.map((ex) => (
            <button
              key={ex.input}
              type="button"
              className={`example-chip ${
                inputValue === ex.input ? 'is-selected' : ''
              }`}
              onClick={() => onChangeInput(ex.input)}
            >
              <code>{ex.input || '""'}</code>
              <span className="example-arrow">→</span>
              <span
                className={
                  ex.output === 'True' ? 'ex-true' : 'ex-false'
                }
              >
                {ex.output}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="task-input-row">
        <label htmlFor="challenge-input" className="task-input-label">
          نص الاختبار الحالي (<code dir="ltr">text</code>):
        </label>
        <input
          id="challenge-input"
          type="text"
          dir="ltr"
          className="task-input-field"
          value={inputValue}
          onChange={(e) => onChangeInput(e.target.value)}
          placeholder="أدخل نصاً مثل {[()()]}"
        />
      </div>

      {singleEvaluation && (
        <div
          className={`eval-banner ${
            singleEvaluation.passed ? 'eval-banner--pass' : 'eval-banner--fail'
          }`}
        >
          <div className="eval-banner-main">
            {singleEvaluation.passed ? (
              <CheckCircle2 size={18} />
            ) : (
              <XCircle size={18} />
            )}
            <div>
              <strong>
                {singleEvaluation.passed
                  ? 'نجح الاختبار الحالي!'
                  : 'الاختبار الحالي لم ينجح'}
              </strong>
              <div className="eval-compare" dir="ltr">
                <span>Input: {JSON.stringify(singleEvaluation.input)}</span>
                <span>•</span>
                <span>Expected: {formatBool(singleEvaluation.expected)}</span>
                <span>•</span>
                <span>Actual: {formatBool(singleEvaluation.actual)}</span>
              </div>
            </div>
          </div>

          {singleEvaluation.passed && !singleEvaluation.demonstratedStack && (
            <div className="method-warning">
              <ShieldAlert size={16} />
              <span>
                النتيجة صحيحة وظيفياً، لكن هذا التنفيذ لم يستخدم عمليات المكدس (
                <code dir="ltr">push</code> / <code dir="ltr">pop</code>). حاول حلها
                باستخدام المكدس.
              </span>
            </div>
          )}

          {singleEvaluation.diagnostics.length > 0 && (
            <ul className="diagnostics-list">
              {singleEvaluation.diagnostics.map((d) => (
                <li key={d.code} className="diagnostic-item">
                  <AlertTriangle size={15} />
                  <div>
                    <strong>{d.titleAr}: </strong>
                    <span>{d.detailAr}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {submissionReport && (
        <div className="submission-report">
          <div className="submission-summary-header">
            <div className="submission-score">
              {submissionReport.allPassed ? (
                <Sparkles size={18} className="score-icon-pass" />
              ) : (
                <XCircle size={18} className="score-icon-fail" />
              )}
              <strong dir="ltr">
                {submissionReport.passedCount} / {submissionReport.totalCount} tests
                passed
              </strong>
            </div>

            <span
              className={`method-badge method-badge--${submissionReport.methodStatus}`}
            >
              {submissionReport.usedStackInSuite
                ? 'تم استخدام المكدس ✓'
                : 'لم يُستخدم المكدس'}
            </span>
          </div>

          <p className="submission-method-msg">
            {submissionReport.methodMessageAr}
          </p>

          {submissionReport.summaryDiagnostics.length > 0 && (
            <div className="diagnostics-box">
              <div className="diagnostics-box-title">
                <AlertTriangle size={15} />
                <span>تشخيص أخطاء المكدس المكتشفة:</span>
              </div>
              <ul className="diagnostics-list">
                {submissionReport.summaryDiagnostics.map((d) => (
                  <li key={d.code} className="diagnostic-item">
                    <div>
                      <strong>{d.titleAr}: </strong>
                      <span>{d.detailAr}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="test-cases-grid">
            {submissionReport.results.map((res, index) => {
              const isInspected = activeInputLabel === res.input;
              return (
                <div
                  key={res.id}
                  className={`test-case-row ${
                    res.passed ? 'is-pass' : 'is-fail'
                  } ${isInspected ? 'is-inspected' : ''}`}
                >
                  <div className="test-case-info">
                    <span className="test-case-num">#{index + 1}</span>
                    <code className="test-case-input" dir="ltr">
                      {res.input === '' ? '"" (فارغ)' : res.input}
                    </code>
                    <span className="test-case-expected" dir="ltr">
                      المتوقع: {formatBool(res.expected)} | الناتج:{' '}
                      {res.error ? 'Error' : formatBool(res.actual)}
                    </span>
                  </div>

                  <div className="test-case-actions">
                    <span
                      className={`test-status-pill ${
                        res.passed ? 'is-pass' : 'is-fail'
                      }`}
                    >
                      {res.passed ? 'Passed' : 'Failed'}
                    </span>
                    <button
                      type="button"
                      className="inspect-trace-btn"
                      onClick={() => onInspectTestResult(res)}
                      title="عرض خطوات المكدس لهذا الاختبار"
                    >
                      <Eye size={14} />
                      <span>معاينة</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="prototype-grading-note">
            ملاحظة تقنية: الاختبارات الحالية مرئية وتعمل محلياً داخل المتصفح لهذا النموذج
            التعليمي؛ في بيئة الإنتاج يجب التحقق من الاختبارات السرية وتقييم الحلول على
            خادم آمن معزول.
          </p>
        </div>
      )}
    </div>
  );
}
