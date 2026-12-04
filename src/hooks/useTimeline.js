import { useCallback, useEffect, useState } from 'react';

const BASE_STEP_DELAY_MS = 850;

export function useTimeline(events = []) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const totalSteps = Array.isArray(events) ? events.length : 0;
  const effectivelyPlaying = isPlaying && totalSteps > 0 && currentStep < totalSteps;

  // Auto-advance when playing
  useEffect(() => {
    if (!effectivelyPlaying) {
      return undefined;
    }

    const delay = Math.max(120, Math.round(BASE_STEP_DELAY_MS / speed));
    const timer = setTimeout(() => {
      setCurrentStep((prev) => {
        const next = Math.min(prev + 1, totalSteps);
        if (next >= totalSteps) {
          setIsPlaying(false);
        }
        return next;
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [effectivelyPlaying, currentStep, totalSteps, speed]);

  const startPlaybackFromBeginning = useCallback((nextTotal) => {
    setCurrentStep(0);
    setIsPlaying(nextTotal > 0);
  }, []);

  const play = useCallback(() => {
    if (totalSteps === 0) return;
    setCurrentStep((prev) => (prev >= totalSteps ? 0 : prev));
    setIsPlaying(true);
  }, [totalSteps]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const nextStep = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
  }, [totalSteps]);

  const prevStep = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
  }, []);

  const goToStep = useCallback(
    (step) => {
      setIsPlaying(false);
      const clamped = Math.max(0, Math.min(Number(step) || 0, totalSteps));
      setCurrentStep(clamped);
    },
    [totalSteps]
  );

  const currentEvent =
    currentStep > 0 && currentStep <= totalSteps
      ? events[currentStep - 1]
      : null;

  const currentStack = currentEvent ? currentEvent.stack || [] : [];
  const activeLine =
    currentEvent && typeof currentEvent.sourceLine === 'number'
      ? currentEvent.sourceLine
      : null;

  return {
    currentStep,
    totalSteps,
    currentEvent,
    currentStack,
    activeLine,
    isPlaying: effectivelyPlaying,
    speed,
    setSpeed,
    play,
    pause,
    togglePlay,
    nextStep,
    prevStep,
    reset,
    goToStep,
    startPlaybackFromBeginning,
  };
}
