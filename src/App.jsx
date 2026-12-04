import { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import './App.css';
import { CodeEditor } from './components/CodeEditor';
import { CodeTask } from './components/CodeTask';
import { ConsoleOutput } from './components/ConsoleOutput';
import { Header } from './components/Header';
import { LearningOverview } from './components/LearningOverview';
import { StackView } from './components/StackView';
import { StepExplanation } from './components/StepExplanation';
import { TimelineControls } from './components/TimelineControls';
import { useExecution } from './hooks/useExecution';
import { useTimeline } from './hooks/useTimeline';
import { BALANCED_BRACKETS_TASK } from './tasks/balancedBrackets';
import { GUIDED_WALKTHROUGH_TASK } from './tasks/guidedWalkthrough';

const LESSON_STEPS = [
  { id: 1, label: 'المكدس و LIFO', kind: 'concept' },
  { id: 2, label: 'Push', kind: 'concept' },
  { id: 3, label: 'Pop والأخطاء', kind: 'concept' },
  { id: 4, label: 'Peek & is_empty', kind: 'concept' },
  { id: 5, label: 'كود تفاعلي (Mode A)', kind: 'walkthrough' },
  { id: 6, label: 'تحدي الأقواس (Mode B)', kind: 'challenge' },
];

export function App() {
  const [lessonStep, setLessonStep] = useState(1); // 1..6
  const [walkthroughCode, setWalkthroughCode] = useState(
    GUIDED_WALKTHROUGH_TASK.starterCode
  );
  const [challengeCode, setChallengeCode] = useState(
    BALANCED_BRACKETS_TASK.starterCode
  );
  const [challengeInput, setChallengeInput] = useState(
    BALANCED_BRACKETS_TASK.defaultInput
  );

  const [visitedConcepts, setVisitedConcepts] = useState(() => new Set([1]));
  const [milestones, setMilestones] = useState({
    walkthrough: false,
    challenge: false,
  });

  const {
    runtimeStatus,
    runtimeError,
    isRunning,
    isSubmitting,
    executionResult,
    singleEvaluation,
    submissionReport,
    activeInputLabel,
    executeCode,
    submitChallenge,
    inspectTestResult,
    clearExecution,
  } = useExecution();

  const events = useMemo(
    () => executionResult?.events || [],
    [executionResult]
  );

  const timeline = useTimeline(events);

  const activeMode = lessonStep === 6 ? 'challenge' : 'walkthrough';
  const currentCode =
    activeMode === 'walkthrough' ? walkthroughCode : challengeCode;

  const setCurrentCode = useCallback(
    (nextCode) => {
      if (activeMode === 'walkthrough') {
        setWalkthroughCode(nextCode);
      } else {
        setChallengeCode(nextCode);
      }
    },
    [activeMode]
  );

  const goToLessonStep = useCallback(
    (nextStep) => {
      const clamped = Math.max(1, Math.min(6, nextStep));
      if (clamped === lessonStep) return;

      // Clear active IDE execution trace when switching between coding modes
      if (lessonStep >= 5 || clamped >= 5) {
        timeline.reset();
        clearExecution();
      }

      setLessonStep(clamped);
      if (clamped <= 4) {
        setVisitedConcepts((prev) => {
          const next = new Set(prev);
          next.add(clamped);
          return next;
        });
      }
    },
    [lessonStep, timeline, clearExecution]
  );

  const handleRun = useCallback(async () => {
    const res = await executeCode({
      code: currentCode,
      input: activeMode === 'challenge' ? challengeInput : '',
      mode: activeMode,
    });

    const recordedEvents = res?.events || [];
    timeline.startPlaybackFromBeginning(recordedEvents.length);

    if (activeMode === 'walkthrough' && res?.ok && recordedEvents.length > 0) {
      setMilestones((prev) => ({ ...prev, walkthrough: true }));
    }
  }, [executeCode, currentCode, activeMode, challengeInput, timeline]);

  const handleSubmit = useCallback(async () => {
    const report = await submitChallenge({ code: challengeCode });
    const firstTraceLen =
      (report?.results?.find((r) => !r.passed) || report?.results?.[0])?.events
        ?.length || 0;
    timeline.startPlaybackFromBeginning(firstTraceLen);

    if (report?.allPassed && report?.usedStackInSuite) {
      setMilestones((prev) => ({ ...prev, challenge: true }));
    }
  }, [submitChallenge, challengeCode, timeline]);

  const handleResetCode = useCallback(() => {
    timeline.reset();
    clearExecution();
    if (activeMode === 'walkthrough') {
      setWalkthroughCode(GUIDED_WALKTHROUGH_TASK.starterCode);
    } else {
      setChallengeCode(BALANCED_BRACKETS_TASK.starterCode);
      setChallengeInput(BALANCED_BRACKETS_TASK.defaultInput);
    }
  }, [activeMode, timeline, clearExecution]);

  const handleResetLesson = useCallback(() => {
    timeline.reset();
    clearExecution();
    setWalkthroughCode(GUIDED_WALKTHROUGH_TASK.starterCode);
    setChallengeCode(BALANCED_BRACKETS_TASK.starterCode);
    setChallengeInput(BALANCED_BRACKETS_TASK.defaultInput);
    setLessonStep(1);
    setVisitedConcepts(new Set([1]));
    setMilestones({
      walkthrough: false,
      challenge: false,
    });
  }, [timeline, clearExecution]);

  const handleInspectTestResult = useCallback(
    (testResult) => {
      inspectTestResult(testResult);
      timeline.startPlaybackFromBeginning(testResult?.events?.length || 0);
    },
    [inspectTestResult, timeline]
  );

  const completedStepsCount =
    visitedConcepts.size +
    (milestones.walkthrough ? 1 : 0) +
    (milestones.challenge ? 1 : 0);

  const busy = isRunning || isSubmitting;

  return (
    <div className="app-shell">
      <Header
        completedStepsCount={completedStepsCount}
        totalProgressSteps={6}
        onResetLesson={handleResetLesson}
        runtimeStatus={runtimeStatus}
        isRunning={isRunning}
        isSubmitting={isSubmitting}
      />

      <main className="main-container">
        {/* Stepper Bar: 1..6 Window-Sized Navigation */}
        <nav className="lesson-stepper-bar" dir="rtl" aria-label="Lesson Steps">
          <div className="stepper-pills" role="tablist">
            {LESSON_STEPS.map((step) => {
              const isActive = lessonStep === step.id;
              const isDone =
                step.id <= 4
                  ? visitedConcepts.has(step.id)
                  : step.id === 5
                  ? milestones.walkthrough
                  : milestones.challenge;

              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`stepper-pill ${isActive ? 'is-active' : ''} ${
                    isDone ? 'is-done' : ''
                  }`}
                  onClick={() => goToLessonStep(step.id)}
                >
                  <span className="stepper-num" dir="ltr">
                    {step.id}
                  </span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>

          <div className="stepper-nav-actions">
            <button
              type="button"
              className="step-nav-btn"
              disabled={lessonStep <= 1}
              onClick={() => goToLessonStep(lessonStep - 1)}
            >
              <ArrowRight size={15} />
              <span>السابق</span>
            </button>
            <button
              type="button"
              className="step-nav-btn step-nav-btn--next"
              disabled={lessonStep >= 6}
              onClick={() => goToLessonStep(lessonStep + 1)}
            >
              <span>{lessonStep === 4 ? 'ابدأ البرمجة' : 'التالي'}</span>
              <ArrowLeft size={15} />
            </button>
          </div>
        </nav>

        {runtimeError && (
          <div className="runtime-error-alert" dir="rtl">
            تعذر تهيئة بيئة بايثون داخل المتصفح: {runtimeError}
          </div>
        )}

        {/* Steps 1-4: Interactive Step-by-Step Concept Explorer */}
        {lessonStep <= 4 ? (
          <LearningOverview activeStep={lessonStep} />
        ) : (
          /* Steps 5-6: Window-Sized Two-Column IDE + Live Stack Visualization */
          <section
            className="workspace-grid"
            dir="ltr"
            aria-label="Interactive Stack Workspace"
          >
            {/* Left Column: Task + Controls + Monaco Editor + Console */}
            <div className="workspace-col-left" dir="rtl">
              {activeMode === 'walkthrough' ? (
                <div className="walkthrough-intro-card">
                  <div className="task-header">
                    <div>
                      <span className="task-kicker">
                        الخطوة 5 • Mode A: تجربة الكود الموجهة
                      </span>
                      <h3 className="task-title">
                        {GUIDED_WALKTHROUGH_TASK.titleAr}
                      </h3>
                    </div>
                    <span className="task-en-badge" dir="ltr">
                      {GUIDED_WALKTHROUGH_TASK.titleEn}
                    </span>
                  </div>
                  <p className="task-description">
                    {GUIDED_WALKTHROUGH_TASK.descriptionAr}
                  </p>
                </div>
              ) : (
                <CodeTask
                  inputValue={challengeInput}
                  onChangeInput={setChallengeInput}
                  singleEvaluation={singleEvaluation}
                  submissionReport={submissionReport}
                  activeInputLabel={activeInputLabel}
                  onInspectTestResult={handleInspectTestResult}
                />
              )}

              <div className="ide-toolbar">
                <div className="ide-action-buttons">
                  <button
                    type="button"
                    className="action-btn action-btn--run"
                    onClick={handleRun}
                    disabled={busy}
                  >
                    {isRunning ? (
                      <Loader2 size={15} className="spin-icon" />
                    ) : (
                      <Play size={15} />
                    )}
                    <span>تشغيل</span>
                    <span className="btn-en" dir="ltr">
                      Run
                    </span>
                  </button>

                  {activeMode === 'challenge' && (
                    <button
                      type="button"
                      className="action-btn action-btn--submit"
                      onClick={handleSubmit}
                      disabled={busy}
                    >
                      {isSubmitting ? (
                        <Loader2 size={15} className="spin-icon" />
                      ) : (
                        <Send size={14} />
                      )}
                      <span>تقييم جميع الاختبارات</span>
                      <span className="btn-en" dir="ltr">
                        Submit
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="action-btn action-btn--reset"
                    onClick={handleResetCode}
                    disabled={busy}
                  >
                    <RotateCcw size={14} />
                    <span>إعادة الكود</span>
                  </button>
                </div>

                <span className="ide-helpers-hint" dir="ltr">
                  Helpers: push(v), pop(), peek(), is_empty()
                </span>
              </div>

              <CodeEditor
                code={currentCode}
                onChange={setCurrentCode}
                activeLine={timeline.activeLine}
                errorLine={executionResult?.errorLine ?? null}
              />

              <ConsoleOutput
                executionResult={executionResult}
                isRunning={isRunning}
                isSubmitting={isSubmitting}
              />
            </div>

            {/* Right Column: Live Stack Visualization + Timeline + Arabic Explanation */}
            <div className="workspace-col-right" dir="rtl">
              {activeMode === 'challenge' && activeInputLabel !== '' && (
                <div className="trace-input-indicator">
                  <span>تتبع التنفيذ للإدخال:</span>
                  <code dir="ltr">
                    {activeInputLabel === '' ? '""' : activeInputLabel}
                  </code>
                </div>
              )}

              <StackView
                stack={timeline.currentStack}
                currentEvent={timeline.currentEvent}
                currentStep={timeline.currentStep}
                totalSteps={timeline.totalSteps}
                hasExecuted={Boolean(executionResult)}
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

              <StepExplanation
                currentEvent={timeline.currentEvent}
                hasExecuted={Boolean(executionResult)}
              />
            </div>
          </section>
        )}
      </main>

      <footer className="app-footer" dir="rtl">
        <div className="footer-inner">
          <ShieldCheck size={15} />
          <span>
            نموذج أولي تعليمي — يعمل بايثون محلياً داخل المتصفح عبر Web Worker و
            Pyodide (مع تخزين محلي دائم بدون إعادة تنزيل) ومهلة 5 ثوانٍ. في الإنتاج
            يجب عزل الأكواد غير الموثوقة والتقييم على خادم آمن.
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
