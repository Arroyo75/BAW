import { useEffect } from "react";
import useUserStore from "../stores/userStore";
import ChangeRole from "../components/ChangeRole.jsx"
import useSearchStore from "../stores/searchStore";

export default function Admin() {

  const { users, fetchUsers, changeUserRole, isLoading, error } = useUserStore();
  const { query } = useSearchStore();

  useEffect(() => {
    fetchUsers(query);
  }, [fetchUsers, query]);

  const handleChangeRole = async (userId) => {
    const success = await changeUserRole(userId, "JUDGE");

    if (success) {
      alert("User promoted to judge");
    } else {
      alert("Failed to change role");
    }
  };

  if (isLoading) return <div className="p-24 text-center">Loading users...</div>;
  if (error) return <div className="p-24 text-center text-red-500">{error}</div>;

  return (
    <div className="min-h-screen p-24">
      <div className="bg-white shadow-lg rounded-2xl p-16 font-mono max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-10">Admin Dashboard</h1>

        <div className="flex flex-col gap-4">
          {users.map(user => (
            <ChangeRole key={user.id} user={user} onChangeRole={handleChangeRole} />
          ))}
        </div>
      </div>
    </div>


  );
}