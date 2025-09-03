"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/user/userStore";
import { useAuthStore } from "@/store/auth/authStore";
import SearchBar from "@/components/common/SearchBar";
import Pagination from "@/components/common/Pagination";
import Loader from "@/components/common/Loader";
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  VideoCameraIcon,
  UserGroupIcon,
  CheckBadgeIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  ArrowTopRightOnSquareIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";

export default function ParticipantDashboard() {
  const router = useRouter();
  const { user, fetchUser } = useAuthStore();
  const {
    participantEvents,
    totalRequestedEvents,
    totalPendingEvents,
    fetchParticipantEvents,
    pagination,
  } = useUserStore();

  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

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

  // Redirect only after initialization
  useEffect(() => {
    if (!initialized) return;

    if (!user) {
      router.replace("/");
    } else if (user.role !== "PARTICIPANT") {
      router.replace("/");
    } else {
      setLoading(false);
      fetchParticipantEvents(page, search);
    }
  }, [user, initialized, page, search, router, fetchParticipantEvents]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    fetchParticipantEvents(1, value);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchParticipantEvents(newPage, search);
  };

  if (!initialized || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader />
      </div>
    );
  }

  // Helper to calculate event status
  const getEventStatus = (startTime: string, endTime: string) => {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (now < start)
      return {
        label: "Upcoming",
        style: "bg-blue-100 text-blue-700",
        icon: ClockIcon,
      };
    if (now >= start && now <= end)
      return {
        label: "Live Now",
        style: "bg-green-100 text-green-700",
        icon: VideoCameraIcon,
      };
    if (now > end)
      return {
        label: "Ended",
        style: "bg-gray-100 text-gray-700",
        icon: XCircleIcon,
      };

    return {
      label: "N/A",
      style: "bg-gray-100 text-gray-700",
      icon: ExclamationTriangleIcon,
    };
  };

  // Helper to format date nicely
  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Helper to format date for card header
  const formatDateHeader = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
    });
  };

  // Helper to get status badge for participation
  const getParticipationStatus = (status: string) => {
    if (status === "APPROVED")
      return {
        label: "Approved",
        style: "bg-green-100 text-green-700",
        icon: CheckBadgeIcon,
      };
    if (status === "PENDING")
      return {
        label: "Pending",
        style: "bg-yellow-100 text-yellow-700",
        icon: ClockIcon,
      };
    return {
      label: "Rejected",
      style: "bg-red-100 text-red-700",
      icon: XCircleIcon,
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Event Dashboard
              </h1>
              <p className="text-sm text-gray-600">
                Manage your event participations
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-blue-50">
                <UserGroupIcon className="w-8 h-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Requested Events
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalRequestedEvents}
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
                  Pending Approval
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalPendingEvents}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden mb-6">
          <SearchBar
            value={search}
            onChange={handleSearch}
            placeholder="Search events..."
          />
        </div>

        {/* Events Grid/List View */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {participantEvents.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <CalendarIcon className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  No events found
                </h3>
                <p className="text-gray-500">
                  Try adjusting your search criteria
                </p>
              </div>
            ) : (
              participantEvents.map((pe) => {
                const eventStatus = getEventStatus(
                  pe.event.startTime,
                  pe.event.endTime
                );
                const participationStatus = getParticipationStatus(pe.status);
                const StatusIcon = eventStatus.icon;
                const ParticipationIcon = participationStatus.icon;

                return (
                  <div
                    key={pe.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                  >
                    <div className="p-5 border-b border-gray-100">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${eventStatus.style}`}
                          >
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {eventStatus.label}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${participationStatus.style}`}
                        >
                          <ParticipationIcon className="w-3 h-3 mr-1" />
                          {participationStatus.label}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {pe.event.title}
                      </h3>
                      <div className="flex items-center text-sm text-gray-500 mb-1">
                        <CalendarIcon className="w-4 h-4 mr-1.5" />
                        {formatDateTime(pe.event.startTime)}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        {pe.event.type === "ONLINE" ? (
                          <>
                            <VideoCameraIcon className="w-4 h-4 mr-1.5" />
                            Online Event
                          </>
                        ) : (
                          <>
                            <MapPinIcon className="w-4 h-4 mr-1.5" />
                            {pe.event.venue || "Venue TBA"}
                          </>
                        )}
                      </div>
                    </div>
                    <div className="p-5 bg-gray-50">
                      <button
                        onClick={() =>
                          setExpandedEvent(
                            expandedEvent === pe.id ? null : pe.id
                          )
                        }
                        className="w-full flex items-center justify-between text-sm font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        <span>Event details</span>
                        {expandedEvent === pe.id ? (
                          <ChevronUpIcon className="w-4 h-4" />
                        ) : (
                          <ChevronDownIcon className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {expandedEvent === pe.id && (
                      <div className="p-5 border-t border-gray-100">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-500">Start Time</p>
                            <p className="font-medium">
                              {formatDateTime(pe.event.startTime)}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">End Time</p>
                            <p className="font-medium">
                              {formatDateTime(pe.event.endTime)}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Event Type</p>
                            <p className="font-medium">
                              {pe.event.type || "ONLINE"}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Venue</p>
                            <p className="font-medium">
                              {pe.event.venue || "N/A"}
                            </p>
                          </div>
                        </div>
                        {pe.status === "APPROVED" && pe.event.joinLink && (
                          <div className="mt-4">
                            <a
                              href={pe.event.joinLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                            >
                              Join Event
                              <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                            </a>
                          </div>
                        )}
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
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {participantEvents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <CalendarIcon className="h-12 w-12 mb-2 opacity-50" />
                        <p className="text-lg">No events found</p>
                        <p className="text-sm mt-1">
                          Try adjusting your search criteria
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  participantEvents.map((pe) => {
                    const eventStatus = getEventStatus(
                      pe.event.startTime,
                      pe.event.endTime
                    );
                    const participationStatus = getParticipationStatus(
                      pe.status
                    );
                    const StatusIcon = eventStatus.icon;
                    const ParticipationIcon = participationStatus.icon;

                    return (
                      <tr key={pe.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                              <CalendarIcon className="h-6 w-6 text-indigo-600" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {pe.event.title}
                              </div>
                              <div className="text-sm text-gray-500">
                                {pe.event.venue || "Online"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDateHeader(pe.event.startTime)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(pe.event.startTime).toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${eventStatus.style}`}
                            >
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {eventStatus.label}
                            </span>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${participationStatus.style}`}
                            >
                              <ParticipationIcon className="w-3 h-3 mr-1" />
                              {participationStatus.label}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {pe.event.type || "ONLINE"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {pe.status === "APPROVED" && pe.event.joinLink ? (
                            <a
                              href={pe.event.joinLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-indigo-600 hover:text-indigo-900"
                            >
                              Join
                              <ArrowTopRightOnSquareIcon className="ml-1 h-4 w-4" />
                            </a>
                          ) : (
                            <span className="text-gray-400">No actions</span>
                          )}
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
        {participantEvents.length > 0 && (
          <div className="flex justify-center">
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </main>
    </div>
  );
}
