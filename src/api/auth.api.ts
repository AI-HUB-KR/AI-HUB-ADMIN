import apiClient from './client';

export const logout = async (): Promise<void> => {
  await apiClient.post('/api/v1/users/logout');
};

export const getMe = async () => {
  const response = await apiClient.get('/api/v1/users/me');
  return response.data;
};
