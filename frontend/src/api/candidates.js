import client from './client';

export const candidatesAPI = {
  upload: (jobId, files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return client.post(`/jobs/${jobId}/candidates`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  list: (jobId, params) => client.get(`/jobs/${jobId}/candidates`, { params }),
  get: (jobId, candidateId) => client.get(`/jobs/${jobId}/candidates/${candidateId}`),
  evaluateSingle: (jobId, candidateId) =>
    client.post(`/jobs/${jobId}/candidates/${candidateId}/evaluate`),
  evaluateAll: (jobId) => client.post(`/jobs/${jobId}/candidates/evaluate-all`),
  updateNotes: (jobId, candidateId, notes) =>
    client.patch(`/jobs/${jobId}/candidates/${candidateId}/notes`, { notes }),
  export: (jobId) =>
    client.get(`/jobs/${jobId}/export`, { responseType: 'blob' }),
};

export default candidatesAPI;
