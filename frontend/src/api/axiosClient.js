import axios from 'axios';

const API_BASE = '';

const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true //sends httpOnly cookie on every request automatically
});

api.interceptors.request.use((config) => {
    const token = getAccessToken();
    if(token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;

        if(error.response?.status == 401 && !original._retry) {
            original._retry = true;

            try {
                const { data } = await axios.post(
                    `${API_BASE}/api/auth/refresh`,
                    {},
                    { withCredentials: true }
                );

                setAccessToken(data.accessToken);

                original.headers.Authorization = `Bearer ${data.accessToken}`;
                return api(original);
            } catch {
                //refresh failed - token expired or cookie gone
                clearAccessToken();
                if (navigateFn) {
                    navigateFn('/login');
                } else {
                    window.location.href = '/login'; // fallback
                }
                return Promise.reject(error);
            }
        }

        return Promise.reject(error);
    }
)
//token-bridge
//set by authStore after init to avoid circular import
let getAccessToken = () => null;
let setAccessToken = () => {};
let clearAccessToken = () => {};
let navigateFn = null;

export function registerTokenBridge(getFn, setFn, clearFn) {
    getAccessToken = getFn;
    setAccessToken = setFn;
    clearAccessToken = clearFn;
}

export function registerNavigate(fn) {
    navigateFn = fn;
}

export default api;