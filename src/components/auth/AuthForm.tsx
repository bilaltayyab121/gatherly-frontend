"use client";

import { FC, useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { API } from "@/lib/api";
import { AxiosError, AxiosResponse } from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import {
  signupValidation,
  signinValidation,
  resetValidation,
  otpValidation,
  forgotPasswordValidation,
} from "@/utils/validations";
import { SignupData, UserRole } from "@/utils/types";
import { useAuthStore } from "@/store/auth/authStore";
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Lock,
  ChevronDown,
  ArrowLeft,
  Key,
} from "lucide-react";

interface ApiError {
  error?: string;
  response?: {
    data?: {
      error?: string;
    };
  };
}

interface AuthFormProps {
  mode?: string;
  token?: string;
  onSuccess?: () => void;
}

const AuthForm: FC<AuthFormProps> = ({ mode = "login", token, onSuccess }) => {
  const router = useRouter();
  const { fetchUser, redirectByRole } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpEmail, setOtpEmail] = useState<string | null>(null);

  // Get email for OTP form
  useEffect(() => {
    if (mode === "otp") {
      const storedEmail = localStorage.getItem("otp_email");
      setOtpEmail(storedEmail);
    }
  }, [mode]);

  // Get initial values based on mode
  const getInitialValues = () => {
    switch (mode) {
      case "signup":
        return {
          fullName: "",
          email: "",
          phone: "",
          password: "",
          role: "PARTICIPANT" as UserRole,
        };
      case "login":
        return { email: "", password: "" };
      case "otp":
        return { otp: "" };
      case "forgot":
        return { email: "" };
      case "reset":
        return { newPassword: "", confirmPassword: "" };
      default:
        return { email: "", password: "" };
    }
  };

  // Get validation schema based on mode
  const getValidationSchema = () => {
    switch (mode) {
      case "signup":
        return signupValidation;
      case "login":
        return signinValidation;
      case "otp":
        return otpValidation;
      case "forgot":
        return forgotPasswordValidation;
      case "reset":
        return resetValidation;
      default:
        return signinValidation;
    }
  };

  // Signup mutation
  const signupMutation = useMutation<
    AxiosResponse,
    AxiosError<ApiError>,
    SignupData
  >({
    mutationFn: (values) => API.post("/api/v1/auth/register", values),
    onError: (error) => {
      const message =
        error.response?.data?.error ||
        "Something went wrong. Please try again.";
      toast.error(message);
    },
  });

  // Login mutation
  const loginMutation = useMutation<AxiosResponse, ApiError, any>({
    mutationFn: (values) => API.post("/api/v1/auth/login", values),
    onSuccess: (_, variables) => {
      localStorage.setItem("otp_email", variables.email);
      toast.success("OTP sent to your email. Please verify to complete login.");
      if (onSuccess) onSuccess();
      router.push("/auth?mode=otp");
    },
    onError: (error) => {
      const message = error.response?.data?.error || "Something Went Wrong";
      toast.error(message);
    },
  });

  // OTP mutation
  const otpMutation = useMutation<AxiosResponse, ApiError, any>({
    mutationFn: (values) =>
      API.post("/api/v1/auth/login/otp", {
        email: otpEmail,
        otp: values.otp,
      }),
    onSuccess: async () => {
      await fetchUser();
      localStorage.removeItem("otp_email");
      toast.success("OTP verified successfully!");
      redirectByRole();
    },
    onError: (error) => {
      const message = error.response?.data?.error || "Invalid or expired OTP";
      toast.error(message);
    },
  });

  // Forgot password mutation
  const forgotMutation = useMutation<AxiosResponse, ApiError, any>({
    mutationFn: (values) => API.post("/api/v1/auth/password-reset", values),
    onSuccess: (_, variables) => {
      toast.success("Password reset instructions sent to your email.");
      localStorage.setItem("reset_email", variables.email);
      if (onSuccess) onSuccess();
      router.push("/auth?mode=login");
    },
    onError: (error) => {
      const message = error.response?.data?.error || "Something went wrong";
      toast.error(message);
    },
  });

  // Reset password mutation
  const resetMutation = useMutation<AxiosResponse, ApiError, any>({
    mutationFn: (values) =>
      API.post("/api/v1/auth/password/verify?token=" + token, {
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      }),
    onSuccess: () => {
      toast.success("Password reset successful. Please login.");
      router.push("/auth?mode=login");
    },
    onError: () => {
      toast.error("Failed to reset password. Try again.");
    },
  });

  // Get current mutation based on mode
  const getCurrentMutation = () => {
    switch (mode) {
      case "signup":
        return signupMutation;
      case "login":
        return loginMutation;
      case "otp":
        return otpMutation;
      case "forgot":
        return forgotMutation;
      case "reset":
        return resetMutation;
      default:
        return loginMutation;
    }
  };

  const mutation = getCurrentMutation();

  // Handle form submission based on mode
  const handleSubmit = (values: any, { resetForm }: any) => {
    switch (mode) {
      case "signup":
        signupMutation.mutate(values, {
          onSuccess: () => {
            toast.success("Signed up successfully!");
            resetForm();
            if (onSuccess) onSuccess();
            setTimeout(() => {
              router.push("/auth?mode=login");
            }, 1200);
          },
        });
        break;
      case "login":
        loginMutation.mutate(values);
        break;
      case "otp":
        otpMutation.mutate(values);
        break;
      case "forgot":
        forgotMutation.mutate(values);
        break;
      case "reset":
        resetMutation.mutate(values);
        break;
    }
  };

  // Get form header based on mode
  const getFormHeader = () => {
    switch (mode) {
      case "signup":
        return {
          title: "Create Account",
          subtitle: "Join us to start creating amazing events",
        };
      case "login":
        return {
          title: "Welcome Back",
          subtitle: "Sign in to access your account and events",
        };
      case "otp":
        return {
          title: "OTP Verification",
          subtitle: "Enter the verification code sent to your email",
        };
      case "forgot":
        return {
          title: "Reset Password",
          subtitle: "Enter your email to receive reset instructions",
        };
      case "reset":
        return {
          title: "Reset Password",
          subtitle: "Create a new password for your account",
        };
      default:
        return {
          title: "Welcome Back",
          subtitle: "Sign in to access your account and events",
        };
    }
  };

  // Handle OTP email not found case
  if (mode === "otp" && !otpEmail) {
    return (
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-[#3b82f6] to-[#2563eb] p-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-2">
            Verification Error
          </h2>
        </div>
        <div className="p-8 text-center space-y-6">
          <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
            <p className="font-medium">No email found. Please sign in again.</p>
          </div>
          <button
            onClick={() => router.push("/auth?mode=login")}
            className="w-full py-3 bg-gradient-to-r from-[#3b82f6] to-[#2563eb] text-white font-semibold rounded-lg shadow-md hover:from-[#2563eb] hover:to-[#3b82f6] transition-all duration-300 flex items-center justify-center"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Go back to Login
          </button>
        </div>
      </div>
    );
  }

  const { title, subtitle } = getFormHeader();

  return (
    <div className="max-w-md w-full bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Form Header */}
      <div className="bg-gradient-to-r from-[#3b82f6] to-[#2563eb] p-6 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">{title}</h2>
        <p className="text-indigo-100">{subtitle}</p>
      </div>

      <div className="p-8">
        {/* Email display for OTP form */}
        {mode === "otp" && otpEmail && (
          <div className="flex items-center justify-center bg-gray-50 p-3 rounded-lg mb-6">
            <Mail className="text-gray-500 h-5 w-5 mr-2" />
            <span className="text-gray-700 font-medium">{otpEmail}</span>
          </div>
        )}

        <Formik
          initialValues={getInitialValues()}
          validationSchema={getValidationSchema()}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ errors, touched }) => (
            <Form className="space-y-5">
              {/* Full Name Field (Signup only) */}
              {mode === "signup" && (
                <div className="relative">
                  <label className="block text-gray-700 font-medium mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Field
                      name="fullName"
                      placeholder="Your Name"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                        errors.fullName && touched.fullName
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    />
                  </div>
                  <ErrorMessage
                    name="fullName"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              )}

              {/* Email Field (All modes except reset) */}
              {(mode === "signup" || mode === "login" || mode === "forgot") && (
                <div className="relative">
                  <label className="block text-gray-700 font-medium mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Field
                      name="email"
                      type="email"
                      placeholder="username@gmail.com"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                        errors.email && touched.email
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    />
                  </div>
                  <ErrorMessage
                    name="email"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              )}

              {/* Phone Field (Signup only) */}
              {mode === "signup" && (
                <div className="relative">
                  <label className="block text-gray-700 font-medium mb-2">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Field
                      name="phone"
                      placeholder="+92 300 0000000"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                        errors.phone && touched.phone
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    />
                  </div>
                  <ErrorMessage
                    name="phone"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              )}

              {/* Password Field (Signup and Login) */}
              {(mode === "signup" || mode === "login") && (
                <div className="relative">
                  <label className="block text-gray-700 font-medium mb-2">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Field
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="********"
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                        errors.password && touched.password
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  <ErrorMessage
                    name="password"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              )}

              {/* New Password Field (Reset only) */}
              {mode === "reset" && (
                <div className="relative">
                  <label className="block text-gray-700 font-medium mb-2">
                    New Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Field
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                        errors.newPassword && touched.newPassword
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  <ErrorMessage
                    name="newPassword"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              )}

              {/* Confirm Password Field (Reset only) */}
              {mode === "reset" && (
                <div className="relative">
                  <label className="block text-gray-700 font-medium mb-2">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Field
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                        errors.confirmPassword && touched.confirmPassword
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  <ErrorMessage
                    name="confirmPassword"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              )}

              {/* Role Field (Signup only) */}
              {mode === "signup" && (
                <div className="relative">
                  <label className="block text-gray-700 font-medium mb-2">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 pointer-events-none" />
                    <Field
                      as="select"
                      name="role"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition appearance-none ${
                        errors.role && touched.role
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    >
                      <option value="PARTICIPANT">Participant</option>
                      <option value="ORGANIZER">Organizer</option>
                    </Field>
                  </div>
                </div>
              )}

              {/* OTP Field (OTP only) */}
              {mode === "otp" && (
                <div className="relative">
                  <label className="block text-gray-700 font-medium mb-2">
                    Verification Code <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Field
                      name="otp"
                      type="text"
                      placeholder="Enter 6-digit code"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                        errors.otp && touched.otp
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    />
                  </div>
                  <ErrorMessage
                    name="otp"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              )}

              {/* Forgot Password Link (Login only) */}
              {mode === "login" && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => router.push("/auth?mode=forgot")}
                    className="text-[#3b82f6] hover:underline cursor-pointer text-sm font-medium"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full py-3 bg-gradient-to-r from-[#3b82f6] to-[#2563eb] text-white font-semibold rounded-lg shadow-md hover:from-[#2563eb] hover:to-[#3b82f6] transition-all duration-300 disabled:opacity-50 flex items-center justify-center"
                >
                  {mutation.isPending ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      {mode === "signup" && "Signing Up..."}
                      {mode === "login" && "Signing In..."}
                      {mode === "otp" && "Verifying..."}
                      {mode === "forgot" && "Sending..."}
                      {mode === "reset" && "Resetting..."}
                    </>
                  ) : (
                    <>
                      {mode === "signup" && "Create Account"}
                      {mode === "login" && "Sign In"}
                      {mode === "otp" && "Submit"}
                      {mode === "forgot" && "Send Reset Link"}
                      {mode === "reset" && "Reset Password"}
                    </>
                  )}
                </button>
              </div>

              {/* Footer Links */}
              <div className="text-center mt-6 pt-4 border-t border-gray-200">
                <p className="text-gray-600">
                  {/* Signup/Login toggle */}
                  {(mode === "signup" || mode === "login") && (
                    <>
                      {mode === "signup"
                        ? "Already have an account? "
                        : "Don't have an account? "}
                      <button
                        type="button"
                        className="text-[#3b82f6] font-semibold cursor-pointer hover:underline"
                        onClick={() =>
                          router.push(
                            `/auth?mode=${
                              mode === "signup" ? "login" : "signup"
                            }`
                          )
                        }
                      >
                        {mode === "signup" ? "Sign In" : "Sign Up"}
                      </button>
                    </>
                  )}

                  {/* Back to login for other modes */}
                  {(mode === "otp" ||
                    mode === "forgot" ||
                    mode === "reset") && (
                    <button
                      type="button"
                      onClick={() => router.push("/auth?mode=login")}
                      className="text-[#3b82f6] font-semibold cursor-pointer hover:underline flex items-center justify-center w-full"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Login
                    </button>
                  )}
                </p>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default AuthForm;
