import axios from "axios";
import { API_BASE_URL, API_TIMEOUT_MS } from "../constants/config";
import { ScanResponse, MedicineInfo } from "../types";

export async function scanMedicine(
  imageUri: string,
  onUploadProgress?: (progress: number) => void,
): Promise<ScanResponse> {
  const formData = new FormData();
  formData.append("file", {
    uri: imageUri,
    name: "scan.jpg",
    type: "image/jpeg",
  } as any);

  const response = await axios.post<ScanResponse>(
    `${API_BASE_URL}/scan_and_gemini`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => {
        if (e.total) onUploadProgress?.(e.loaded / e.total);
      },
      timeout: API_TIMEOUT_MS, 
    },
  );
  return response.data;
}

export function parseGeminiResponse(text: string): MedicineInfo {
  const extract = (label: string) =>
    text.match(new RegExp(`${label}:\\s*(.+)`))?.[1]?.trim() ?? "Unknown";
  return {
    brandName: extract("Brand Name"),
    chemicalName: extract("Chemical Name"),
    manufacturer: extract("Manufacturer"),
  };
}
