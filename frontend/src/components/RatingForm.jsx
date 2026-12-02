import { useState } from "react";
import useRatingStore from "../stores/ratingStore";
import { useParams } from "react-router-dom";

export default function RatingForm( {onClose, onSuccess} ) {
  const [rate, setRate] = useState("");

  const {id: dogId} = useParams();
  const { submitRating, isLoading, error } = useRatingStore();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const success = await submitRating(dogId, rate);
    if (success) {
      onClose();
      if (onSuccess) onSuccess();
    }
  };

  if (isLoading) return <div className="p-24 text-center">Loading form...</div>;
  if (error) return <div className="p-24 text-center text-red-500">{error}</div>;
  
  return (
    <div className="fixed inset-0 bg-black/40 font-mono flex items-center">
      <div className="w-full max-w-md bg-white shadow-2xl p-8 rounded-xl mx-auto relative">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 text-xl hover:text-gray-700">X</button>
        <div className="text-center mb-6">
          <div className="text-4xl mb-2 ">🐾</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-3">Rate this dog!</h1>
          <p className="text-gray-400 text-sm mb-6">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex justify-center gap-3">
              {[1,2,3,4,5].map((value) => (
                <button type="button" key={value} onClick={() => setRate(value)}
                className={`w-12 h-12 rounded-full text-xl font-bold transition ${
                  value <= rate ? "bg-green-300 text-white"
                      : "bg-gray-200 text-gray-500 hover:bg-gray-300"
                }`}>{value}</button>
              ))}
            </div>
            <button type="submit" className="py-2 bg-gradient-to-r from-emerald-500 to-green-700 hover:bg-green-700 text-white rounded-xl">Add</button>
          </form>
        </div>
        </div>
      </div>


  );
}