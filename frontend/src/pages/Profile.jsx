import { useEffect, useState } from "react";
import userImg from "../assets/avatar.svg"
import Tile from "../components/Tile";
import DogForm from "../components/DogForm";
import useUserStore  from "../stores/userStore";
import useAuthStore from "../stores/authStore";
import useDogStore from "../stores/dogStore";

export default function Profile() {
  const [showForm, setShowForm] = useState(false);
  const { user, isLoading, error, fetchUserProfile } = useUserStore();
  const { ownerDogs, fetchDogsByOwnerId, deleteDog, error: dogsError, isLoading: dogsLoading } = useDogStore();
  const [editingDog, setEditingDog] = useState(null);

  const userId = useAuthStore((state) => state.getUserId());

  //average of rated dogs
  const ratedDogs = ownerDogs.filter(d => d.ratingCount > 0);
  const ownerAvgRating = ratedDogs.length > 0
    ? (ratedDogs.reduce((sum, d) => sum + d.avgRating, 0) / ratedDogs.length).toFixed(1)
    : "-";

  useEffect(() => {
    if(!userId) return;
    fetchUserProfile(userId)
  }, [fetchUserProfile, userId]);

  useEffect(() => {
    if (!userId) return;
    fetchDogsByOwnerId(userId);
  }, [userId, fetchDogsByOwnerId]);

  //Do testow
  // const handleMakeAdmin = async () => {
  //   if (!user?.id) return;

  //   const success = await changeUserRole(user.id, "ADMIN"); 
  //   if (success) {
  //     alert("User promoted to ADMIN");
  //   } else {
  //     alert("Failed to change role");
  //   }
  // };

  const handleEditDog = (dogId) => {
    const dog = ownerDogs.find(d => d.id === dogId);
    if (!dog) return;

    setEditingDog(dog);
    setShowForm(true);
  };

  const handleDeleteDog = async (dogId) => {
    const success = await deleteDog(dogId);

    if (!success) {
      alert("Failed to delete dog");
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingDog(null);
  };

  if (isLoading) return <div className="p-24 text-center">Loading profile...</div>;
  if (error) return <div className="p-24 text-center text-red-500">{error}</div>;
  if (!user) return null;
  if (dogsLoading) return <div className="p-24 text-center">Loading profile...</div>;
  if (dogsError) return <div className="p-24 text-center text-red-500">{dogsError}</div>;

  return (
    <div className="min-h-screen p-24 items-center font-mono">
      <div className="bg-white shadow-xl rounded-xl p-16 font-mono max-w-4xl mx-auto flex flex-col items-center text-center">
        <img src = {userImg} alt={user.firstName} className="w-32 h-32 rounded-full object-cover ring-2 ring-gray-500 shadow-xl mb-4 p-1 shadow"/>

        <h1 className="text-4xl">{user.firstName} {user.lastName}</h1>

        <p className="text-gray-500 font-bold my-3 leading-relaxed text-xl">{user.username}</p>
        <p className="text-gray-500 font-light my-3 leading-relaxed">Lorem ipsum dolor sit amet, consectetur adipiscing elit!</p>
        {/* <button
        onClick={handleMakeAdmin}
        className="mt-6 px-8 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl">Admin</button>
        <hr className="my-6 w-2/3 border-gray-300 h-0.5" /> */}
        <button onClick={() => {setEditingDog(null); setShowForm(true)}} className="px-10 py-2 bg-gradient-to-r from-emerald-500 to-green-700 hover:bg-green-700 text-white rounded-xl">Add Dog</button>

        <hr className="my-6 w-2/3 border-gray-300 h-0.5" />

        <div className="flex mt-5 w-full justify-evenly">
            <div className="flex flex-col items-center">
              <h1 className="text-4xl">🐶</h1>
              <h2 className="text-2xl font-semibold mb-3">{ownerDogs.length}</h2>
              <p className="text-gray-500 text-small">Dogs</p>
            </div>
            <div className="flex flex-col items-center">
              <h1 className="text-4xl">⭐</h1>
              <h2 className="text-2xl font-semibold mb-3">{ownerAvgRating}</h2>
              <p className="text-gray-500 text-small">Rate</p>
            </div>
        </div>
        <hr className="my-6 w-2/3 border-gray-300 h-0.5" />
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Your Dogs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {ownerDogs.map(dog => (
              <Tile key={dog.id} {...dog} showActions onEdit={handleEditDog} onDelete={handleDeleteDog}/>
            ))}
          </div>
        </div>
      </div>   
      {showForm && (<DogForm onClose={closeForm} initialData={editingDog} onSuccess={() => {fetchDogsByOwnerId(userId); closeForm();}}/>)}
    </div>
  );
  
}
  