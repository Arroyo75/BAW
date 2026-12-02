import { create } from "zustand";
import api from "../api/axiosClient";

//adds rating summaries to dogs
const withRatings = async (dogs) => {
    if (dogs.length === 0) return dogs;
    const dogIds = dogs.map(d => d.id);
    const summariesRes = await api.get(`/api/ratings/summaries`, {params: {dogIds}});
    const summaries = summariesRes.data ?? [];
    const summaryMap = Object.fromEntries(summaries.map(s => [s.dogId, s]));
    return dogs.map(dog => {
        const summary = summaryMap[dog.id];
        return { ...dog, avgRating: summary?.average ?? 0, ratingCount: summary?.count ?? 0 };
    });
};

const useDogStore = create((set) => ({
    dog: null,
    dogs: [],
    ownerDogs: [],
    isLoading: false,
    error: null,
    page: 0,
    totalPages: 0,

    //Stare - bez ocen
    // fetchDogs: async ({page=0, size=12, search = ""}) => {
    //     set({isLoading: true, error: null});
    //     try {
    //         const res = await api.get(`/api/dogs`, {params: {page, size, search: search || undefined},});
    //         console.log(res.data); 
    //         set({dogs: res.data.content ?? res.data,page: page,totalPages: res.data.totalPages ?? 1,isLoading: false,});
    //         return res.data;
    //     } catch(err){
    //         set({
    //             error: err.response?.data?.message || err.message,
    //             isLoading: false,
    //         });
    //     }
    //     return err;
    // },

    //Nowe - z ocenami
    fetchDogs: async ({page=0, size=12, search = ""}) => {
        set({isLoading: true, error: null});
        try {
            const dogRes = await api.get(`/api/dogs`, {params: {page, size, search: search || undefined},});
            
            const dogsWithRatings = await withRatings(dogRes.data.content ?? []);
            set({dogs: dogsWithRatings, page, totalPages: dogRes.data.totalPages ?? 1,isLoading: false,});
        } catch(err){
            set({
                error: err.response?.data?.message || err.message,
                isLoading: false,
            });
        }
    },

    fetchDogById: async (dogId) => {
        if(!dogId){
            set({error: "Error, no DogId", isLoading: false});
            return;
        }
        set({isLoading: true, error: null})
        try {
            const res = await api.get(`/api/dogs/${dogId}`);
            set({dog: res.data, isLoading: false})
        } catch(err){
            set({
                error: err.response?.data?.message || err.message,
                isLoading: false,
            });
        }
    },
    fetchDogsByOwnerId: async (ownerId) => {
        if(!ownerId){
            set({error: "Error, no OwnerId", isLoading: false});
            return;
        }
        set({isLoading: true, error: null})
        try {
            const res = await api.get(`/api/dogs/${ownerId}/owner`);
            const ownerDogs = await withRatings(res.data.content ?? []);
            set({ownerDogs, isLoading: false})
        } catch(err){
            set({
                error: err.response?.data?.message || err.message,
                isLoading: false,
            });
        }
    },

    clearDog: () => set({ dog: null }),

    createDog: async (dogData) => {
        set({isLoading: true, error: null});
        try{
            const res = await api.post("/api/dogs", dogData);
            set((state) => ({dogs: [res.data, ...state.dogs], isLoading: false,}));
            return res.data;
        } catch(err){
            set({
                error: err.response?.data?.message || err.message,
                isLoading: false,
            });
        }
    },
    deleteDog: async (dogId) => {
        set({ isLoading: true, error: null})
        
        try {
            const res = await api.delete(`/api/dogs/${dogId}`);
            set((state) => ({ ownerDogs: state.ownerDogs.filter(dog => dog.id !== dogId), isLoading: false,
        }));
        return res.data;
        
        }catch(err){
            set({
                error: err.response?.data?.message || err.message,
                isLoading: false,
            });
        }
    },
    updateDog : async (dogId, formData) => {
        set({isLoading: true, error: null});
        try{
            const res = await api.put(`/api/dogs/${dogId}`, formData);
            set({ dog: res.data, isLoading: false});
            return true;
        } catch(err){
            set({
            error: err.response?.data?.message || err.message,
            isLoading: false,
        });
        return false;
        }
    },
    
}));

export default useDogStore;