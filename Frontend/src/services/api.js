import axios from "axios";
import { logRequest, logResponse, logError } from "../utils/logger";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  timeout: 10000
});

API.interceptors.request.use(
  (config) => {
    logRequest({
      method: config.method,
      url: config.url,
      data: config.data ? JSON.stringify(config.data).slice(0, 1000) : undefined,
      timestamp: new Date().toISOString()
    });
    return config;
  },
  (error) => {
    logError({ message: "Request setup error", error: (error && error.message) || String(error), timestamp: new Date().toISOString() });
    return Promise.reject(error);
  }
);

API.interceptors.response.use(
  (response) => {
    logResponse({
      method: response.config?.method,
      url: response.config?.url,
      status: response.status,
      timestamp: new Date().toISOString()
    });
    return response;
  },
  (error) => {
    const e = {
      message: error?.message || "Unknown",
      url: error?.config?.url,
      status: error?.response?.status,
      timestamp: new Date().toISOString()
    };
    logError(e);
    return Promise.reject(error);
  }
);

export const createShortUrl = (data) => API.post("/items", data);

export const getUrlStats = (shortcode) => API.get(`/items/${shortcode}`);

export const getAllShortUrls = () => API.get(`/items`);

export default API;
