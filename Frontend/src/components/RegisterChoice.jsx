import { useNavigate } from "react-router-dom"


export default function RegisterChoice()
{
     const navigate =  useNavigate()

     return (
             
           <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6">

    <h1 className="text-3xl font-bold text-gray-800">
        Choose Your Account Type
    </h1>

    <div className="flex items-center justify-center gap-6">

        <button
            onClick={() => navigate("/register/customer")}
            className="rounded-lg bg-blue-400 px-8 py-3 font-semibold text-white transition hover:bg-blue-500 cursor-pointer"
        >
            Customer
        </button>

        <button
            onClick={() => navigate("/register/seller")}
            className="rounded-lg bg-blue-400 px-8 py-3 font-semibold text-white transition hover:bg-blue-500 cursor-pointer"
        >
            Seller
        </button>

    </div>
</div>

     )
}

