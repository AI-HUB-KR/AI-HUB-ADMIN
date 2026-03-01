export interface ApiResponse<T> {
  success: boolean;
  detail: T;
  timestamp: string;
}

export interface LegacyApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
