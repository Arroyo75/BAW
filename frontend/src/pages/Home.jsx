import { useEffect } from "react";
import Tile from "../components/Tile";
import useDogStore from "../stores/dogStore";
import useSearchStore from "../stores/searchStore";

export default function Home() {

  const {dogs, fetchDogs, isLoading, error, page, totalPages} = useDogStore();
  const { query } = useSearchStore();

  useEffect(() => {
    fetchDogs({ page: 0, size: 12, search: query });
  }, [query, fetchDogs]);

  const handlePrev = () => {
    if (page > 0) {
      fetchDogs({ page: page - 1, size: 12, search: query });
    }
  };

  const handleNext = () => {
    if (page + 1 < totalPages) {
      fetchDogs({ page: page + 1, size: 12, search: query });
    }
  };

  if (isLoading) return <div className="p-24 text-center">Loading dogs...</div>;
  if (error) return <div className="p-24 text-center text-red-500">{error}</div>;

  return (
    <div className="p-8">


      <div className="px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {dogs.map((dog) => (
          <Tile key={dog.id} {...dog} />
        ))}
      </div>

        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={handlePrev} disabled={page === 0 || isLoading} className="w-24 text-white px-4 py-2 bg-green-600 hover:bg-green-700 rounded disabled:opacity-50">Previous</button>
          <span className="px-4 py-2 text-gray-700">Page {page + 1} of {totalPages}</span>
          <button onClick={handleNext} disabled={page + 1 >= totalPages || isLoading} className="w-24 text-white px-4 py-2 bg-green-600 hover:bg-green-700 rounded disabled:opacity-50">Next</button>
      </div>

    </div>
  );
}
