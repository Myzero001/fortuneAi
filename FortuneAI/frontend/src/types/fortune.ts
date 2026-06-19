export interface FortuneRequest {
  name: string;
  date_of_birth: string;
  question: string;
}

export interface FortuneResponse {
  summary: string;
  career_outlook: string;
  financial_outlook: string;
  relationship_outlook: string;
  general_advice: string;
}

export interface FortuneResult {
  id?: string;
  name: string;
  date_of_birth: string;
  question: string;
  response: FortuneResponse;
  created_at?: string;
}

export interface HistoryItem {
  id: string;
  name: string;
  date_of_birth: string;
  question: string;
  created_at: string;
}

export interface ApiError {
  success: false;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}
