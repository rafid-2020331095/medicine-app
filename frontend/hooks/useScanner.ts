import { useState, useCallback, useEffect } from "react";
import * as Speech from "expo-speech";
import { AppState, ScanResponse, MedicineInfo } from "../types";
import { useCountdown } from "./useCountdown";
import { useApiScan } from "./useApiScan";

function speakResult(info: MedicineInfo) {
  Speech.stop();
  const text =
    `Medicine identified. ` +
    `Brand name: ${info.brandName}. ` +
    `Chemical name: ${info.chemicalName}. ` +
    `Manufactured by: ${info.manufacturer}.`;
  Speech.speak(text, {
    language: "en-US",
    pitch: 1.0,
    rate: 0.9,
  });
}

export function useScanner() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [capturedImageUri, setCapturedImageUri] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<{
    response: ScanResponse;
    parsedInfo: MedicineInfo;
  } | null>(null);

  const { performScan, uploadProgress, error } = useApiScan();

  const handleCountdownComplete = useCallback(() => {
    setAppState("capturing");
  }, []);

  const { countdownValue, startCountdown, stopCountdown } = useCountdown(handleCountdownComplete);

  const startScan = useCallback(() => {
    setAppState("countdown");
    setCapturedImageUri(null);
    setScanResult(null);
    startCountdown();
  }, [startCountdown]);

  const onCaptureComplete = useCallback(
    async (uri: string) => {
      setAppState("uploading");
      setCapturedImageUri(uri);
      try {
        const result = await performScan(uri);
        setScanResult(result);
        setAppState("results");
        speakResult(result.parsedInfo);
      } catch (err) {
        setAppState("error");
      }
    },
    [performScan],
  );

  useEffect(() => {
    if (appState === "uploading" && uploadProgress === 1) {
      setAppState("processing");
    }
  }, [appState, uploadProgress]);

  const resetScan = useCallback(() => {
    Speech.stop();
    setAppState("idle");
    setCapturedImageUri(null);
    setScanResult(null);
    stopCountdown();
  }, [stopCountdown]);

  return {
    appState,
    countdownValue,
    capturedImageUri,
    scanResult,
    uploadProgress,
    error,
    startScan,
    onCaptureComplete,
    resetScan,
  };
}

