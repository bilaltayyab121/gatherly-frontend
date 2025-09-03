"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/api";
import Loader from "@/components/common/Loader";
import EmptyState from "@/components/common/EmptyState";
import { toast } from "react-toastify";
import {
  CalendarIcon,
  MapPinIcon,
  UsersIcon,
  GlobeAltIcon,
  EnvelopeIcon,
  TicketIcon,
  VideoCameraIcon,
  DocumentIcon,
  UserIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useUserStore } from "@/store/user/userStore";
import { useAuthStore } from "@/store/auth/authStore";
import { EventDetailResponse } from "@/utils/types";

interface Attachment {
  id: string;
  fileUrl: string;
  fileType: string;
}

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.id as string;

  const { joinEvent } = useUserStore();
  const { user } = useAuthStore();

  const [hasJoined, setHasJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const fetchEventById = async (id: string) => {
    const res = await API.get(`/api/v1/event/${id}`);
    return res.data as EventDetailResponse;
  };

  const { data, isLoading, isError, refetch } = useQuery<
    EventDetailResponse,
    Error
  >({
    queryKey: ["event", eventId],
    queryFn: () => fetchEventById(eventId),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (user && data?.data.participants) {
      setHasJoined(data.data.participants.some((p) => p.userId === user.id));
    }
  }, [user, data]);

  if (isLoading) return <Loader />;
  if (isError || !data?.data) return <EmptyState message="Event not found." />;

  const event = data.data;

  const handleJoinEvent = () => {
    if (!user) {
      router.push(`/auth?mode=login`);
      return;
    }
    if (hasJoined) return;
    setShowModal(true);
  };

  const confirmJoin = async () => {
    setShowModal(false);
    setJoining(true);
    try {
      await joinEvent(event.id, user!);
      setHasJoined(true);
      refetch();
      toast.success("Join request sent successfully!");
    } catch (err) {
      console.error("Failed to join event", err);
      toast.error("Failed to join event. Please try again.");
    } finally {
      setJoining(false);
    }
  };

  const cancelJoin = () => setShowModal(false);

  // Helper to format datetime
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
                Discover and join this event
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

            {/* Join Button */}
            {event.status === "ACTIVE" && user?.role === "PARTICIPANT" && (
              <div className="absolute top-4 right-4">
                <button
                  onClick={handleJoinEvent}
                  disabled={joining || hasJoined}
                  className={`px-6 py-2 rounded-lg font-semibold shadow-lg transition ${
                    hasJoined
                      ? "bg-gray-400 cursor-not-allowed text-white"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white"
                  }`}
                >
                  {hasJoined
                    ? "Already Requested"
                    : joining
                    ? "Joining..."
                    : "Request To Join"}
                </button>
              </div>
            )}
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
                <GlobeAltIcon className="w-5 h-5 text-gray-600" />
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
        </div>

        {/* Confirm Participation Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Confirm Participation
                </h3>
              </div>
              <div className="p-6">
                <p className="text-gray-700 mb-6">
                  Are you sure you want to join this event?
                </p>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={cancelJoin}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmJoin}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Join Event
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
