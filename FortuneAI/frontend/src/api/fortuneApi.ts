import axios, { AxiosInstance } from 'axios';
import { FortuneRequest, FortuneResponse, HistoryItem, FortuneResult } from '../types/fortune';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class FortuneApi {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: `${API_URL}/api/v1`,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add token to requests if available
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  async generateFortune(request: FortuneRequest): Promise<FortuneResponse> {
    try {
      const response = await this.api.post<FortuneResponse>('/fortune', request);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getHistory(): Promise<HistoryItem[]> {
    try {
      const response = await this.api.get<HistoryItem[]>('/history');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getHistoryDetail(id: string): Promise<FortuneResult> {
    try {
      const response = await this.api.get<FortuneResult>(`/history/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      // FastAPI raises HTTPException as { detail }, the global handler uses { message }.
      const data = error.response?.data;
      const message = data?.message || data?.detail || error.message;
      return new Error(message);
    }
    return error instanceof Error ? error : new Error('An unknown error occurred');
  }
}

export const fortuneApi = new FortuneApi();
