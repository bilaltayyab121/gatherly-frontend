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
  UserGroupIcon,
  UserIcon as UserOutlineIcon,
  ShieldCheckIcon as ShieldCheckOutlineIcon,
} from "@heroicons/react/24/outline";
import { EnvelopeIcon, PhoneIcon } from "@heroicons/react/24/solid";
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
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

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

  // Helper to get role badge style
  const getRoleBadge = (role: string) => {
    if (role === "SUPER_ADMIN")
      return {
        label: "Super Admin",
        style: "bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs",
        icon: ShieldCheckOutlineIcon,
      };
    if (role === "ORGANIZER")
      return {
        label: "Organizer",
        style: "bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs",
        icon: UserGroupIcon,
      };
    return {
      label: "Participant",
      style: "bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs",
      icon: UserOutlineIcon,
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-600">Manage users and their roles</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-blue-50">
                <UserOutlineIcon className="w-8 h-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{totalUsers}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-green-50">
                <UserOutlineIcon className="w-8 h-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Participants
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalParticipants}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-purple-50">
                <ShieldCheckOutlineIcon className="w-8 h-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Organizers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalOrganizers}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Add User */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div className="w-full md:w-1/3">
            <SearchBar
              value={search}
              onChange={handleSearch}
              placeholder="Search users..."
            />
          </div>
          <div className="flex items-center space-x-3 w-full md:w-auto">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg ${
                  viewMode === "grid"
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                <div className="w-4 h-4 grid grid-cols-2 gap-1">
                  <div className="bg-current rounded-sm"></div>
                  <div className="bg-current rounded-sm"></div>
                  <div className="bg-current rounded-sm"></div>
                  <div className="bg-current rounded-sm"></div>
                </div>
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg ${
                  viewMode === "list"
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                <div className="w-4 h-4 flex flex-col justify-between">
                  <div className="bg-current h-0.5 rounded-full"></div>
                  <div className="bg-current h-0.5 rounded-full"></div>
                  <div className="bg-current h-0.5 rounded-full"></div>
                </div>
              </button>
            </div>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors w-full md:w-auto"
            >
              <PlusIcon className="h-5 w-5" />
              Add New User
            </button>
          </div>
        </div>

        {/* Users Grid/List View */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {users.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <UserOutlineIcon className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  No users found
                </h3>
                <p className="text-gray-500">
                  Try adjusting your search or add a new user
                </p>
              </div>
            ) : (
              users.map((u) => {
                const roleInfo = getRoleBadge(u.role);
                const RoleIcon = roleInfo.icon;

                return (
                  <div
                    key={u.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                  >
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12">
                            {u.avatarUrl ? (
                              <Image
                                className="rounded-full object-cover"
                                src={u.avatarUrl}
                                alt={u.fullName}
                                width={48}
                                height={48}
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center">
                                <UserOutlineIcon className="h-6 w-6 text-indigo-600" />
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {u.fullName}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center mt-1">
                              <EnvelopeIcon className="h-4 w-4 mr-1 text-gray-400" />
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </div>

                      {u.phone && (
                        <div className="text-sm text-gray-500 flex items-center mb-3">
                          <PhoneIcon className="h-4 w-4 mr-1 text-gray-400" />
                          {u.phone}
                        </div>
                      )}

                      <div className="flex justify-between items-center">
                        <span
                          className={`inline-flex items-center ${roleInfo.style}`}
                        >
                          <RoleIcon className="w-3 h-3 mr-1" />
                          {roleInfo.label}
                        </span>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openRoleModalFn(u)}
                            className="text-indigo-600 hover:text-indigo-900 p-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
                            title="Change role"
                          >
                            <Cog6ToothIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(u)}
                            className="text-red-600 hover:text-red-900 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete user"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          // List View
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    User
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Contact
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Role
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <UserOutlineIcon className="h-12 w-12 mb-2 opacity-50" />
                        <p className="text-lg">No users found</p>
                        <p className="text-sm mt-1">
                          Try adjusting your search or add a new user
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const roleInfo = getRoleBadge(u.role);
                    const RoleIcon = roleInfo.icon;

                    return (
                      <tr key={u.id} className="hover:bg-gray-50">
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
                                  <UserOutlineIcon className="h-6 w-6 text-indigo-600" />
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
                          {u.phone && (
                            <div className="text-sm text-gray-500 flex items-center mt-1">
                              <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                              {u.phone}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center ${roleInfo.style}`}
                          >
                            <RoleIcon className="w-3 h-3 mr-1" />
                            {roleInfo.label}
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
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {users.length > 0 && (
          <div className="flex justify-center">
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}

        {/* Modals */}
        {showRoleModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Change User Role
                </h3>
                <p className="text-gray-600 mt-1">
                  Update role for {selectedUser?.fullName}
                </p>
              </div>
              <div className="p-6">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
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

        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Delete User
                </h3>
                <p className="text-gray-600 mt-1">
                  Confirm deletion of {selectedUser?.fullName}
                </p>
              </div>
              <div className="p-6">
                <div className="mb-6">
                  <p className="text-gray-700">
                    Are you sure you want to delete this user? This action
                    cannot be undone.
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
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c极狐 3.042 1.135 5.824 3 7.938l3-2.647z"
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

        {showAddUserModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">
                  Add New User
                </h3>
                <button
                  onClick={() => setShowAddUserModal(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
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
                      console.error("Add user error:", error);
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
