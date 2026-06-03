import client from './client';

export const authAPI = {
  signup: (data) => client.post('/auth/signup', data),
  login: (data) => client.post('/auth/login', data),
  refresh: (refreshToken) => client.post('/auth/refresh', { refresh_token: refreshToken }),
  getMe: () => client.get('/auth/me'),
};

export default authAPI;
