import { useState, useCallback } from "react";
import { scanMedicine, parseGeminiResponse } from "../services/api";
import { ScanResponse, MedicineInfo } from "../types";

export function useApiScan() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const performScan = useCallback(async (imageUri: string) => {
    setUploadProgress(0);
    setError(null);
    try {
      const response = await scanMedicine(imageUri, (prog) => {
        setUploadProgress(prog);
      });
      const parsedInfo = parseGeminiResponse(response.gemini_response);
      return { response, parsedInfo };
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "An unknown error occurred");
      } else {
        setError("An unknown error occurred");
      }
      throw err;
    }
  }, []);

  return { performScan, uploadProgress, error };
}
