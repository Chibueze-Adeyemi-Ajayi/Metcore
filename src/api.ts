import axios from 'axios';
import { loadingObservable } from './utils/loadingObservable';

const api = axios.create({
    baseURL: '/api', // Proxy handles this to localhost:3000
});

// Add a request interceptor to add the auth token
// Add a request interceptor to add the auth token and start loading
api.interceptors.request.use(
    (config) => {
        loadingObservable.startLoading();
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        loadingObservable.stopLoading();
        return Promise.reject(error);
    }
);

// Add a response interceptor to stop loading
api.interceptors.response.use(
    (response) => {
        loadingObservable.stopLoading();
        return response;
    },
    (error) => {

        loadingObservable.stopLoading();
        return Promise.reject(error);
    }
);

export default api;
