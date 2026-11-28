// src/pages/Stream.jsx
import React, { useState } from "react";
import DOMPurify from "dompurify";
import { useParams, Link, useOutletContext } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE } from "../api/client";
import ClassroomPost from "../components/annnouncement/Announcement";
import GetAnnouncement from "../components/annnouncement/GetAnnouncement";
import GetAssignment from "../components/assignment/GetAssignment";
import { MdOutlineAssignment, MdOutlineCampaign } from "react-icons/md";
import DotIcon from "../components/resueComponent/DotIcon";
import { cardClass, focusRing } from "../components/ui";

const STAFF_ROLES = ["Instructor", "Admin", "Supervisor"];

// Small helper: one place to format dates
const formatDateTime = (date) =>
  new Date(date).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

const Stream = () => {
  const { classId } = useParams();
  const { user: authUser } = useAuth();
  const canPost = STAFF_ROLES.includes(authUser?.role);
  const [isOpenAnnouncement, setIsOpenAnnouncement] = useState(false);
  const [reload, setReload] = useState(false);
  // Class info is fetched once by ClassLayout and shared through <Outlet context>
  const { classInfo: classes } = useOutletContext() || {};

  // Data collected from the child components
  const [announcements, setAnnouncements] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const openAnnouncement = () => setIsOpenAnnouncement(true);
  const closeAnnouncement = () => setIsOpenAnnouncement(false);

  const handleNewPost = () => {
    setReload((prev) => !prev);
    closeAnnouncement();
  };

  // Derived data: calculated during render, so no extra state or useEffect is needed.
  // Concept: do not store in state what you can compute from other state.
  const feedItems = [
    ...announcements.map((a) => ({
      type: "announcement",
      id: a.announcement_id,
      created_at: a.created_at,
      data: a,
    })),
    ...assignments.map((a) => ({
      type: "assignment",
      id: a.assign_id,
      created_at: a.created_at,
      data: a,
    })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); // newest first

  const upcoming = assignments
    .filter((a) => a.due_date && new Date(a.due_date) > new Date())
    .slice(0, 3);

  // One feed row: avatar icon + card (+ delete menu for teachers)
  const renderFeedItem = (item) => {
    if (item.type === "announcement") {
      const announcement = item.data;
      return (
        <li key={`announcement-${item.id}`} className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#01a799]/10 text-[#0f766e]">
            <MdOutlineCampaign className="text-xl" />
          </div>
          <div className={`${cardClass} w-full p-4`}>
            <div className="flex items-start justify-between gap-3">
              <h4 className="text-sm font-semibold text-gray-900">Announcement</h4>
              <time className="text-xs text-gray-500">{formatDateTime(announcement.created_at)}</time>
            </div>
            <div
              className="mt-2 text-sm leading-relaxed text-gray-700"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(announcement.message || "") }}
            />
          </div>
        </li>
      );
    }

    const assignment = item.data;
    const linkPath = canPost
      ? `/classroom/${classId}/assignment/${assignment.assign_id}/studentWork`
      : `/classroom/${classId}/assignment/${assignment.assign_id}`;

    return (
      <li key={`assignment-${item.id}`} className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1B3C53]/10 text-[#1B3C53]">
          <MdOutlineAssignment className="text-xl" />
        </div>

        <div className={`${cardClass} w-full border-l-4 border-l-[#1B3C53] transition hover:shadow-md motion-reduce:transition-none`}>
          <Link to={linkPath} className={`block rounded-2xl p-4 ${focusRing}`}>
            <div className="flex items-start justify-between gap-3">
              <h4 className="text-sm text-gray-600">{assignment.name} posted a new assignment</h4>
              <time className="shrink-0 text-xs text-gray-500">
                {formatDateTime(assignment.created_at)}
              </time>
            </div>
            <h5 className="mt-2 text-base font-semibold text-gray-900">{assignment.title}</h5>
            {assignment.description && (
              <p className="mt-1 line-clamp-2 text-sm text-gray-600">{assignment.description}</p>
            )}
            <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
              <span>Due {new Date(assignment.due_date).toLocaleDateString()}</span>
              {assignment.points && <span>{assignment.points} points</span>}
            </div>
          </Link>
        </div>

        {canPost && (
          <DotIcon
            id={assignment.assign_id}
            type="assignment"
            endpoint={`${API_BASE}/api/classwork/${assignment.assign_id}/deletAssignment`}
          />
        )}
      </li>
    );
  };

  if (!classId) {
    return (
      <div className="mt-10 text-center text-lg font-semibold text-red-600">
        Class ID not found in URL. Please join or navigate to a valid class.
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      {/* ---------- Main area ---------- */}
      <div className="flex flex-1 flex-col">
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col p-4 sm:p-6">
          {/* New announcement */}
          {canPost && (
            <div className="mb-6">
              {!isOpenAnnouncement ? (
                <button
                  onClick={openAnnouncement}
                  className={`w-full rounded-xl border border-dashed border-[#01a799] bg-white px-4 py-3 text-left text-sm font-medium text-[#0f766e] transition hover:bg-[#01a799]/5 ${focusRing}`}
                >
                  + New announcement
                </button>
              ) : (
                <div className={`${cardClass} p-4`}>
                  <ClassroomPost
                    closeEditor={closeAnnouncement}
                    onNewPost={handleNewPost}
                    classId={classId}
                  />
                </div>
              )}
            </div>
          )}

          {/* These components fetch data and pass it up. They render nothing visible. */}
          <div hidden>
            <GetAnnouncement classId={classId} reload={reload} onDataFetched={setAnnouncements} />
            <GetAssignment classId={classId} onDataFetched={setAssignments} />
          </div>

          {/* Unified feed */}
          {feedItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center text-sm text-gray-500">
              {canPost
                ? "No posts yet. Post an announcement to get started."
                : "No posts yet. Your teacher's updates will show up here."}
            </div>
          ) : (
            <ul className="space-y-4">{feedItems.map(renderFeedItem)}</ul>
          )}
        </main>
      </div>

      {/* ---------- Sidebar ---------- */}
      <aside className="w-full border-t border-gray-200 bg-white p-6 lg:w-72 lg:border-l lg:border-t-0">
        <h2 className="text-xl font-bold tracking-tight text-[#1B3C53]">
          {classes?.class_name || "Classroom"}
        </h2>
        <p className="mb-6 mt-1 text-sm text-gray-500">
          Instructor: {classes?.instructor_name || "Unknown"}
        </p>

        <div className="space-y-4">
          {canPost && (
            <div className="rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-700">Class code</h3>
              <p className="mt-1 font-mono text-lg text-[#1B3C53]">{classes?.invite_code || "N/A"}</p>
            </div>
          )}

          <div className="rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-700">Upcoming</h3>
            {upcoming.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500">No upcoming work</p>
            ) : (
              <ul className="mt-2 space-y-2 text-sm text-gray-700">
                {upcoming.map((a) => (
                  <li key={a.assign_id}>
                    <p className="font-medium">{a.title}</p>
                    <p className="text-xs text-gray-500">
                      Due {new Date(a.due_date).toLocaleDateString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default Stream;