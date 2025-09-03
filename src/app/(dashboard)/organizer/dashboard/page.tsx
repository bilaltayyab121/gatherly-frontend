"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth/authStore";
import { useUserStore } from "@/store/user/userStore";
import SearchBar from "@/components/common/SearchBar";
import Pagination from "@/components/common/Pagination";
import Loader from "@/components/common/Loader";
import {
  PencilIcon,
  TrashIcon,
  Cog6ToothIcon,
  PlusCircleIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  VideoCameraIcon,
  ArrowTopRightOnSquareIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";
import {
  CheckBadgeIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";
import CreateEventForm from "@/components/event/CreateEventForm";
import UpdateEventForm from "@/components/event/UpdateEventForm";

export default function OrganizerDashboard() {
  const router = useRouter();
  const { user, fetchUser } = useAuthStore();
  const {
    organizerEvents,
    organizerPagination,
    fetchOrganizerEvents,
    deleteEvent,
    updateEventStatus,
    createEvent,
    updateEvent,
  } = useUserStore();

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // modal states
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isStatusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Fetch user on mount
  useEffect(() => {
    const init = async () => {
      if (!user) {
        await fetchUser();
      }
      setInitialized(true);
    };
    init();
  }, [user, fetchUser]);

  // Redirect + fetch events
  useEffect(() => {
    if (!initialized) return;

    if (!user) {
      router.replace("/");
    } else if (user.role !== "ORGANIZER") {
      router.replace("/");
    } else {
      setLoading(false);
      fetchOrganizerEvents(page, search);
    }
  }, [user, initialized, page, search, router, fetchOrganizerEvents]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    fetchOrganizerEvents(1, value);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchOrganizerEvents(newPage, search);
  };

  // ✅ Updated: Runtime status also respects event.status
  const getEventRuntimeStatus = (event: any) => {
    if (event.status === "CANCELLED")
      return {
        label: "CANCELLED",
        style: "bg-red-100 text-red-700",
        icon: XCircleIcon,
      };
    if (event.status === "ENDED")
      return {
        label: "ENDED",
        style: "bg-gray-100 text-gray-700",
        icon: ClockIcon,
      };

    const now = new Date();
    const start = new Date(event.startTime);
    const end = new Date(event.endTime);

    if (now < start)
      return {
        label: "UPCOMING",
        style: "bg-blue-100 text-blue-700",
        icon: ClockIcon,
      };
    if (now >= start && now <= end)
      return {
        label: "LIVE NOW",
        style: "bg-green-100 text-green-700",
        icon: VideoCameraIcon,
      };
    if (now > end)
      return {
        label: "ENDED",
        style: "bg-gray-100 text-gray-700",
        icon: ClockIcon,
      };

    return {
      label: "Unknown",
      style: "bg-gray-100 text-gray-500",
      icon: ExclamationTriangleIcon,
    };
  };

  // ✅ Utility to format date and time properly -> DD/MM/YYYY, hh:mm am/pm
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "pm" : "am";

    hours = hours % 12 || 12; // convert 0 -> 12 for midnight
    const formattedTime = `${String(hours).padStart(
      2,
      "0"
    )}:${minutes} ${ampm}`;

    return `${day}/${month}/${year}, ${formattedTime}`;
  };

  // Format date for card headers
  const formatDateHeader = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
    });
  };

  // Helper to get status badge for event status
  const getEventStatusBadge = (status: string) => {
    if (status === "ACTIVE")
      return {
        label: "Active",
        style: "bg-green-100 text-green-700",
        icon: CheckBadgeIcon,
      };
    if (status === "PENDING")
      return {
        label: "Pending",
        style: "bg-yellow-100 text-yellow-700",
        icon: ClockIcon,
      };
    if (status === "CANCELLED")
      return {
        label: "Cancelled",
        style: "bg-red-100 text-red-700",
        icon: XCircleIcon,
      };
    return {
      label: "Ended",
      style: "bg-gray-100 text-gray-700",
      icon: ClockIcon,
    };
  };

  if (!initialized || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Event Manager
              </h1>
              <p className="text-sm text-gray-600">
                Manage your events and participants
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:block w-64">
                <SearchBar
                  value={search}
                  onChange={handleSearch}
                  placeholder="Search events..."
                />
              </div>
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
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-indigo-50">
                <CalendarIcon className="w-8 h-8 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">My Events</p>
                <p className="text-2xl font-bold text-gray-900">
                  {organizerEvents.length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-yellow-50">
                <ClockIcon className="w-8 h-8 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Pending Approvals
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {organizerEvents.filter((e) => e.status === "PENDING").length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-green-50">
                <CheckBadgeIcon className="w-8 h-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    organizerEvents.filter((e) => e.status === "APPROVED")
                      .length
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Search and Create Button */}
        <div className="md:hidden mb-6 flex flex-col gap-4">
          <SearchBar
            value={search}
            onChange={handleSearch}
            placeholder="Search events..."
          />
          <button
            onClick={() => setCreateModalOpen(true)}
            className="w-full bg-indigo-600 text-white px-4 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors"
          >
            <PlusCircleIcon className="h-5 w-5" />
            Create Event
          </button>
        </div>

        {/* Desktop Create Button */}
        <div className="hidden md:flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">My Events</h2>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors"
          >
            <PlusCircleIcon className="h-5 w-5" />
            Create Event
          </button>
        </div>

        {/* Events Grid/List View */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {organizerEvents.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <CalendarIcon className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  No events found
                </h3>
                <p className="text-gray-500">
                  Create your first event to get started
                </p>
              </div>
            ) : (
              organizerEvents.map((event) => {
                const runtime = getEventRuntimeStatus(event);
                const eventStatus = getEventStatusBadge(event.status);
                const RuntimeIcon = runtime.icon;
                const StatusIcon = eventStatus.icon;

                return (
                  <div
                    key={event.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                  >
                    <div className="p-5 border-b border-gray-100">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${runtime.style}`}
                          >
                            <RuntimeIcon className="w-3 h-3 mr-1" />
                            {runtime.label}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${eventStatus.style}`}
                        >
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {eventStatus.label}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {event.title}
                      </h3>
                      <div className="flex items-center text-sm text-gray-500 mb-1">
                        <CalendarIcon className="w-4 h-4 mr-1.5" />
                        {formatDateTime(event.startTime)}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        {event.type === "ONLINE" ? (
                          <>
                            <VideoCameraIcon className="w-4 h-4 mr-1.5" />
                            Online Event
                          </>
                        ) : (
                          <>
                            <MapPinIcon className="w-4 h-4 mr-1.5" />
                            {event.venue || "Venue TBA"}
                          </>
                        )}
                      </div>
                    </div>
                    <div className="p-5 bg-gray-50">
                      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                        <div>
                          <p className="text-gray-500">Participants</p>
                          <p className="font-medium">
                            {event.confirmedParticipants || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Hosts</p>
                          <p className="font-medium">
                            {event.hosts?.length || 0}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setExpandedEvent(
                            expandedEvent === event.id ? null : event.id
                          )
                        }
                        className="w-full flex items-center justify-between text-sm font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        <span>Event details</span>
                        {expandedEvent === event.id ? (
                          <ChevronUpIcon className="w-4 h-4" />
                        ) : (
                          <ChevronDownIcon className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {expandedEvent === event.id && (
                      <div className="p-5 border-t border-gray-100">
                        <div className="flex justify-between mb-4">
                          <button
                            onClick={() => {
                              setSelectedEvent(event);
                              setEditModalOpen(true);
                            }}
                            className="flex items-center text-sm text-blue-600 hover:text-blue-700"
                          >
                            <PencilIcon className="w-4 h-4 mr-1" />
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              setSelectedEvent(event);
                              setStatusModalOpen(true);
                            }}
                            className="flex items-center text-sm text-gray-600 hover:text-gray-700"
                          >
                            <Cog6ToothIcon className="w-4 h-4 mr-1" />
                            Change Status
                          </button>
                          <button
                            onClick={() => {
                              setSelectedEvent(event);
                              setDeleteModalOpen(true);
                            }}
                            className="flex items-center text-sm text-red-600 hover:text-red-700"
                          >
                            <TrashIcon className="w-4 h-4 mr-1" />
                            Delete
                          </button>
                        </div>
                        <button
                          onClick={() =>
                            router.push(`/organizer/dashboard/${event.id}`)
                          }
                          className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                        >
                          View Event Details
                          <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                        </button>
                      </div>
                    )}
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Event
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Participants
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {organizerEvents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <CalendarIcon className="h-12 w-12 mb-2 opacity-50" />
                        <p className="text-lg">No events found</p>
                        <p className="text-sm mt-1">
                          Create your first event to get started
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  organizerEvents.map((event) => {
                    const runtime = getEventRuntimeStatus(event);
                    const eventStatus = getEventStatusBadge(event.status);
                    const RuntimeIcon = runtime.icon;
                    const StatusIcon = eventStatus.icon;

                    return (
                      <tr key={event.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                              <CalendarIcon className="h-6 w-6 text-indigo-600" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {event.title}
                              </div>
                              <div className="text-sm text-gray-500">
                                {event.type} • {event.venue || "Online"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDateHeader(event.startTime)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(event.startTime).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${runtime.style}`}
                            >
                              <RuntimeIcon className="w-3 h-3 mr-1" />
                              {runtime.label}
                            </span>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${eventStatus.style}`}
                            >
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {eventStatus.label}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {event.confirmedParticipants || 0} participants
                          </div>
                          <div className="text-sm text-gray-500">
                            {event.hosts?.length || 0} hosts
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => {
                                setSelectedEvent(event);
                                setEditModalOpen(true);
                              }}
                              className="text-blue-600 hover:text-blue-900"
                              title="Edit event"
                            >
                              <PencilIcon className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedEvent(event);
                                setStatusModalOpen(true);
                              }}
                              className="text-gray-600 hover:text-gray-900"
                              title="Change status"
                            >
                              <Cog6ToothIcon className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedEvent(event);
                                setDeleteModalOpen(true);
                              }}
                              className="text-red-600 hover:text-red-900"
                              title="Delete event"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() =>
                                router.push(`/organizer/dashboard/${event.id}`)
                              }
                              className="text-indigo-600 hover:text-indigo-900"
                              title="View details"
                            >
                              <ArrowTopRightOnSquareIcon className="h-5 w-5" />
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
        {organizerEvents.length > 0 && (
          <div className="flex justify-center">
            <Pagination
              currentPage={organizerPagination.currentPage}
              totalPages={organizerPagination.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}

        {/* All Organizer Modals */}

        {/* Create Event Modal */}
        {isCreateModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold">Create Event</h2>
              </div>
              <div className="p-6">
                <CreateEventForm
                  onSubmit={async (formData: any) => {
                    try {
                      console.log("📤 Form data sending:", formData);
                      await createEvent(formData);
                      setCreateModalOpen(false);
                      fetchOrganizerEvents(page, search);
                    } catch (err) {
                      console.error("Failed to create event", err);
                    }
                  }}
                  onCancel={() => setCreateModalOpen(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Edit Event Modal */}
        {isEditModalOpen && selectedEvent && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold">Edit Event</h2>
              </div>
              <div className="p-6">
                <UpdateEventForm
                  eventId={selectedEvent.id}
                  initialData={selectedEvent}
                  onSubmit={async (eventId: string, formData: any) => {
                    try {
                      console.log("📤 Updating event:", formData);
                      await updateEvent(eventId, formData);
                      setEditModalOpen(false);
                      fetchOrganizerEvents(page, search);
                    } catch (err) {
                      console.error("❌ Failed to update event", err);
                    }
                  }}
                  onCancel={() => setEditModalOpen(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        {isDeleteModalOpen && selectedEvent && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold">Confirm Delete</h2>
              </div>
              <div className="p-6">
                <p className="text-gray-700 mb-6">
                  Are you sure you want to delete &quot;{selectedEvent.title}
                  &quot;? This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setDeleteModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                    disabled={deleting}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      setDeleting(true);
                      try {
                        await deleteEvent(selectedEvent.id);
                        setDeleteModalOpen(false);
                        setSelectedEvent(null);
                        fetchOrganizerEvents(page, search);
                      } catch (err) {
                        console.error("Error deleting event", err);
                      } finally {
                        setDeleting(false);
                      }
                    }}
                    className={`px-4 py-2 rounded-lg text-white ${
                      deleting
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                    disabled={deleting}
                  >
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Status Change Modal */}
        {isStatusModalOpen && selectedEvent && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold">Change Event Status</h2>
              </div>
              <div className="p-6">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status for &quot;{selectedEvent.title}&quot;
                  </label>
                  <select
                    value={selectedEvent.status}
                    onChange={(e) =>
                      setSelectedEvent({
                        ...selectedEvent,
                        status: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PENDING">PENDING</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="ENDED">ENDED</option>
                  </select>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setStatusModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                    disabled={isUpdatingStatus}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      setIsUpdatingStatus(true);
                      try {
                        const allowedStatus =
                          selectedEvent.status === "PENDING"
                            ? "ACTIVE"
                            : selectedEvent.status;
                        await updateEventStatus(
                          selectedEvent.id,
                          allowedStatus as "ACTIVE" | "CANCELLED" | "ENDED"
                        );
                        fetchOrganizerEvents(page, search);
                        setStatusModalOpen(false);
                        setSelectedEvent(null);
                      } catch (err) {
                        console.error("Failed to update event status", err);
                      } finally {
                        setIsUpdatingStatus(false);
                      }
                    }}
                    className={`px-4 py-2 rounded-lg text-white ${
                      isUpdatingStatus
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-indigo-600 hover:bg-indigo-700"
                    }`}
                    disabled={isUpdatingStatus}
                  >
                    {isUpdatingStatus ? "Updating..." : "Confirm"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
