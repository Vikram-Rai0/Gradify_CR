// src/pages/GetClasses.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

// Design tokens: keep colors in one place so they are easy to change
const ACCENTS = [
  { bar: 'bg-[#1B3C53]', badge: 'bg-[#1B3C53]/10 text-[#1B3C53]' },
  { bar: 'bg-[#01a799]', badge: 'bg-[#01a799]/10 text-[#0f766e]' },
  { bar: 'bg-[#456882]', badge: 'bg-[#456882]/10 text-[#456882]' },
  { bar: 'bg-[#2563eb]', badge: 'bg-[#2563eb]/10 text-[#1d4ed8]' },
];

// Small component: placeholder card shown while data is loading
const SkeletonCard = () => (
  <div className="rounded-2xl border border-gray-200 bg-white p-5 animate-pulse">
    <div className="h-1.5 w-12 rounded-full bg-gray-200 mb-5" />
    <div className="h-5 w-3/4 rounded bg-gray-200 mb-3" />
    <div className="h-4 w-1/2 rounded bg-gray-200 mb-6" />
    <div className="h-4 w-1/3 rounded bg-gray-200" />
  </div>
);

const GetClasses = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Moved out of useEffect so the "Try again" button can call it too
  const fetchClasses = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/classroom/getclassroom');
      setClasses(res.data);
    } catch (err) {
      console.error('Error fetching classroom:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // ---------- Loading state ----------
  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-8 w-40 rounded bg-gray-200 animate-pulse mb-8" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      </div>
    );
  }

  // ---------- Error state ----------
  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Could not load your classes</h2>
        <p className="mt-2 text-sm text-gray-600">{error}</p>
        <button
          onClick={fetchClasses}
          className="mt-6 rounded-lg bg-[#1B3C53] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#456882] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#01a799] focus-visible:ring-offset-2"
        >
          Try again
        </button>
      </div>
    );
  }

  // ---------- Main page ----------
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Page header */}
      <header className="mb-8 flex items-end justify-between border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1B3C53]">My classes</h1>
          <p className="mt-1 text-sm text-gray-500">
            {classes.length} {classes.length === 1 ? 'class' : 'classes'}
          </p>
        </div>
      </header>

      {/* Empty state */}
      {classes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center">
          <p className="text-lg font-medium text-gray-800">You have no classes yet</p>
          <p className="mt-1 text-sm text-gray-500">Join a class or create one to see it here.</p>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls, index) => {
            const accent = ACCENTS[index % ACCENTS.length];
            return (
              <li key={cls.class_id || index}>
                {/* A real <button> lets keyboard users Tab + Enter into the class */}
                <button
                  onClick={() => navigate(`/classroom/${cls.class_id}`)}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#01a799] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  {/* Thin colored bar replaces the big gradient banner */}
                  <div className={`h-1.5 w-full ${accent.bar}`} />

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-semibold leading-snug text-gray-900">
                      {cls.class_name}
                    </h2>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${accent.badge}`}>
                        {cls.subject}
                      </span>
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        Semester {cls.semester}
                      </span>
                    </div>

                    <span className="mt-6 text-sm font-medium text-[#1B3C53] group-hover:underline">
                      Open class
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default GetClasses;