"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useUserStore } from "@/store/user/userStore";
import { useAuthStore } from "@/store/auth/authStore";
import Loader from "@/components/common/Loader";
import EmptyState from "@/components/common/EmptyState";
import { toast } from "react-toastify";
import {
  CalendarIcon,
  MapPinIcon,
  UsersIcon,
  GlobeAltIcon,
  EnvelopeIcon,
  
  Cog6ToothIcon,
  XMarkIcon,
  TicketIcon,
  VideoCameraIcon,
  DocumentIcon,
  UserIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckBadgeIcon,
  ClockIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import {
  CheckBadgeIcon as CheckBadgeSolidIcon,
  XCircleIcon as XCircleSolidIcon,
} from "@heroicons/react/24/solid";

interface Attachment {
  id: string;
  fileUrl: string;
  fileType: string;
}

export default function EventDetailPage() {
  const params = useParams();
  const eventId = params?.id as string;

  const { user } = useAuthStore();
  const { getEventById, updateParticipantStatus } = useUserStore();

  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<any>(null);
  const [newStatus, setNewStatus] = useState<
    "PENDING" | "APPROVED" | "REJECTED"
  >("PENDING");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const data = await getEventById(eventId);
        setEvent(data);
      } catch (err) {
        console.error("Failed to load event:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    if (eventId) fetchEvent();
  }, [eventId, getEventById]);

  if (loading) return <Loader />;
  if (error || !event) return <EmptyState message="Event not found." />;

  const openModal = (participant: any) => {
    setSelectedParticipant(participant);
    setNewStatus(participant.status || "PENDING");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedParticipant(null);
  };

  // ✅ Helper to format datetime
  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Helper to decide if file is video
  const isVideoFile = (file: any) => {
    const type = file.fileType?.toLowerCase() || "";
    return (
      type.startsWith("video") ||
      file.fileUrl.match(/\.(mp4|webm|ogg)$/i) !== null
    );
  };

  // Helper to get status badge for participant
  const getParticipantStatus = (status: string) => {
    if (status === "APPROVED")
      return {
        label: "Approved",
        style: "bg-green-100 text-green-700",
        icon: CheckBadgeSolidIcon,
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
      icon: XCircleSolidIcon,
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Event Details
              </h1>
              <p className="text-sm text-gray-600">
                Manage your event and participants
              </p>
            </div>
            <button
              onClick={() => window.history.back()}
              className="text-gray-500 hover:text-gray-700"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Event Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="relative h-64 md:h-80">
            <img
              src={event.featuredImage}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-6 left-6">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {event.title}
              </h1>
              <p className="text-gray-200">{event.description}</p>
            </div>
          </div>

          {/* Event Tags */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-blue-100 rounded-lg mr-3">
                <CalendarIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Start Time</p>
                <p className="font-medium">{formatDateTime(event.startTime)}</p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-blue-100 rounded-lg mr-3">
                <CalendarIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">End Time</p>
                <p className="font-medium">{formatDateTime(event.endTime)}</p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-green-100 rounded-lg mr-3">
                {event.type === "ONLINE" ? (
                  <GlobeAltIcon className="w-5 h-5 text-green-600" />
                ) : (
                  <MapPinIcon className="w-5 h-5 text-green-600" />
                )}
              </div>
              <div>
                <p className="text-sm text-gray-600">Location</p>
                <p className="font-medium">
                  {event.type === "ONLINE" ? (
                    event.joinLink ? (
                      <a
                        href={event.joinLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline"
                      >
                        Join Online
                      </a>
                    ) : (
                      "Online Event"
                    )
                  ) : (
                    event.venue || "Venue TBA"
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-purple-100 rounded-lg mr-3">
                <TicketIcon className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Seating</p>
                <p className="font-medium">
                  {event.totalSeats
                    ? `${event.confirmedParticipants}/${event.totalSeats}`
                    : "Unlimited"}
                </p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                <UsersIcon className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Participants</p>
                <p className="font-medium">
                  {event.confirmedParticipants} confirmed
                </p>
              </div>
            </div>

            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-gray-100 rounded-lg mr-3">
                <Cog6ToothIcon className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="font-medium">{event.status}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Organizer & Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <UserIcon className="w-5 h-5 mr-2 text-gray-500" />
              Organizer Information
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium">{event.createdBy?.fullName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{event.createdBy?.email}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <EnvelopeIcon className="w-5 h-5 mr-2 text-gray-500" />
              Contact Information
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{event.contactEmail}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">
                  {event.contactPhone || "Not provided"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Expandable Sections */}
        <div className="space-y-6 mb-8">
          {/* Hosts Section */}
          {event.hosts?.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() =>
                  setExpandedSection(
                    expandedSection === "hosts" ? null : "hosts"
                  )
                }
                className="w-full flex justify-between items-center p-6 text-left"
              >
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <UsersIcon className="w-5 h-5 mr-2 text-gray-500" />
                  Event Hosts ({event.hosts.length})
                </h2>
                {expandedSection === "hosts" ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </button>

              {expandedSection === "hosts" && (
                <div className="px-6 pb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {event.hosts.map((host: any) => (
                      <div
                        key={host.id}
                        className="flex items-center p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                            <UserIcon className="w-5 h-5 text-indigo-600" />
                          </div>
                        </div>
                        <div className="ml-3">
                          <p className="font-medium text-gray-900">
                            {host.user ? host.user.fullName : host.email}
                          </p>
                          <p className="text-sm text-gray-500">
                            {host.user ? host.user.email : "Invited via email"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Attachments Section */}
          {event.attachments?.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() =>
                  setExpandedSection(
                    expandedSection === "attachments" ? null : "attachments"
                  )
                }
                className="w-full flex justify-between items-center p-6 text-left"
              >
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <DocumentIcon className="w-5 h-5 mr-2 text-gray-500" />
                  Event Attachments ({event.attachments.length})
                </h2>
                {expandedSection === "attachments" ? (
                  <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                )}
              </button>

              {expandedSection === "attachments" && (
                <div className="px-6 pb-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {event.attachments.map((file: Attachment) => (
                      <div
                        key={file.id}
                        className="overflow-hidden rounded-lg border border-gray-200"
                      >
                        {isVideoFile(file) ? (
                          <div className="relative">
                            <video
                              src={file.fileUrl}
                              controls
                              className="w-full h-40 object-cover"
                            />
                            <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                              <VideoCameraIcon className="w-4 h-4 inline mr-1" />
                              Video
                            </div>
                          </div>
                        ) : (
                          <div className="relative">
                            <img
                              src={file.fileUrl}
                              alt={file.fileType}
                              className="w-full h-40 object-cover"
                            />
                            <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                              <DocumentIcon className="w-4 h-4 inline mr-1" />
                              Image
                            </div>
                          </div>
                        )}
                        <div className="p-3">
                          <p className="text-sm font-medium truncate">
                            {file.fileType}
                          </p>
                          <a
                            href={file.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-indigo-600 hover:underline"
                          >
                            View full size
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Participants Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <button
              onClick={() =>
                setExpandedSection(
                  expandedSection === "participants" ? null : "participants"
                )
              }
              className="w-full flex justify-between items-center p-6 text-left"
            >
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <UsersIcon className="w-5 h-5 mr-2 text-gray-500" />
                Event Participants ({event.participants?.length || 0})
              </h2>
              {expandedSection === "participants" ? (
                <ChevronUpIcon className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDownIcon className="w-5 h-5 text-gray-500" />
              )}
            </button>

            {expandedSection === "participants" && (
              <div className="px-6 pb-6">
                {event.participants?.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Participant
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Status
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
                        {event.participants.map((p: any) => {
                          const statusInfo = getParticipantStatus(p.status);
                          const StatusIcon = statusInfo.icon;

                          return (
                            <tr key={p.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                                    <UserIcon className="w-5 h-5 text-gray-500" />
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">
                                      {p.user?.fullName || "N/A"}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {p.user?.email || "N/A"}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.style}`}
                                >
                                  <StatusIcon className="w-4 h-4 mr-1" />
                                  {statusInfo.label}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button
                                  onClick={() => openModal(p)}
                                  disabled={p.status !== "PENDING"}
                                  className={`inline-flex items-center ${
                                    p.status !== "PENDING"
                                      ? "text-gray-400 cursor-not-allowed"
                                      : "text-indigo-600 hover:text-indigo-900 cursor-pointer"
                                  }`}
                                >
                                  <Cog6ToothIcon className="w-5 h-5" />
                                  <span className="ml-1">Manage</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      No participants
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      No one has registered for this event yet.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Status Update Modal */}
        {isModalOpen && selectedParticipant && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Update Participant Status
                </h3>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <p className="text-sm text-gray-600">Participant:</p>
                  <p className="font-medium">
                    {selectedParticipant.user?.fullName || "User"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {selectedParticipant.user?.email}
                  </p>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Status
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setNewStatus("APPROVED")}
                      className={`p-3 border rounded-lg text-center ${
                        newStatus === "APPROVED"
                          ? "border-green-500 bg-green-50"
                          : "border-gray-300"
                      }`}
                    >
                      <CheckBadgeIcon
                        className={`w-6 h-6 mx-auto mb-1 ${
                          newStatus === "APPROVED"
                            ? "text-green-600"
                            : "text-gray-400"
                        }`}
                      />
                      <span
                        className={`text-sm font-medium ${
                          newStatus === "APPROVED"
                            ? "text-green-700"
                            : "text-gray-700"
                        }`}
                      >
                        Approve
                      </span>
                    </button>
                    <button
                      onClick={() => setNewStatus("REJECTED")}
                      className={`p-3 border rounded-lg text-center ${
                        newStatus === "REJECTED"
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300"
                      }`}
                    >
                      <XCircleIcon
                        className={`w-6 h-6 mx-auto mb-1 ${
                          newStatus === "REJECTED"
                            ? "text-red-600"
                            : "text-gray-400"
                        }`}
                      />
                      <span
                        className={`text-sm font-medium ${
                          newStatus === "REJECTED"
                            ? "text-red-700"
                            : "text-gray-700"
                        }`}
                      >
                        Reject
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    disabled={isUpdating}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        // ✅ Prevent approving if full
                        if (
                          newStatus === "APPROVED" &&
                          event.totalSeats &&
                          event.confirmedParticipants >= event.totalSeats
                        ) {
                          toast.error("No more seats available");
                          return;
                        }

                        setIsUpdating(true);
                        await updateParticipantStatus(
                          eventId,
                          selectedParticipant.id,
                          newStatus
                        );
                        const updatedEvent = await getEventById(eventId);
                        setEvent(updatedEvent);
                        closeModal();
                        toast.success(
                          "Participant status updated successfully"
                        );
                      } catch (err) {
                        console.error(
                          "Failed to update participant status",
                          err
                        );
                        toast.error("Failed to update participant status");
                      } finally {
                        setIsUpdating(false);
                      }
                    }}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Updating..." : "Confirm"}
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
