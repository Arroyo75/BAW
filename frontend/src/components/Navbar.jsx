import { useState } from "react";
import { Link } from "react-router-dom";
import AccountMenu from "./AccountMenu";
import SearchBar from "./SearchBar";
import useAuthStore from "../stores/authStore";


export default function Navbar() {
  const [open, setOpen] = useState(false);

  const isLoggedIn = useAuthStore(s => s.isLoggedIn());

  
  return (
    <nav className="bg-gradient-to-r from-emerald-500 to-green-700 text-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16 items-center">
          <div className="text-3xl text-white font-bold px-4">DOG MODEL</div>
          <div className="hidden md:flex items-center gap-3">
            <Link to="/" className="hover:text-green-200 text-lg px-4">Home</Link>
            <Link to="/" className="hover:text-green-200 text-lg px-4">Dogs</Link>
            <Link to="/about" className="hover:text-green-200 text-lg px-4">About</Link>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <SearchBar/>
            {!isLoggedIn ?(
              <>
                <Link to="/login" className="px-4 py-2 rounded-lg border border-white/30 hover:bg-white/10 transition">Login</Link>
                <Link to="/register" className="px-4 py-2 rounded-lg bg-white text-green-700 font-semibold hover:bg-green-100 transition">Register</Link>
              </>
            ) :(
               <AccountMenu />
            )}
          </div>
          <button
              className="md:hidden flex flex-col gap-1"
              onClick={() => setOpen(!open)}
            >
              <span className="w-6 h-0.5 bg-white"></span>
              <span className="w-6 h-0.5 bg-white"></span>
              <span className="w-6 h-0.5 bg-white"></span>
            </button>
        </div>
        </div>
      {open && (
      <div className={'md:hidden bg-green-700 px-4 pb-3 space-y-2'}>
          <Link to="/" className="hover:text-green-200 text-lg block">Home</Link>
          <Link to="/" className="hover:text-green-200 text-lg block">Dogs</Link>
          <Link to="/about" className="hover:text-green-200 text-lg block">About</Link>
          <div className="pt-3 flex flex-col gap-2">
            <SearchBar/>
            {!isLoggedIn ?(
              <>
                <Link to="/login" className="w-full px-4 py-2 rounded-lg border border-white/30 text-center">Login</Link>
                <Link to="/register"className="w-full px-4 py-2 rounded-lg bg-white text-green-700 text-center font-semibold">Register</Link>
              </>
            ) : (
              <AccountMenu isMobile />
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
