import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

export default function VerifyEmail() {
  const [otp, setOtp] = useState("");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const location = useLocation();

const [verifyLoading, setVerifyLoading] = useState(false);

const [resendLoading, setResendLoading] = useState(false);

  const [resendSuccess , setResendSuccess] = useState("")



  const navigate = useNavigate();

  function onChangeHandler(e) {
    const isDigitsOnly = (str) => /^\d*$/.test(str);

    if (isDigitsOnly(e.target.value)) {
      setOtp(e.target.value);
    }

    setError("");
    setSuccess("");
    setResendSuccess("")
  }

  async function handleSubmit(e) {

    setError("");
    setResendSuccess("");
    e.preventDefault();

    if (otp.length !== 6) {
      setError("OTP must be of 6 length");
      return;
    }

    setVerifyLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:8000/api/auth/verify-email",
        {
          email: location.state.email,
          otp: otp,
        },
      );

      setSuccess(response.data.message);

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      if (err.response) {
        setError(err.response.data.message || "Error");
      } else {
        setError("Network error. Please try again.");
      }
    } finally {
      setVerifyLoading(false);
    }
  }

  async function handleResendOTP() {
      
      setError("")
      setResendSuccess("")
      setResendLoading(true);

        try{
                 const response = await axios.post("http://localhost:8000/api/auth/resend-otp",{
                   email : location.state.email
                 })

                 setResendSuccess(response.data.message)
                 setOtp("")
        }
        catch(err)
        {
             if (err.response) 
              {
                  setError(err.response.data.message || "Error");
              } else {
              setError("Network error. Please try again.");
             }
        }
        finally
        {
                 
           setResendLoading(false);
        }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex min-h-[80vh] items-center justify-center px-4">
        <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-lg bg-white p-6 shadow-md">
          <h1 className="text-2xl font-bold text-gray-800">
            Verify Your Email
          </h1>

          <p className="text-center text-sm text-gray-500">
            Enter the 6-digit OTP sent to your email.
          </p>

          <p className="text-center text-sm text-gray-500">
            {location.state.email}
          </p>

          <input
            value={otp}
            onChange={onChangeHandler}
            disabled={verifyLoading || resendLoading}
            type="text"
            maxLength={6}
            placeholder="Enter OTP"
            className="w-full rounded-md border border-gray-300 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />

          {error && <p className="text-red-500">{error}</p>}

          {success && <p className="text-blue-500">{success}</p>}

          {resendSuccess && <p className="text-blue-500">{resendSuccess}</p>}

          <div className="flex w-full gap-3">
            <button
              disabled={verifyLoading || Boolean(success)}
              type="submit"
              className="w-full rounded-md bg-blue-400 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 cursor-pointer"
            >
              {verifyLoading ? "Verifying..." : "Verify OTP"}
            </button>

            <button   disabled={resendLoading}
              type="button" onClick={handleResendOTP}
              className="w-full rounded-md bg-gray-500 px-4 py-3 font-semibold text-white transition hover:bg-gray-600 cursor-pointer"
            >
             {resendLoading ? "Sending OTP..." : "Resend OTP"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
