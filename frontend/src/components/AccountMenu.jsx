import { useState } from "react";
import { Link } from "react-router-dom";
import useAuthStore from "../stores/authStore";
import { useNavigate } from "react-router-dom";

export default function AccountMenu({ isMobile = false }) {
  const [open, setOpen] = useState(false);
  const logout = useAuthStore(s => s.logout);
  const navigate = useNavigate();
  const { hasRole } = useAuthStore();

  return (
    <div className="relative">
        <button onClick={() => setOpen(!open)} className="text-lg font-bold flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white/10">Account
            <span className="text-xs">▼</span>
        </button>

        {open && (
        <div
            className={`absolute right-0 mt-2 w-40 rounded-lg bg-white text-black shadow-lg z-50 overflow-hidden
            ${isMobile ? "static mt-2" : ""}`}>
            <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100">Profile</Link>
            <Link to="/settings" className="block px-4 py-2 hover:bg-gray-100">Settings</Link>
            {hasRole("ADMIN") && (
              <Link to="/admin" className="block px-4 py-2 hover:bg-gray-100">Admin</Link>
            )}
            <button onClick={() => logout(navigate)} className="w-full text-left px-4 py-2 hover:bg-gray-100">Logout</button>
        </div>
      )}
    </div>
  );
}
