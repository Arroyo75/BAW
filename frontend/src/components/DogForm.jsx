import { useState } from "react";
import { validateInput } from "../utils/validation.jsx";
import useDogStore from "../stores/dogStore.js";

export default function DogForm( {onClose, onSuccess, initialData = null} ) {

  const [formError, setFormError] = useState("");
  const { createDog, updateDog } = useDogStore();
  const isEditMode = Boolean(initialData);

  const [formData, setFormData] = useState( initialData ? {
      nickname: initialData.nickname,
      breed: initialData.breed,
      age: initialData.age,
      image: initialData.image,
      description: initialData.description,
    }: {
      nickname: "",
      breed: "",
      age: "",
      image: "",
      description: "",
    }
  );

  // WALIDACJA
  const validationRules = {
    nickname: { min: 3, max: 30, required: true},
    breed: { min: 3, max: 30, required: true},
    age : { min: 0, max: 25, required: true, type: "number" },
    image: { required: false },
    description: { required: true},
  };

  const handleValidation = () => {
      setFormError(""); 
      let isValid = true;
  
      Object.keys(formData).forEach((field) => {
        const error = validateInput(field, formData[field], validationRules[field], formData);
        if (error) {
          isValid = false;
          setFormError(error); 
        }
      });
  
      return isValid;
    };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!handleValidation()) return;

    const success = isEditMode ? await updateDog(initialData.id, formData) : await createDog(formData);
    if(success){
      if (onSuccess) onSuccess();
    }
    console.log("Formularz poprawny:", formData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value}));
  };

  return (
    <div className="fixed inset-0 bg-black/40 font-mono flex items-center">
      <div className="w-full max-w-md bg-white shadow-2xl p-8 rounded-xl mx-auto relative">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 text-xl hover:text-gray-700">X</button>
        <div className="text-center mb-6">
          <div className="text-4xl mb-2 ">🐾</div>
          <h1 className="text-2xl font-bold text-gray-800">{isEditMode ? "Edit dog" : "Add dog"}</h1>
          {formError && (
            <p className="mb-4 text-sm text-red-600 font-semibold text-center">
              {formError}
            </p>
          )}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="flex text-sm font-medium text-gray-700 mb-1">Nick</label>
              <input type="text" name="nickname" value={formData.nickname} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
              placeholder="Spike"></input>
            </div>
            <div>
              <label className="flex text-sm font-medium text-gray-700 mb-1">Breed</label>
              <input type="text" name="breed" value={formData.breed} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
              placeholder="German Shepherd"></input>
            </div>
            <div>
              <label className="flex text-sm font-medium text-gray-700 mb-1">Age</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
              placeholder="2"></input>
            </div>
            <div>
              <label className="flex text-sm font-medium text-gray-700 mb-1">Image</label>
              <input type="text" name="image" value={formData.image} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" ></input>
            </div>
            <div>
              <label className="flex text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={formData.description} name="description" onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
              placeholder="Lorem ipsum dolor sit amet ..."></textarea>
            </div>
            <button type="submit" className="py-2 bg-gradient-to-r from-emerald-500 to-green-700 hover:bg-green-700 text-white rounded-xl">{isEditMode ? "Save" : "Add"}</button>
          </form>
        </div>
        </div>
      </div>


  );
}