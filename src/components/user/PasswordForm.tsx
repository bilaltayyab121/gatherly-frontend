"use client";

import { FC, useState } from "react";
import { AxiosError } from "axios";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from "react-toastify";
import { useUserStore } from "@/store/user/userStore";
import Loader from "../common/Loader";
import { updatePasswordValidation } from "@/utils/validations";
import { Eye, EyeOff, Lock, Shield } from "lucide-react";

const PasswordForm: FC = () => {
  const { user, updatePassword } = useUserStore();
  const [isSaving, setIsSaving] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-[200px]">
        <div className="text-gray-600">
          <Loader />
        </div>
      </div>
    );
  }

  const handleSubmit = async (
    values: { oldPassword: string; newPassword: string },
    { resetForm }: { resetForm: () => void }
  ) => {
    setIsSaving(true);
    try {
      await updatePassword(user.id, {
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password updated successfully!");
      resetForm();
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        toast.error(
          (error.response?.data as { error?: string })?.error ||
            "Failed to update password"
        );
      } else if (error instanceof Error) {
        toast.error(error.message || "Failed to update password");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Form Header - Matching auth forms */}
      <div className="bg-gradient-to-r from-[#3b82f6] to-[#2563eb] p-6 text-center">
        <div className="flex items-center justify-center mb-3">
          <Shield className="h-8 w-8 text-white mr-2" />
          <h2 className="text-3xl font-bold text-white">Update Password</h2>
        </div>
        <p className="text-indigo-100">
          Secure your account with a new password
        </p>
      </div>

      <div className="p-8">
        <Formik
          initialValues={{ oldPassword: "", newPassword: "" }}
          validationSchema={updatePasswordValidation}
          onSubmit={handleSubmit}
        >
          {({ errors, touched }) => (
            <Form className="space-y-5">
              {/* Current Password Field */}
              <div className="relative">
                <label className="block text-gray-700 font-medium mb-2">
                  Current Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Field
                    type={showOldPassword ? "text" : "password"}
                    name="oldPassword"
                    placeholder="Enter current password"
                    className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                      errors.oldPassword && touched.oldPassword
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                  >
                    {showOldPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                <ErrorMessage
                  name="oldPassword"
                  component="p"
                  className="text-red-500 text-sm mt-1"
                />
              </div>

              {/* New Password Field */}
              <div className="relative">
                <label className="block text-gray-700 font-medium mb-2">
                  New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Field
                    type={showNewPassword ? "text" : "password"}
                    name="newPassword"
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

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-3 bg-gradient-to-r from-[#3b82f6] to-[#2563eb] text-white font-semibold rounded-lg shadow-md hover:from-[#2563eb] hover:to-[#3b82f6] transition-all duration-300 disabled:opacity-50 flex items-center justify-center"
                >
                  {isSaving ? (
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
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default PasswordForm;
