// services/testResultService.ts
import api from "./api";

export interface TestAnswer {
  question_id: number;
  question: string;
  answer: number;
}

export interface Definition {
  title: string;
  description: string;
}

export interface TestResult {
  id?: number;
  child_id: number;
  user_id?: number;
  total_score: number;
  percentage: number;
  result: string;
  risk_level: string;
  cf_value?: number; // CF Value
  answers: TestAnswer[];
  recommendations?: string[];
  definition?: Definition;
  test_date?: string;
  Child?: {
    name: string;
    age: number;
    gender: string;
  };
}

export interface TestResultResponse {
  success: boolean;
  message?: string;
  data?: TestResult | TestResult[];
}

const testResultService = {
  saveTestResult: async (testData: TestResult): Promise<TestResultResponse> => {
    try {
      console.log("📡 Saving test result...", testData);
      const response = await api.post<TestResultResponse>(
        "/test-result/save",
        testData
      );
      console.log("✅ Test saved:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("❌ Save error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Gagal menyimpan hasil tes",
      };
    }
  },

  getAllTestResults: async (): Promise<TestResultResponse> => {
    try {
      const response = await api.get<TestResultResponse>("/test-result");
      return response.data;
    } catch (error: any) {
      console.error("❌ Get all error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Gagal memuat riwayat tes",
      };
    }
  },

  getTestResultsByChild: async (
    childId: number
  ): Promise<TestResultResponse> => {
    try {
      const response = await api.get<TestResultResponse>(
        `/test-result/history/${childId}`
      );
      return response.data;
    } catch (error: any) {
      console.error("❌ Get by child error:", error);
      return {
        success: false,
        message:
          error.response?.data?.message || "Gagal memuat riwayat tes anak",
      };
    }
  },

  getLatestTestResult: async (childId: number): Promise<TestResultResponse> => {
    try {
      const response = await api.get<TestResultResponse>(
        `/test-result/latest/${childId}`
      );
      return response.data;
    } catch (error: any) {
      console.error("❌ Get latest error:", error);
      return {
        success: false,
        message:
          error.response?.data?.message || "Gagal memuat hasil tes terbaru",
      };
    }
  },

  getTestResultById: async (id: number): Promise<TestResultResponse> => {
    try {
      const response = await api.get<TestResultResponse>(`/test-result/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("❌ Get by ID error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Gagal memuat hasil tes",
      };
    }
  },

  deleteTestResult: async (id: number): Promise<TestResultResponse> => {
    try {
      const response = await api.delete<TestResultResponse>(
        `/test-result/${id}`
      );
      return response.data;
    } catch (error: any) {
      console.error("❌ Delete error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Gagal menghapus hasil tes",
      };
    }
  },
};

export default testResultService;
