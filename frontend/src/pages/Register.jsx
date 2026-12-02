import api from '../api/axiosClient.js';
import { Link } from "react-router-dom";
import { useState } from "react";
import { validateInput } from "../utils/validation.jsx";
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [formError, setFormError] = useState("");
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: ""
  });

  const navigate = useNavigate();

  // WALIDACJA
  const validationRules = {
    firstName: { min: 3, max: 30, required: true},
    lastName: { min: 3, max: 30, required: true},
    username : { min: 3, max: 50, required: true },
    email: { max: 100, email: true, required: true},
    phoneNumber: { min: 9, max:9, required: true},
    password: { min: 8, max: 72, strong:true, required: true},
    confirmPassword: { match: "password"}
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

    try {
      await api.post('/api/auth/register', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        username: formData.username,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        password: formData.password
      });
      navigate('/login');
    } catch(err) {
      setFormError(err.response?.data?.message ?? 'Registration failed.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value}));
  };

  return (
    <div className="min-h-screen r font-mono px-4 pt-24">
      <div className="w-full max-w-md bg-white shadow-2xl p-8 rounded mx-auto">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🐾</div>
          <h1 className="text-2xl font-bold text-gray-800">Get Started</h1>
          <p className="text-gray-500 text-sm">Register and add your dog!</p>
        </div>
          {formError && (
            <p className="mb-4 text-sm text-red-600 font-semibold text-center">
              {formError}
            </p>
          )}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Name</label>
            <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
            placeholder="Name"></input>
          </div>
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Surname</label>
            <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
            placeholder="Surname"></input>
          </div>
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Username</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
            placeholder="Username"></input>
          </div>
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
            placeholder="you@email.com"></input>
          </div>
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
            placeholder="123456789"></input>
          </div>
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
            placeholder="********"></input>
          </div>
          <div>
            <label className="flex text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" 
            placeholder="********"></input>
          </div>
          <button type="submit" className="px-10 py-2 bg-gradient-to-r from-emerald-500 to-green-700 hover:bg-green-700 text-white rounded-xl">Register</button>
        </form>
        <p className="font-semibold text-sm mt-6">Have an account?{" "}<Link to="/login" className="text-green-600 font-medium hover:underline">Login</Link></p>
        </div>
      </div>
  );
}