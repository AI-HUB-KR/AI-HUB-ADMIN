import apiClient from './client';
import type { AIModel, CreateAIModelRequest, UpdateAIModelRequest } from '../types/model.types';
import type { ApiResponse, LegacyApiResponse } from '../types/api.types';
import { extractApiData } from './response';

interface BackendAIModel {
  modelId: number;
  modelName: string;
  displayName: string;
  inputPricePer1m: number | string;
  outputPricePer1m: number | string;
  modelMarkupRate?: number | string;
  isActive: boolean;
  createdAt: string;
}

const toNumber = (value: number | string | null | undefined): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const mapModel = (model: BackendAIModel): AIModel => ({
  modelId: model.modelId,
  modelName: model.modelName,
  displayName: model.displayName,
  inputPricePerToken: toNumber(model.inputPricePer1m),
  outputPricePerToken: toNumber(model.outputPricePer1m),
  modelMarkupRate: toNumber(model.modelMarkupRate ?? 0),
  isActive: model.isActive,
  createdAt: model.createdAt,
});

export const getModels = async (): Promise<AIModel[]> => {
  const response = await apiClient.get<ApiResponse<BackendAIModel[]> | LegacyApiResponse<BackendAIModel[]>>('/api/v1/admin/models');
  const models = extractApiData<BackendAIModel[]>(response.data);

  if (!Array.isArray(models)) {
    return [];
  }

  return models.map(mapModel);
};

export const getModel = async (modelId: number): Promise<AIModel> => {
  const response = await apiClient.get<ApiResponse<BackendAIModel> | LegacyApiResponse<BackendAIModel>>(`/api/v1/admin/models/${modelId}`);
  const model = extractApiData<BackendAIModel>(response.data);
  return mapModel(model);
};

export const createModel = async (request: CreateAIModelRequest): Promise<AIModel> => {
  const payload = {
    modelName: request.modelName,
    displayName: request.displayName,
    displayExplain: '',
    inputPricePer1m: request.inputPricePerToken,
    outputPricePer1m: request.outputPricePerToken,
    modelMarkupRate: request.modelMarkupRate,
    isActive: request.isActive,
  };

  const response = await apiClient.post<ApiResponse<BackendAIModel> | LegacyApiResponse<BackendAIModel>>('/api/v1/admin/models', payload);
  const model = extractApiData<BackendAIModel>(response.data);
  return mapModel(model);
};

export const updateModel = async (modelId: number, request: UpdateAIModelRequest): Promise<AIModel> => {
  const payload = {
    displayName: request.displayName,
    displayExplain: '',
    inputPricePer1m: request.inputPricePerToken,
    outputPricePer1m: request.outputPricePerToken,
    modelMarkupRate: request.modelMarkupRate,
    isActive: request.isActive,
  };

  const response = await apiClient.put<ApiResponse<BackendAIModel> | LegacyApiResponse<BackendAIModel>>(
    `/api/v1/admin/models/${modelId}`,
    payload,
  );
  const model = extractApiData<BackendAIModel>(response.data);
  return mapModel(model);
};

export const deleteModel = async (modelId: number): Promise<void> => {
  await apiClient.delete(`/api/v1/admin/models/${modelId}`);
};
