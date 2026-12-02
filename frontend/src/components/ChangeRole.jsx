import userImg from "../assets/avatar.svg"

export default function ChangeRole( {user, onChangeRole}){
    const isJudge = user.roles?.includes("JUDGE");

    return (
        <div className="flex flex-wrap items-center justify-between transition rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-4">
                <img src={userImg} alt={user.name} className="w-12 h-12 rounded-full object-cover "/>
                <div className="flex flex-col">
                    <p className="font-semibold text-lg ">{user.name} {user.surname}</p>
                    <p className="text-gray-500 text-sm ">{user.email}</p>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${isJudge
                    ? "bg-green-100 text-green-700" : "bg-gray-200 text-grai-600"}`}>{user.roles?.join(", ")}</span>

                    <button onClick={() => onChangeRole(user.id)} disabled={isJudge} className={`px-4 py-2 rounded-lg text-white font-semibold transition
                    ${isJudge ? "bg-gray-300 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}
                    >{isJudge ? "Judge" : "Make Judge"}</button>
            </div>
            </div>
    );
}