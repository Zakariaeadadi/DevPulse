import api from './api';

export const createEndpoint = (endpointData) => {
    return api.post('/endpoints', endpointData);
};

export const updateEndpoint = (id, endpointData) => {
    return api.put(`/endpoints/${id}`, endpointData);
};

export const getMyEndpoints = () => {
    return api.get('/endpoints');
};

export const getMyEndpointById = (id) => {
    return api.get(`/endpoints/${id}`);
};

export const deleteEndpoint = (id) => {
    return api.delete(`/endpoints/${id}`);
};