import api from "./api";

export interface Child {
  id?: number;
  name: string;
  age: number;
  gender: "laki-laki" | "perempuan";
  parentPhone?: string;
  address?: string;
}

export interface ChildResponse {
  success: boolean;
  message?: string;
  data: Child | Child[];
}

const childService = {
  // Create child
  createChild: async (data: Child): Promise<ChildResponse> => {
    const response = await api.post<ChildResponse>("/child", data);
    return response.data;
  },

  // Get all children
  getChildren: async (): Promise<ChildResponse> => {
    const response = await api.get<ChildResponse>("/child");
    return response.data;
  },

  // Get child by ID
  getChildById: async (id: number): Promise<ChildResponse> => {
    const response = await api.get<ChildResponse>(`/child/${id}`);
    return response.data;
  },

  // Update child
  updateChild: async (id: number, data: Child): Promise<ChildResponse> => {
    const response = await api.put<ChildResponse>(`/child/${id}`, data);
    return response.data;
  },

  // Delete child
  deleteChild: async (id: number): Promise<ChildResponse> => {
    const response = await api.delete<ChildResponse>(`/child/${id}`);
    return response.data;
  },
};

export default childService;
