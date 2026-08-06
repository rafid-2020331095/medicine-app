export type AppState =
  | "idle"
  | "countdown"
  | "capturing"
  | "uploading"
  | "processing"
  | "results"
  | "error";

export interface MedicineInfo {
  brandName: string;
  chemicalName: string;
  manufacturer: string;
}

export interface ScanResponse {
  detected_texts: string[];
  ocr_text_combined: string;
  gemini_response: string;
}

export interface ProcessingStep {
  id: string;
  label: string;
}
