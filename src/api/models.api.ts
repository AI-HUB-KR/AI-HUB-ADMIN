import apiClient from './client';
import type { AIModel, CreateAIModelRequest, UpdateAIModelRequest } from '../types/model.types';
import type { ApiResponse } from '../types/api.types';

export const getModels = async (): Promise<AIModel[]> => {
  const response = await apiClient.get<ApiResponse<AIModel[]>>('/api/v1/admin/models');
  return response.data.data;
};

export const getModel = async (modelId: number): Promise<AIModel> => {
  const response = await apiClient.get<ApiResponse<AIModel>>(`/api/v1/admin/models/${modelId}`);
  return response.data.data;
};

export const createModel = async (request: CreateAIModelRequest): Promise<AIModel> => {
  const response = await apiClient.post<ApiResponse<AIModel>>('/api/v1/admin/models', request);
  return response.data.data;
};

export const updateModel = async (modelId: number, request: UpdateAIModelRequest): Promise<AIModel> => {
  const response = await apiClient.put<ApiResponse<AIModel>>(`/api/v1/admin/models/${modelId}`, request);
  return response.data.data;
};

export const deleteModel = async (modelId: number): Promise<void> => {
  await apiClient.delete(`/api/v1/admin/models/${modelId}`);
};
