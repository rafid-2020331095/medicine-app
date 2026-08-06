import { useState, useCallback, useEffect } from "react";
import * as Haptics from "expo-haptics";
import { COUNTDOWN_SECONDS } from "../constants/config";

export function useCountdown(onComplete: () => void) {
  const [countdownValue, setCountdownValue] = useState(COUNTDOWN_SECONDS);
  const [isActive, setIsActive] = useState(false);

  const startCountdown = useCallback(() => {
    setCountdownValue(COUNTDOWN_SECONDS);
    setIsActive(true);
  }, []);

  const stopCountdown = useCallback(() => {
    setIsActive(false);
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isActive) {
      if (countdownValue > 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        interval = setInterval(() => {
          setCountdownValue((prev) => prev - 1);
        }, 1000);
      } else if (countdownValue === 0) {
        setIsActive(false);
        onComplete();
      }
    }
    return () => clearInterval(interval);
  }, [isActive, countdownValue, onComplete]);

  return { countdownValue, isActive, startCountdown, stopCountdown };
}
