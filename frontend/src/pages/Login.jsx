import { Link } from "react-router-dom";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import useAuthStore from "../stores/authStore";

export default function Login() {
  
  const login = useAuthStore(s => s.login);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
  email: "",
  password: "",
  });
  const [formError, setFormError ] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    try {
       await login(formData.email, formData.password);
       navigate('/');
    } catch(error) {
      console.log(error);
      setFormError("Sorry, something went wrong.");
    }
  }

  return (
    <div className="min-h-screen font-mono px-4 pt-24">
      <div className="w-full max-w-md bg-white shadow-2xl p-8 rounded-xl mx-auto">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🐾</div>
          <h1 className="text-2xl font-bold text-gray-800">Welcome back</h1>
          <p className="text-gray-500 text-sm">Log in and add your dog!</p>
        </div>
        {formError && (
            <p className="mb-4 text-sm text-red-600 font-semibold text-center">
              {formError}
            </p>
          )}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full px-4 py-2 border rounded-xl" 
            placeholder="you@email.com"></input>
          </div>
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full px-4 py-2 border rounded-xl" 
            placeholder="********"></input>
          </div>
          <button type="submit" className="px-10 py-2 bg-gradient-to-r from-emerald-500 to-green-700 hover:bg-green-700 text-white rounded-xl">Login</button>
        </form>
        <p className="font-semibold text-sm mt-6">Don't have an account?{" "}<Link to="/register" className="text-green-600 font-medium hover:underline">Register</Link></p>
        </div>
      </div>


  );
}