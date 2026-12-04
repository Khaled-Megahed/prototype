import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Eye,
  Loader2,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  ASSIGNMENT_QUIZ_QUESTIONS,
  FINAL_ASSIGNMENT_TASK,
} from '../tasks/finalAssignment';
import { CodeEditor } from './CodeEditor';
import { ConsoleOutput } from './ConsoleOutput';
import { StackView } from './StackView';
import { TimelineControls } from './TimelineControls';

export function AssignmentStage({
  quizAnswers,
  quizSubmitted,
  onSelectQuizAnswer,
  onSubmitQuiz,
  code,
  onChangeCode,
  inputValue,
  onChangeInput,
  onRunCode,
  onSubmitCode,
  onResetCode,
  onApplySolution,
  showApplySolution,
  isRunning,
  isSubmitting,
  executionResult,
  assignmentReport,
  timeline,
  onInspectTestResult,
}) {
  const [activeTab, setActiveTab] = useState('quiz'); // 'quiz' | 'code'

  const quizCorrectCount = ASSIGNMENT_QUIZ_QUESTIONS.filter(
    (q) => quizAnswers[q.id] === q.correctId
  ).length;
  const quizPassed =
    quizSubmitted && quizCorrectCount === ASSIGNMENT_QUIZ_QUESTIONS.length;
  const codePassed = Boolean(
    assignmentReport?.allPassed && assignmentReport?.usedStackInSuite
  );
  const allComplete = quizPassed && codePassed;

  const busy = isRunning || isSubmitting;

  return (
    <div className="stage-card" dir="ltr">
      {/* Top Status Bar */}
      <div className="stage-card-topbar">
        <div className="stage-pills-group">
          <span className="stage-pill stage-pill--teal">
            FINAL ASSIGNMENT • التكليف الختامي
          </span>
          {allComplete ? (
            <span className="stage-pill stage-pill--green">
              <Award size={13} /> Completed 100%
            </span>
          ) : (
            <span className="stage-pill stage-pill--amber">
              Quiz {quizSubmitted ? `${quizCorrectCount}/3` : '0/3'} • Code{' '}
              {assignmentReport
                ? `${assignmentReport.passedCount}/${assignmentReport.totalCount}`
                : '0/5'}
            </span>
          )}
        </div>

        <div className="assignment-subtabs" dir="rtl">
          <button
            type="button"
            className={`assign-tab-btn ${activeTab === 'quiz' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('quiz')}
          >
            <ClipboardCheck size={14} />
            <span>1. أسئلة الفهم ({quizSubmitted ? `${quizCorrectCount}/3` : '3'})</span>
          </button>
          <button
            type="button"
            className={`assign-tab-btn ${activeTab === 'code' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            <Code2 size={14} />
            <span>2. تكليف بايثون العملي</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Conceptual Mini-Quiz */}
      {activeTab === 'quiz' ? (
        <div className="assignment-quiz-body" dir="rtl">
          <div className="quiz-questions-grid">
            {ASSIGNMENT_QUIZ_QUESTIONS.map((q) => {
              const picked = quizAnswers[q.id];
              const isCorrect = picked === q.correctId;
              return (
                <div
                  key={q.id}
                  className={`quiz-q-card ${
                    quizSubmitted
                      ? isCorrect
                        ? 'is-correct'
                        : 'is-wrong'
                      : ''
                  }`}
                >
                  <p className="quiz-q-title">{q.question}</p>
                  <div className="quiz-options-list">
                    {q.options.map((opt) => {
                      const selected = picked === opt.id;
                      const showRight = quizSubmitted && opt.id === q.correctId;
                      const showWrong =
                        quizSubmitted && selected && opt.id !== q.correctId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className={`quiz-opt-btn ${
                            selected ? 'is-selected' : ''
                          } ${showRight ? 'is-right' : ''} ${
                            showWrong ? 'is-wrong' : ''
                          }`}
                          onClick={() => onSelectQuizAnswer(q.id, opt.id)}
                        >
                          <span className="quiz-radio" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="quiz-q-explain">{q.explanation}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="quiz-footer-bar">
            <button
              type="button"
              className="action-btn action-btn--run"
              onClick={onSubmitQuiz}
              disabled={
                Object.keys(quizAnswers).length < ASSIGNMENT_QUIZ_QUESTIONS.length
              }
            >
              <CheckCircle2 size={15} />
              <span>تحقق من إجابات الأسئلة</span>
            </button>

            <button
              type="button"
              className="action-btn action-btn--submit"
              onClick={() => setActiveTab('code')}
            >
              <Code2 size={15} />
              <span>الانتقال إلى التكليف البرمجي ←</span>
            </button>
          </div>
        </div>
      ) : (
        /* Tab 2: Practical Coding Assignment (Reverse String using Stack) */
        <div className="stage-ide-split">
          <div className="stage-ide-left" dir="rtl">
            <div className="assign-code-brief">
              <div className="assign-brief-top">
                <h4>{FINAL_ASSIGNMENT_TASK.titleAr}</h4>
                <div className="assign-input-inline">
                  <label htmlFor="assign-input">الإدخال:</label>
                  <input
                    id="assign-input"
                    type="text"
                    dir="ltr"
                    className="try-input"
                    value={inputValue}
                    onChange={(e) => onChangeInput(e.target.value)}
                  />
                </div>
              </div>
              <p>{FINAL_ASSIGNMENT_TASK.descriptionAr}</p>
            </div>

            <div className="ide-toolbar">
              <div className="ide-action-buttons">
                <button
                  type="button"
                  className="action-btn action-btn--run"
                  onClick={onRunCode}
                  disabled={busy}
                >
                  {isRunning ? (
                    <Loader2 size={14} className="spin-icon" />
                  ) : (
                    <Play size={14} />
                  )}
                  <span>تشغيل</span>
                </button>
                <button
                  type="button"
                  className="action-btn action-btn--submit"
                  onClick={onSubmitCode}
                  disabled={busy}
                >
                  {isSubmitting ? (
                    <Loader2 size={14} className="spin-icon" />
                  ) : (
                    <Send size={14} />
                  )}
                  <span>تسليم التكليف (5 اختبارات)</span>
                </button>
                <button
                  type="button"
                  className="action-btn action-btn--reset"
                  onClick={onResetCode}
                  disabled={busy}
                >
                  <RotateCcw size={14} />
                  <span>إعادة</span>
                </button>
                {showApplySolution && (
                  <button
                    type="button"
                    className="action-btn action-btn--hint-fill"
                    onClick={onApplySolution}
                    disabled={busy}
                  >
                    <Sparkles size={14} />
                    <span>تطبيق الحل النموذجي</span>
                  </button>
                )}
              </div>
            </div>

            <CodeEditor
              code={code}
              onChange={onChangeCode}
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

            {assignmentReport && (
              <div className="assign-results-card">
                <div className="assign-results-head">
                  <strong dir="ltr">
                    {assignmentReport.passedCount} / {assignmentReport.totalCount}{' '}
                    tests passed
                  </strong>
                  <span
                    className={`method-badge ${
                      assignmentReport.allPassed &&
                      assignmentReport.usedStackInSuite
                        ? 'method-badge--verified'
                        : 'method-badge--failed'
                    }`}
                  >
                    {assignmentReport.usedStackInSuite
                      ? 'استخدم المكدس ✓'
                      : 'يجب استخدام push و pop'}
                  </span>
                </div>

                <div className="assign-tests-list">
                  {assignmentReport.results.map((r) => (
                    <div
                      key={r.id}
                      className={`test-case-row ${
                        r.passed ? 'is-pass' : 'is-fail'
                      }`}
                    >
                      <div className="test-case-info">
                        {r.passed ? (
                          <CheckCircle2 size={14} className="score-icon-pass" />
                        ) : (
                          <XCircle size={14} className="score-icon-fail" />
                        )}
                        <code dir="ltr">{JSON.stringify(r.input)}</code>
                        <span className="test-case-expected" dir="ltr">
                          → {JSON.stringify(r.expected)} (got{' '}
                          {r.error ? 'Error' : JSON.stringify(r.actual)})
                        </span>
                      </div>
                      <button
                        type="button"
                        className="inspect-trace-btn"
                        onClick={() => onInspectTestResult(r)}
                      >
                        <Eye size={13} />
                        <span>معاينة</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
