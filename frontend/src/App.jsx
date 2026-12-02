import { useEffect } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Details from "./pages/Details";
import About from "./pages/About";
import Admin from "./pages/Admin"
import Profile from "./pages/Profile"
import Settings from "./pages/Settings"

import { Routes, Route, useNavigate } from "react-router-dom";
import { registerNavigate } from './api/axiosClient';
import useAuthStore from './stores/authStore';

function App() {

  const navigate = useNavigate();
  const hydrate = useAuthStore(s => s.hydrate)

  useEffect(() => {
        registerNavigate(navigate);
        hydrate();
  }, [navigate, hydrate]); //both stable, runs once on start

  return (
    <div className="min-h-screen bg-green-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/details/:id" element={<Details />} />
        <Route path="/about" element={<About />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </div>
  );
}

export default App
