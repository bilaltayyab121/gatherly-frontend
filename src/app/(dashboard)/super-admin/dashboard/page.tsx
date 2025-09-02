"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuthStore } from "@/store/auth/authStore";
import { useUserStore, User } from "@/store/user/userStore";
import SearchBar from "@/components/common/SearchBar";
import Pagination from "@/components/common/Pagination";
import {
  Cog6ToothIcon,
  TrashIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import {
  XMarkIcon,
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/solid";
import UserForm from "@/components/user/UserForm";
import Loader from "@/components/common/Loader";
import { toast } from "react-toastify";

export default function AdminDashboard() {
  const router = useRouter();
  const { user, fetchUser, addUser } = useAuthStore();
  const {
    users,
    totalUsers,
    totalParticipants,
    totalOrganizers,
    fetchUsers,
    pagination,
    updateUserRole,
    deleteUser,
  } = useUserStore();

  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newRole, setNewRole] = useState<
    "PARTICIPANT" | "ORGANIZER" | "SUPER_ADMIN"
  >("PARTICIPANT");
  const [submitting, setSubmitting] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (!user) {
        await fetchUser();
      }
      setInitialized(true);
    };
    init();
  }, [user, fetchUser]);

  useEffect(() => {
    if (!initialized) return;

    if (!user) {
      router.replace("/");
    } else if (user.role !== "SUPER_ADMIN") {
      router.replace("/");
    } else {
      setLoading(false);
      fetchUsers(page, search);
    }
  }, [user, initialized, page, search, router, fetchUsers]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    fetchUsers(1, value);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchUsers(newPage, search);
  };

  const openRoleModalFn = (user: User) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setShowRoleModal(true);
  };

  const confirmRoleChange = async () => {
    if (!selectedUser) return;
    try {
      setSubmitting(true);
      await updateUserRole(selectedUser.id, newRole);
      await fetchUsers(page, search);
      setShowRoleModal(false);
      toast.success("Role updated successfully");
    } catch (err) {
      console.error("Failed to change role", err);
      toast.error("Failed to update role. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteModal = (user: User) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedUser) return;
    try {
      setSubmitting(true);
      await deleteUser(selectedUser.id);
      await fetchUsers(page, search);
      setShowDeleteModal(false);
      toast.success("User deleted successfully");
    } catch (err) {
      console.error("Failed to delete user", err);
      toast.error("Failed to delete user. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!initialized || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage users and their roles</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Users</p>
              <p className="text-3xl font-bold mt-1">{totalUsers}</p>
            </div>
            <div className="bg-blue-400 p-3 rounded-full">
              <UserIcon className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Participants</p>
              <p className="text-3xl font-bold mt-1">{totalParticipants}</p>
            </div>
            <div className="bg-green-400 p-3 rounded-full">
              <UserIcon className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Organizers</p>
              <p className="text-3xl font-bold mt-1">{totalOrganizers}</p>
            </div>
            <div className="bg-purple-400 p-3 rounded-full">
              <ShieldCheckIcon className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Add User */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="w-full sm:w-1/3">
          <SearchBar
            value={search}
            onChange={handleSearch}
            placeholder="Search users..."
          />
        </div>
        <button
          onClick={() => setShowAddUserModal(true)}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-xl shadow-md hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 w-full sm:w-auto"
        >
          <PlusIcon className="h-5 w-5" />
          Add New User
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <UserIcon className="h-12 w-12 mb-2 opacity-50" />
                      <p className="text-lg">No users found</p>
                      <p className="text-sm mt-1">
                        Try adjusting your search or add a new user
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {u.avatarUrl ? (
                            <Image
                              className="rounded-full object-cover"
                              src={u.avatarUrl}
                              alt={u.fullName}
                              width={40}
                              height={40}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                              <UserIcon className="h-6 w-6 text-indigo-600" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {u.fullName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 flex items-center">
                        <EnvelopeIcon className="h-4 w-4 mr-2 text-gray-400" />
                        {u.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {u.phone && (
                        <div className="text-sm text-gray-500 flex items-center mt-1">
                          <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                          {u.phone}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          u.role === "SUPER_ADMIN"
                            ? "bg-purple-100 text-purple-800"
                            : u.role === "ORGANIZER"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openRoleModalFn(u)}
                          className="text-indigo-600 hover:text-indigo-900 p-2 rounded-lg hover:bg-indigo-50 transition-colors"
                          title="Change role"
                        >
                          <Cog6ToothIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(u)}
                          className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
                          title="Delete user"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {users.length > 0 && (
        <div className="mt-6">
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Change Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white">
              <h3 className="text-xl font-semibold">Change User Role</h3>
              <p className="text-indigo-100 mt-1">
                Update role for {selectedUser?.fullName}
              </p>
            </div>
            <div className="p-6">
              <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-2">
                  Select Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) =>
                    setNewRole(
                      e.target.value as
                        | "PARTICIPANT"
                        | "ORGANIZER"
                        | "SUPER_ADMIN"
                    )
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="PARTICIPANT">PARTICIPANT</option>
                  <option value="ORGANIZER">ORGANIZER</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  onClick={() => setShowRoleModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center"
                  onClick={confirmRoleChange}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                    "Update Role"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-white">
              <h3 className="text-xl font-semibold">Delete User</h3>
              <p className="text-red-100 mt-1">
                Confirm deletion of {selectedUser?.fullName}
              </p>
            </div>
            <div className="p-6">
              <div className="mb-6">
                <p className="text-gray-700">
                  Are you sure you want to delete this user? This action cannot
                  be undone.
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center"
                  onClick={confirmDelete}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                      Deleting...
                    </>
                  ) : (
                    "Delete User"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white flex justify-between items-center">
              <h3 className="text-xl font-semibold">Add New User</h3>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-indigo-100 hover:text-white transition-colors"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <UserForm
                onCancel={() => setShowAddUserModal(false)}
                onSubmit={async (data) => {
                  const validRoles = [
                    "PARTICIPANT",
                    "ORGANIZER",
                    "SUPER_ADMIN",
                  ] as const;
                  if (!validRoles.includes(data.role as any)) {
                    toast.error("Invalid role selected");
                    return;
                  }
                  const payload = {
                    ...data,
                    role: data.role as
                      | "PARTICIPANT"
                      | "ORGANIZER"
                      | "SUPER_ADMIN",
                  };
                  try {
                    await addUser(payload);
                    await fetchUsers(page, search);
                    setShowAddUserModal(false);
                    toast.success("User added successfully");
                  } catch (error) {
                    toast.error("Failed to add user");
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
