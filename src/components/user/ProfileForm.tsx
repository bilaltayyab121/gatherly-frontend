"use client";

import { FC, useState, ChangeEvent } from "react";
import Image from "next/image";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { Pencil, User, Mail, Phone, Shield } from "lucide-react";
import { toast } from "react-toastify";
import { useAuthStore } from "@/store/auth/authStore";
import { profileValidation } from "@/utils/validations";
import Loader from "../common/Loader";
import { User as UserType, useUserStore } from "@/store/user/userStore";

interface ProfileValues {
  fullName: string;
  email: string;
  phone: string;
  role: UserType["role"];
}
const allowedImageTypes = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

const ProfileForm: FC = () => {
  const { user, updateUser, fetchUser } = useUserStore();
  const authStore = useAuthStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-[200px]">
        <div className="text-gray-600">
          <Loader />
        </div>
      </div>
    );
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!allowedImageTypes.includes(file.type)) {
        setFileError(
          "Unsupported file format. Only PNG, JPG, JPEG, WEBP allowed."
        );
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (values: ProfileValues) => {
    if (fileError) {
      toast.error(fileError);
      return;
    }

    setIsSaving(true);
    try {
      // 1️⃣ Update backend via userStore
      await updateUser(user.id, {
        fullName: values.fullName,
        phone: values.phone,
        avatarFile: selectedFile,
      });

      // 2️⃣ Fetch latest user data from backend
      await fetchUser(user.id);

      // 3️⃣ Update authStore so Navbar reflects change immediately
      authStore.setUser({
        ...user,
        fullName: values.fullName,
        phone: values.phone,
        avatarUrl: selectedFile
          ? URL.createObjectURL(selectedFile)
          : user.avatarUrl,
      });

      toast.success("Profile updated successfully!");
      setSelectedFile(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Form Header - Matching auth forms */}
      <div className="bg-gradient-to-r from-[#3b82f6] to-[#2563eb] p-6 text-center">
        <div className="flex items-center justify-center mb-3">
          <User className="h-8 w-8 text-white mr-2" />
          <h2 className="text-3xl font-bold text-white">Profile Settings</h2>
        </div>
        <p className="text-indigo-100">
          Manage your account information and preferences
        </p>
      </div>

      <div className="p-8">
        {/* Profile Image Section */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative w-28 h-28 mb-4">
            {selectedFile ? (
              <Image
                src={URL.createObjectURL(selectedFile)}
                alt="Profile"
                fill
                className="rounded-full border-4 border-indigo-600 shadow-md object-cover"
              />
            ) : user.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt="Profile"
                fill
                className="rounded-full border-4 border-indigo-600 shadow-md object-cover"
              />
            ) : (
              <div className="w-28 h-28 flex items-center justify-center rounded-full border-4 border-indigo-600 shadow-md bg-gray-200 text-gray-800 text-3xl font-bold">
                {user.fullName?.charAt(0).toUpperCase() || "U"}
              </div>
            )}

            <input
              onChange={handleFileChange}
              accept="image/*"
              type="file"
              id="profilePicInput"
              className="hidden"
            />

            <label
              htmlFor="profilePicInput"
              className="absolute bottom-2 right-2 bg-indigo-600 text-white p-2 rounded-full shadow hover:bg-indigo-700 cursor-pointer transition-colors"
            >
              <Pencil size={16} />
            </label>
          </div>

          <div className="text-center mb-2">
            <h2 className="text-xl font-semibold text-gray-800">
              {user.fullName}
            </h2>
            <p className="text-sm text-gray-600">{user.email}</p>
          </div>

          <span className="px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800 font-medium">
            {user.role}
          </span>

          <p className="text-xs text-gray-500 mt-3 text-center">
            Only PNG, JPG, JPEG, WEBP files allowed
          </p>
          {fileError && (
            <p className="text-xs text-red-500 mt-1">{fileError}</p>
          )}
        </div>

        <Formik
          initialValues={{
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            role: user.role,
          }}
          validationSchema={profileValidation}
          enableReinitialize
          onSubmit={handleSubmit}
        >
          {({ errors, touched }) => (
            <Form className="space-y-5">
              {/* Full Name Field */}
              <div className="relative">
                <label className="block text-gray-700 font-medium mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Field
                    name="fullName"
                    type="text"
                    placeholder="Your full name"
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

              {/* Phone Field */}
              <div className="relative">
                <label className="block text-gray-700 font-medium mb-2">
                  Phone <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Field
                    name="phone"
                    type="text"
                    placeholder="Your phone number"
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

              {/* Email Field (Disabled) */}
              <div className="relative">
                <label className="block text-gray-700 font-medium mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Field
                    name="email"
                    type="email"
                    disabled
                    className="w-full pl-10 pr-4 py-3 border rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Role Field (Disabled) */}
              <div className="relative">
                <label className="block text-gray-700 font-medium mb-2">
                  Role
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Field
                    name="role"
                    type="text"
                    disabled
                    className="w-full pl-10 pr-4 py-3 border rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                  />
                </div>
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
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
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

export default ProfileForm;
