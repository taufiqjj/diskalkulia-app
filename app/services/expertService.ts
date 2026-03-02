import api from "./api";

export interface Symptom {
  code: string;
  name: string;
  category: string;
}

export interface SymptomSelection {
  code: string;
  selected: boolean;
  cfValue: number; // 0.0 - 1.0
}

export interface Diagnosis {
  disease: string;
  cf: number;
  percentage: number;
}

export interface DiagnosisResult {
  diagnosis: Diagnosis;
  allResults: Diagnosis[];
  recommendations: string[];
}

export interface DiagnosisResponse {
  success: boolean;
  data: DiagnosisResult;
}

export interface SymptomsResponse {
  success: boolean;
  data: Symptom[];
}

// NEW: Interface untuk save test result
export interface SaveTestResultData {
  child_id: number;
  total_score: number;
  percentage: number;
  result: string; // "Normal" | "Meragukan" | "Penyimpangan"
  risk_level: string; // "Rendah" | "Sedang" | "Tinggi"
  answers: Record<string, { selected: boolean; cfValue: number }>;
  recommendations: string;
}

export interface SaveTestResultResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    test_date: string;
  };
}

// NEW: Interface untuk test result
export interface TestResult {
  id: number;
  child_id: number;
  user_id: number;
  total_score: number;
  percentage: number;
  result: string;
  risk_level: string;
  answers: Record<string, { selected: boolean; cfValue: number }>;
  recommendations: string;
  test_date: string;
  child_name?: string;
  birth_date?: string;
}

export interface TestResultsResponse {
  success: boolean;
  data: TestResult[];
}

export interface TestResultResponse {
  success: boolean;
  data: TestResult;
}

const expertService = {
  // Get symptoms
  getSymptoms: async (): Promise<SymptomsResponse> => {
    const response = await api.get<SymptomsResponse>("/expert/symptoms");
    return response.data;
  },

  // Diagnose
  diagnose: async (
    childId: number,
    symptoms: SymptomSelection[]
  ): Promise<DiagnosisResponse> => {
    const response = await api.post<DiagnosisResponse>("/expert/diagnose", {
      childId,
      symptoms,
    });
    return response.data;
  },

  // Get test results history (legacy - keep for backward compatibility)
  getResults: async (childId: number): Promise<any> => {
    const response = await api.get(`/expert/results/${childId}`);
    return response.data;
  },

  // NEW: Save test result to database
  saveTestResult: async (
    data: SaveTestResultData
  ): Promise<SaveTestResultResponse> => {
    try {
      const response = await api.post<SaveTestResultResponse>(
        "/test-results/save",
        data
      );
      return response.data;
    } catch (error: any) {
      console.error("Save test result error:", error);
      throw error;
    }
  },

  // NEW: Get test history by child
  getTestHistory: async (childId: number): Promise<TestResultsResponse> => {
    try {
      const response = await api.get<TestResultsResponse>(
        `/test-results/history/${childId}`
      );
      return response.data;
    } catch (error: any) {
      console.error("Get test history error:", error);
      throw error;
    }
  },

  // NEW: Get latest test result
  getLatestTest: async (childId: number): Promise<TestResultResponse> => {
    try {
      const response = await api.get<TestResultResponse>(
        `/test-results/latest/${childId}`
      );
      return response.data;
    } catch (error: any) {
      console.error("Get latest test error:", error);
      throw error;
    }
  },

  // NEW: Delete test result
  deleteTestResult: async (
    testId: number
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await api.delete<{ success: boolean; message: string }>(
        `/test-results/${testId}`
      );
      return response.data;
    } catch (error: any) {
      console.error("Delete test result error:", error);
      throw error;
    }
  },

  // NEW: Get test statistics (optional - untuk dashboard)
  getTestStats: async (childId: number): Promise<any> => {
    try {
      const response = await api.get(`/test-results/stats/${childId}`);
      return response.data;
    } catch (error: any) {
      console.error("Get test stats error:", error);
      throw error;
    }
  },
  getUserHistory: async () => {
    try {
      const response = await api.get("/test-result/user/history");
      return response.data;
    } catch (error: any) {
      console.error("Get user history error:", error);
      throw (
        error.response?.data || {
          success: false,
          message: "Failed to get history",
        }
      );
    }
  },

  // Get history for specific child
  getChildHistory: async (childId: number) => {
    try {
      const response = await api.get(`/test-result/history/${childId}`);
      return response.data;
    } catch (error: any) {
      console.error("Get child history error:", error);
      throw (
        error.response?.data || {
          success: false,
          message: "Failed to get history",
        }
      );
    }
  },

  // Get specific test result by ID
  getTestResultById: async (resultId: number) => {
    try {
      const response = await api.get(`/test-result/${resultId}`);
      return response.data;
    } catch (error: any) {
      console.error("Get test result error:", error);
      throw (
        error.response?.data || {
          success: false,
          message: "Failed to get test result",
        }
      );
    }
  },
};

export default expertService;
