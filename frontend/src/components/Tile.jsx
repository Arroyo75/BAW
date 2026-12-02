import { Link } from "react-router-dom";

export default function Tile({ id, nickname, breed, description, image, avgRating, ratingCount, showActions = false, onEdit, onDelete}) {
  return (
    
      <div className="relative bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden font-mono">
        <Link to={`/details/${id}`}>
          <div className="relative w-full h-48 bg-gray-100 ">
            <img src={image} alt={nickname} className="w-full h-full object-cover"/>
          </div>
          <div className="p-4 flex flex-col gap-2">
            <h2 className="font-bold text-lg text-gray-800 w-fit">{nickname}</h2>
            <div className="flex items-center justify-between">
              <div className="text-yellow-500 font-semibold text-lg">
                ⭐ {(avgRating ?? 0).toFixed(1)} / 5 ({ratingCount ?? 0})
              </div>
            <span className="w-fit bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-semibold">{breed}</span> 
            </div>
            <p className="text-sm text-gray-600 line-clamp-3">{description}</p>
          </div>
        </Link>
        {showActions && (
        <div className="absolute top-3 right-3 flex gap-2">
          <button onClick={() => onEdit(id)} className="px-3 py-1 text-xs bg-green-500 hover:bg-green-600 text-white rounded">Edit</button>
          <button onClick={() => onDelete(id)} className="px-3 py-1 text-xs bg-red-500 hover:bg-red-600 text-white rounded">Delete</button>
        </div>
      )}
      </div>
    
    
  );
}
