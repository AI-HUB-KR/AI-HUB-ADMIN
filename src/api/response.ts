import type { ApiResponse, LegacyApiResponse } from '../types/api.types';

type AnyApiResponse<T> = ApiResponse<T> | LegacyApiResponse<T>;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const extractApiData = <T>(payload: AnyApiResponse<T> | T): T => {
  if (isObject(payload)) {
    if ('detail' in payload) {
      return payload.detail as T;
    }
    if ('data' in payload) {
      return payload.data as T;
    }
  }

  return payload as T;
};
