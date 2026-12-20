import api from './api.js';

export const getHistory = (id) => {
    return api.get(`/endpoints/${id}/history`);
};

export const getStatistics = (id, { start, end }) => {
    return api.get(`/endpoints/${id}/stats`, {
        params: { start, end },
    });
};

export const getLatestResult = (id) =>
    api.get(`/endpoints/${id}/latest`);