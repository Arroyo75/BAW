import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import useDogStore from "../stores/dogStore";
import RatingForm from "../components/RatingForm";
import useAuthStore from "../stores/authStore";
import useRatingStore from "../stores/ratingStore";

export default function Details() {
  const [showForm, setShowForm] = useState(false);
  const {id} = useParams();
  const { hasRole } = useAuthStore();

  const {dog, fetchDogById, clearDog, isLoading, error} = useDogStore();
  const { summary, fetchDogSummary } = useRatingStore();

  useEffect(() => {
    fetchDogById(id);

    return () => {
      clearDog(); 
    };
  }, [id, fetchDogById, clearDog]);
  
  useEffect(() => {
    fetchDogSummary(id);
  }, [id, fetchDogSummary]);

  if (isLoading) return <div className="p-24 text-center">Loading dog...</div>;
  if (error) return <div className="p-24 text-center text-red-500">{error}</div>;
  if(!dog) return null;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="bg-white rounded shadow-lg overflow-hidden">
        <div className="relative">
          <img src={dog.image} alt={dog.nickname} className ="w-full object-cover h-96"/>
          {hasRole("JUDGE") && (
            <button onClick={() => setShowForm(true)} className="absolute bottom-4 right-4 w-12 h-12 bg-white rounded-full text-gray-600 text-2xl font-bold flex items-center
            justify-center shadow-lg transition hover:scale-110 active:scale-95" >+</button>
          )}
        </div>
        <div className="p-6 gap-5 flex flex-col">
          <h1 className="text-3xl font-bold text-gray-800">{dog.nickname}</h1>
          <div className="items-center gap-4 flex">
           <span className=" bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-semibold">{dog.breed}</span> 
           <span className="text-gray-500 text-sm">{dog.age} years old</span>
          </div>
          {summary && (
            <div className="text-yellow-500 font-semibold text-lg">
              ⭐ {summary.average.toFixed(1)} / 5 ({summary.count})
            </div>
          )}
          <p className="text-gray-600 leading-relaxed">{dog.description}</p>
        </div>
      </div>
      {showForm && (<RatingForm onClose={() => setShowForm(false)} onSuccess={() => {fetchDogSummary(id); setShowForm(false);}}/>)} 
    </div>
  );
}