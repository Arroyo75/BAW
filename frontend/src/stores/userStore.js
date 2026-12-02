import { create } from "zustand";
import api from "../api/axiosClient";

const useUserStore = create((set) => ({
    user: null,
    users: [],
    dogs: [],
    isLoading: false,
    error: null,

    fetchUserProfile: async (userId) => {
        if(!userId){
            set({error: "Error, no UserId", isLoading: false});
            return;
        }
        set({isLoading: true, error: null})
        try {
            const res = await api.get(`/api/users/${userId}`);
            console.log(res.data); 
            set({user: res.data, dogs: res.data.dogs || [], isLoading: false})
        } catch(err){
            set({
                error: err.response?.data?.message || err.message,
                isLoading: false,
            });
        }
  },
    updateUser : async (userId, formData) => {
        set({isLoading: true, error: null});
        try{
            const res = await api.put(`/api/users/${userId}`, formData);
            set({ user: res.data, isLoading: false});
            return true;
        } catch(err){
            set({
            error: err.response?.data?.message || err.message,
            isLoading: false,
        });
        return false;
        }
    },
    fetchUsers: async (search) => {
        set({isLoading: true, error: null});
        try{
            const res = await api.get("/api/users", {params: {search: search || undefined }});
            set({ users: res.data.content || [], isLoading: false });
            return true;
        } catch(err){
            set({
            error: err.response?.data?.message || err.message,
            isLoading: false,
        });
        return false;
        }
    },
    changeUserRole: async (userId, role) => {
        try {
            await api.put(`/api/users/${userId}/roles`, {
            role: role, 
            });

            set((state) => ({
            users: state.users.map((u) =>
                u.id === userId
                ? { ...u, roles: [...(u.roles || []), role] } 
                : u
            ),
            }));

            console.log("Role changed successfully:", role);
            return true;
        } catch (err) {
            set({ error: err.response?.data?.message || err.message });
            return false;
        }
    },
}));

export default useUserStore;