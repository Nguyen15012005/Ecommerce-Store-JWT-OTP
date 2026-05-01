import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { authApi } from "../../api/authApi";
import { loginThunk } from "../../features/auth/authSlice";

const Login = ({ setUseLogin }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formValues, setFormValues] = useState({ email: "", otp: "" });
  const [step, setStep] = useState(1); // 1: nhập email | 2: nhập OTP
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validateEmail = (email) => {
    if (!email) return "Email là bắt buộc";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Email không hợp lệ";
    return undefined;
  };

  const validateOtp = (otp) => {
    if (!otp) return "OTP là bắt buộc";
    if (otp.length !== 6) return "OTP phải có 6 chữ số";
    return undefined;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (step === 1) {
      const emailErr = validateEmail(formValues.email);
      if (emailErr) { setErrors({ email: emailErr }); return; }

      setIsLoading(true);
      try {
        await authApi.sendLoginOtp(formValues.email);
        setStep(2);
      } catch (err) {
        setApiError(err.response?.data?.message || "Không thể gửi OTP, vui lòng thử lại.");
      } finally {
        setIsLoading(false);
      }
    } else {
      const otpErr = validateOtp(formValues.otp);
      if (otpErr) { setErrors({ otp: otpErr }); return; }

      setIsLoading(true);
      try {
        // ✅ Dispatch to Redux — sets isAuthenticated, token, user in store
        const result = await dispatch(
          loginThunk({ email: formValues.email, otp: formValues.otp })
        );
        if (loginThunk.fulfilled.match(result)) {
          setUseLogin(false);
          const role = result.payload?.role;
          if (role === "ADMIN" || role === "ROLE_ADMIN") navigate("/admin/dashboard");
          else if (role === "SELLER" || role === "ROLE_SELLER") navigate("/seller/dashboard");
          else navigate("/");
        } else {
          setApiError(result.payload || "Đăng nhập thất bại");
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleResendOtp = async () => {
    setApiError("");
    try {
      await authApi.sendLoginOtp(formValues.email);
      alert("Đã gửi lại OTP!");
    } catch (err) {
      setApiError(err.response?.data?.message || "Không thể gửi lại OTP.");
    }
  };

  return (
    <div className="h-screen w-screen flex justify-center items-center bg-black/50 backdrop-blur-sm">
      <div className="w-[400px] bg-white rounded-lg p-6 shadow-xl">
        <h1 className="text-3xl font-bold mb-4 text-center">
          {step === 1 ? "Đăng nhập" : "Nhập mã OTP"}
        </h1>

        {apiError && (
          <p className="text-red-500 text-sm mb-3 text-center">{apiError}</p>
        )}

        <form onSubmit={handleSubmit}>
          {/* EMAIL */}
          <div className="mb-4">
            <label className="text-sm text-gray-600">Email</label>
            <input
              type="email"
              name="email"
              value={formValues.email}
              onChange={handleChange}
              disabled={step === 2}
              className="w-full border rounded px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          {/* OTP */}
          {step === 2 && (
            <div className="mb-4">
              <label className="text-sm text-gray-600">Mã OTP</label>
              <input
                type="text"
                name="otp"
                value={formValues.otp}
                onChange={handleChange}
                placeholder="Nhập 6 chữ số OTP"
                maxLength={6}
                className="w-full border rounded px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              {errors.otp && (
                <p className="text-red-500 text-sm mt-1">{errors.otp}</p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:opacity-60 transition"
          >
            {isLoading
              ? "Đang xử lý..."
              : step === 1
              ? "Gửi OTP"
              : "Xác nhận & Đăng nhập"}
          </button>
        </form>

        {step === 2 && (
          <div className="mt-3 flex items-center gap-4">
            <button
              onClick={handleResendOtp}
              className="text-blue-500 text-sm hover:underline"
            >
              Gửi lại OTP
            </button>
            <button
              onClick={() => setStep(1)}
              className="text-gray-400 text-sm hover:underline"
            >
              ← Đổi email
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;