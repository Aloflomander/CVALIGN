import client from './client';

export const jobsAPI = {
  create: (data) => client.post('/jobs', data),
  list: (params) => client.get('/jobs', { params }),
  get: (id) => client.get(`/jobs/${id}`),
  update: (id, data) => client.put(`/jobs/${id}`, data),
  delete: (id) => client.delete(`/jobs/${id}`),
  getStats: (id) => client.get(`/jobs/${id}/stats`),
};

export default jobsAPI;
