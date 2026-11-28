// src/pages/Calender.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { Spinner, Alert, PageHeader, cardClass, inputClass, primaryBtn, focusRing } from "../components/ui";

const Calender = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", start_time: "", description: "" });

  const load = async () => {
    try {
      const res = await api.get("/api/calendar");
      const merged = [
        ...(res.data.assignments || []).map((a) => ({ ...a, kind: "assignment" })),
        ...(res.data.events || []).map((e) => ({ ...e, kind: "event" })),
      ].sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
      setItems(merged);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load calendar");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addEvent = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/api/calendar", form);
      setForm({ title: "", start_time: "", description: "" });
      await load();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create event");
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <PageHeader title="Calendar" subtitle="Assignments and events, soonest first" />

      {error && (
        <div className="mb-6">
          <Alert>{error}</Alert>
        </div>
      )}

      {/* Add event form */}
      <form onSubmit={addEvent} className={`${cardClass} mb-8 p-5`}>
        <h2 className="mb-4 text-base font-semibold text-gray-900">Add an event</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-gray-700">
              Title
            </label>
            <input
              id="title"
              className={inputClass}
              placeholder="Event title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div>
            <label htmlFor="start_time" className="mb-1.5 block text-sm font-medium text-gray-700">
              Date and time
            </label>
            <input
              id="start_time"
              type="datetime-local"
              className={inputClass}
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              required
            />
          </div>
          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-gray-700">
              Notes (optional)
            </label>
            <input
              id="description"
              className={inputClass}
              placeholder="Notes"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </div>
        <button type="submit" className={`${primaryBtn} mt-4`}>
          Add event
        </button>
      </form>

      {/* List */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center text-sm text-gray-500">
          No upcoming work or events.
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item, idx) => {
            const date = item.start_time ? new Date(item.start_time) : null;
            const isAssignment = item.kind === "assignment";

            return (
              <li
                key={`${item.kind}-${item.linked_id || item.event_id || idx}`}
                className={`${cardClass} flex gap-4 p-4`}
              >
                {/* Date block: month on top, day number below */}
                {date && (
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#1B3C53]/5 text-[#1B3C53]">
                    <span className="text-xs font-medium">
                      {date.toLocaleString(undefined, { month: "short" })}
                    </span>
                    <span className="text-xl font-bold leading-none">{date.getDate()}</span>
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isAssignment ? "bg-[#1B3C53]/10 text-[#1B3C53]" : "bg-[#01a799]/10 text-[#0f766e]"
                      }`}
                    >
                      {isAssignment ? "Assignment" : "Event"}
                    </span>
                  </div>
                  {item.class_name && <p className="mt-0.5 text-sm text-gray-500">{item.class_name}</p>}
                  {date && (
                    <p className="mt-1 text-sm text-gray-600">
                      {date.toLocaleString(undefined, { timeStyle: "short" })}
                    </p>
                  )}

                  {isAssignment && item.class_id && (
                    <Link
                      to={`/classroom/${item.class_id}/assignment/${item.linked_id}`}
                      className={`mt-2 inline-block rounded text-sm font-medium text-[#1B3C53] hover:underline ${focusRing}`}
                    >
                      Open assignment
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Calender;