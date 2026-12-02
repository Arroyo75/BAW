import { create } from "zustand";
import api from "../api/axiosClient";

const useRatingStore = create((set) => ({
    summary: null,
    summaries: [],
    isLoading: false,
    error: null,
    
    submitRating: async (dogId, value) => {
        if(!dogId || value < 1 || value > 5){
            set({error: "Error", isLoading: false});
            return;
        }
         set({isLoading: true, error: null})
         try {
            const res = await api.post(`/api/ratings`, { dogId, rating: value });
            console.log(res.data); 
            set({isLoading: false});
            return true;
        } catch(err){
            set({
                error: err.response?.data?.message || err.message,
                isLoading: false,
            });
            return false;
        }
    },

    fetchDogSummary: async (dogId) => {
        if(!dogId) return;

        set({error: null, isLoading: true})
        
        try {
            const res = await api.get(`/api/ratings/${dogId}/summary`);
            set({summary: res.data, isLoading: false});
            } catch (err) {
            set({
                error: err.response?.data?.message || err.message,
                isLoading: false,
            });
        }
    },



})
);
export default useRatingStore;