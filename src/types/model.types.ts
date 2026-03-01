export interface AIModel {
  modelId: number;
  modelName: string;
  displayName: string;
  inputPricePerToken: number;
  outputPricePerToken: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreateAIModelRequest {
  modelName: string;
  displayName: string;
  inputPricePerToken: number;
  outputPricePerToken: number;
  isActive: boolean;
}

export interface UpdateAIModelRequest extends CreateAIModelRequest {}
