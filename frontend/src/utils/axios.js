import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/v1',
  withCredentials: true, // Important for sending/receiving cookies
});

// Request interceptor to inject access token
api.interceptors.request.use(
  (config) => {
    console.log(`[Axios Request] ${config.method.toUpperCase()} ${config.url}`);
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// State for handling concurrent refreshes
let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token, error = null) => {
  refreshSubscribers.forEach((cb) => cb(token, error));
  refreshSubscribers = [];
};

// Response interceptor for silent refresh
api.interceptors.response.use(
  (response) => {
    console.log(`[Axios Response] ${response.config.method.toUpperCase()} ${response.config.url} - ${response.status}`);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.log(`[Axios Error] ${originalRequest.method.toUpperCase()} ${originalRequest.url} - ${error.response?.status}`);

    // Skip refresh logic for the refresh endpoint itself to prevent infinite loops
    if (originalRequest.url.includes('/auth/refresh')) {
      return Promise.reject(error);
    }

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;
        console.log('[Interceptor] Refresh Started');

        try {
          // Attempt silent refresh using the httpOnly cookie
          // Using global axios to completely bypass interceptors
          const res = await axios.post(
            'http://localhost:5000/api/v1/auth/refresh',
            {},
            { withCredentials: true }
          );

          if (res.data.success) {
            const { accessToken } = res.data.data;
            localStorage.setItem('accessToken', accessToken);
            console.log('[Interceptor] Refresh Succeeded');
            
            isRefreshing = false;
            onRefreshed(accessToken, null);
            
            // Retry the original request
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          console.log('[Interceptor] Refresh Failed, executing logout procedure');
          isRefreshing = false;
          localStorage.removeItem('accessToken');
          
          // Reject all queued requests
          onRefreshed(null, refreshError);
          
          return Promise.reject(refreshError);
        }
      }

      // If already refreshing, queue the request
      console.log(`[Interceptor] Queueing request: ${originalRequest.url}`);
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((token, err) => {
          if (err) {
            reject(err);
          } else {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          }
        });
      });
    }
    
    return Promise.reject(error);
  }
);

export default api;
