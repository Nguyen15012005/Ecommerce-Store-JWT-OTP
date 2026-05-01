import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { authApi } from "../../api/authApi";
import { registerThunk } from "../../features/auth/authSlice";

const Register = ({ setUseRegister }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formValues, setFormValues] = useState({
    fullName: "",
    email: "",
    mobile: "",
    otp: "",
  });

  const [step, setStep] = useState(1); // 1: nhập info | 2: nhập OTP
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formValues.fullName.trim()) newErrors.fullName = "Họ tên là bắt buộc";
    if (!formValues.email) newErrors.email = "Email là bắt buộc";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email))
      newErrors.email = "Email không hợp lệ";
    if (!formValues.mobile) newErrors.mobile = "Số điện thoại là bắt buộc";
    else if (!/^[0-9]{10,11}$/.test(formValues.mobile))
      newErrors.mobile = "Số điện thoại không hợp lệ";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formValues.otp) newErrors.otp = "OTP là bắt buộc";
    else if (formValues.otp.length !== 6) newErrors.otp = "OTP phải có 6 chữ số";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (step === 1) {
      if (!validateStep1()) return;
      setIsLoading(true);
      try {
        await authApi.sendSignupOtp(formValues.email);
        setStep(2);
      } catch (err) {
        setApiError(err.response?.data?.message || "Không thể gửi OTP, vui lòng thử lại.");
      } finally {
        setIsLoading(false);
      }
    } else {
      if (!validateStep2()) return;
      setIsLoading(true);
      try {
        const result = await dispatch(
          registerThunk({
            fullName: formValues.fullName,
            email: formValues.email,
            mobile: formValues.mobile,
            otp: formValues.otp,
          })
        );
        if (registerThunk.fulfilled.match(result)) {
          setUseRegister(false);
          navigate("/login");
        } else {
          setApiError(result.payload || "Đăng ký thất bại");
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleResendOtp = async () => {
    setApiError("");
    try {
      await authApi.sendSignupOtp(formValues.email);
      alert("Đã gửi lại OTP!");
    } catch (err) {
      setApiError(err.response?.data?.message || "Không thể gửi lại OTP.");
    }
  };

  return (
    <div className="h-screen w-screen flex justify-center items-center bg-black/50 backdrop-blur-sm">
      <div className="w-[420px] bg-white rounded-lg p-6 shadow-xl">
        <h1 className="text-3xl font-bold text-center mb-4">
          {step === 1 ? "Đăng ký" : "Xác nhận OTP"}
        </h1>

        {apiError && (
          <p className="text-red-500 text-sm mb-3 text-center">{apiError}</p>
        )}

        <form onSubmit={handleSubmit}>
          {/* STEP 1: Info */}
          {step === 1 && (
            <>
              <div className="mb-3">
                <input
                  name="fullName"
                  placeholder="Họ và tên"
                  value={formValues.fullName}
                  onChange={handleInputChange}
                  className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {errors.fullName && (
                  <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
                )}
              </div>
              <div className="mb-3">
                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={formValues.email}
                  onChange={handleInputChange}
                  className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>
              <div className="mb-4">
                <input
                  name="mobile"
                  placeholder="Số điện thoại"
                  value={formValues.mobile}
                  onChange={handleInputChange}
                  className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {errors.mobile && (
                  <p className="text-red-500 text-sm mt-1">{errors.mobile}</p>
                )}
              </div>
            </>
          )}

          {/* STEP 2: OTP */}
          {step === 2 && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">
                Mã OTP đã được gửi đến <strong>{formValues.email}</strong>
              </p>
              <input
                type="text"
                name="otp"
                placeholder="Nhập 6 chữ số OTP"
                value={formValues.otp}
                onChange={handleInputChange}
                maxLength={6}
                className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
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
              ? "Gửi mã OTP"
              : "Hoàn tất đăng ký"}
          </button>
        </form>

        {step === 2 && (
          <button
            onClick={handleResendOtp}
            className="mt-3 text-blue-500 text-sm hover:underline"
          >
            Gửi lại OTP
          </button>
        )}

        {step === 2 && (
          <button
            onClick={() => setStep(1)}
            className="mt-2 text-gray-400 text-sm hover:underline block"
          >
            ← Chỉnh sửa thông tin
          </button>
        )}
      </div>
    </div>
  );
};

export default Register;
