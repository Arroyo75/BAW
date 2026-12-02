import { useState } from "react";
import useUserStore from "../stores/userStore";
import useAuthStore from "../stores/authStore";
import userImg from "../assets/avatar.svg";
import { validateInput } from "../utils/validation.jsx";

export default function Settings() {
  const user = useUserStore((state) => state.user);

  if (!user) return <div className="p-24 text-center">Loading...</div>;

  //key resets the form when a different user is loaded
  return <SettingsForm key={user.id} user={user} />;
}

function SettingsForm({ user }) {

  const [formError, setFormError] = useState(null);

  const updateUser = useUserStore((state) => state.updateUser);
  const userId = useAuthStore((state) => state.getUserId());
  const [formData, setFormData] = useState({
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    username: user.username || "",
    email: user.email || "",
    phoneNumber: user.phoneNumber || "",
  });

  // WALIDACJA
  const validationRules = {
    firstName: { min: 3, max: 30, required: true},
    lastName: { min: 3, max: 30, required: true},
    username : { min: 3, max: 50, required: true },
    email: { max: 100, email: true, required: true},
    phoneNumber: { min: 9, max: 9, required: true },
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

    const success = await updateUser(userId, formData);

    if (success) {
      alert("Profile updated successfully");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (

    <div className="min-h-screen p-24 items-center font-mono">
      <div className="bg-white shadow-xl rounded-xl p-16 font-mono max-w-4xl mx-auto flex flex-col items-center text-center">
        <img src = {userImg} alt={user.firstName} className="w-32 h-32 rounded-full object-cover ring-2 ring-gray-500 shadow-xl mb-8 p-1 shadow "/>
        {formError && (
            <p className="mb-4 text-sm text-red-600 font-semibold text-center">
              {formError}
            </p>
          )}
        <form onSubmit={handleSubmit} className=" w-2/3 mx-auto ">
          <div className="grid grid-cols-2 gap-6">
            <input name="firstName" value={formData.firstName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl text-2xl"></input>
            <input name="lastName" value={formData.lastName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl text-2xl"></input>
          </div>

          <p className="text-gray-500 font-light my-3 leading-relaxed">Lorem ipsum dolor sit amet, consectetur adipiscing elit!</p>

          <hr className="my-6 w-2/3 mx-auto border-gray-300 h-0.5" />

          <div className="grid grid-cols-2 gap-8">
              <div className="flex flex-col gap-2">
                <h1 className="text-2xl">E-mail</h1>
                <input name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl"></input>
              </div>
              <div className="flex flex-col gap-2">
                <h1 className="text-2xl">Username</h1>
                <input name="username" value={formData.username} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl"></input>
              </div>
          </div>
          <hr className="my-6 w-2/3 mx-auto border-gray-300 h-0.5" />
          <div className="grid grid-cols-2 gap-8">
              <div className="flex flex-col gap-2">
                <h1 className="text-2xl">Phone number</h1>
                <input name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl"></input>
              </div>
              <div className="flex flex-col gap-2">
                <h1 className="text-2xl">Image</h1>
                <label className="cursor-pointer">
                  <span className="inline-block px-16 py-2 rounded-xl border text-center">Choose image</span>
                  <input type="file" className="hidden" />
                </label>
              </div>
          </div>
          <hr className="my-6 w-2/3 mx-auto border-gray-300 h-0.5" />
          <button type="submit" className="px-10 py-2 bg-gradient-to-r from-emerald-500 to-green-700 hover:bg-green-700 text-white rounded-xl">Save</button>
      </form>
      </div>   
    </div>
  );
}