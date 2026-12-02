import { create } from 'zustand';
import api, { registerTokenBridge } from '../api/axiosClient';
import axios from 'axios';

const useAuthStore = create((set, get) => ({
    accessToken: null,
    userId: null,
    roles: [],

    isLoggedIn: () => get().accessToken !== null,
    hasRole: (role) => get().roles.includes(role),

    login: async (email, password) => {
        const { data } = await api.post('/api/auth/login', { email, password });
        set({
            accessToken: data.accessToken,
            userId: data.userId,
            roles: data.roles
        });
    },

    logout: async (navigate) => {
        try {
            const token = get().accessToken;
            await api.post('/api/auth/logout', {}, {
                headers: { Authorization: `Bearer ${token}`}
            });
        } finally {
            set({ accessToken: null, userId: null, roles: [] });
            navigate('/login');
        }
    },

    hydrate: async () => {
        try {
            const { data } = await axios.post(
                '/api/auth/refresh',
                {},
                { withCredentials: true }
            );
            set({
                accessToken: data.accessToken,
                userId: data.userId,
                roles: data.roles
            });
        } catch {
            set({ accessToken: null, userId: null, roles: [] });
        }
    },

    getAccessToken: () => get().accessToken,
    getUserId: () => get().userId,
    setAccessToken: (token) => set({ accessToken: token}),
    setUserId: (id) =>  set({userId: id}),
    clearAccessToken: () => set({ accessToken: null })

}));

const store = useAuthStore.getState();

registerTokenBridge(
    store.getAccessToken,
    store.setAccessToken,
    store.clearAccessToken
);

export default useAuthStore;