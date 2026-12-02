import { useState } from "react";
import useSearchStore from "../stores/searchStore";

export default function SearchBar() {
    const { setQuery } = useSearchStore();
    const [value, setValue] = useState("");

    const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      setQuery(value.trim());
    }
  };
    return (
        <input type="text" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={handleKeyDown} placeholder="Search..."
         className="px-3 py-2 rounded-lg text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-white"/>
    );
}