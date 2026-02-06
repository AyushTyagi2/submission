// timetable.tsx
"use client";
import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

type TimetableGrid = Record<string, Record<string, string>>; // day -> timeslot -> subject

const timeSlots = ["8-9", "9-10", "10-11", "11-12", "12-1", "1-2", "2-3", "3-4"];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// Map a python time string "08:00 - 08:50" -> "8-9"
function pythonTimeToSlot(p: string): string | null {
  if (!p) return null;
  // extract starting hour
  const m = p.match(/^\s*(\d{1,2})\s*:\s*\d{2}/);
  if (!m) {
    // try fallback like "08:00 - 08:50"
    const m2 = p.match(/^\s*(\d{1,2})/);
    if (!m2) return null;
    const h = parseInt(m2[1], 10);
    return `${h}-${h + 1}`;
  }
  const h = parseInt(m[1], 10);
  return `${h}-${h + 1}`;
}

const TimetablePage = () => {
  const [timetableData, setTimetableData] = useState<TimetableGrid>(() => {
    // initial placeholder empty grid
    const init: TimetableGrid = {};
    for (const d of days) {
      init[d.toLowerCase()] = {};
      for (const t of timeSlots) init[d.toLowerCase()][t] = "";
    }
    return init;
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  
useEffect(() => {
  const courses = ["CS202", "CS204", "CS304"]; // dynamic later if needed
  const q = `courses=${encodeURIComponent(courses.join(","))}`;

  setLoading(true);

  fetch(`/api/tt?${q}`)
    .then(async (r) => {
      if (!r.ok) throw new Error("Failed to fetch timetable: " + r.statusText);
      return r.json();
    })
    .then((data) => {
      const newGrid: TimetableGrid = {};

      for (const d of days) {
        newGrid[d.toLowerCase()] = {};
        for (const ts of timeSlots) newGrid[d.toLowerCase()][ts] = "";
      }

      // Expected Python response:
      // { "Monday": { "08:00 - 08:50": "CS202", ... }, ... }
      for (const dayKey of Object.keys(data)) {
        const dayNorm = dayKey.toLowerCase();
        if (!(dayNorm in newGrid)) continue;

        const times = data[dayKey];
        for (const pythonTime of Object.keys(times)) {
          const subject = times[pythonTime];
          if (!subject) continue;

          const slot = pythonTimeToSlot(pythonTime);
          if (slot && slot in newGrid[dayNorm]) {
            newGrid[dayNorm][slot] = subject;
          }
        }
      }

      setTimetableData(newGrid);
      setErr(null);
    })
    .catch((e) => {
      console.error(e);
      setErr(e.message);
    })
    .finally(() => setLoading(false));
}, []);

  const getCardColor = (subject: string | undefined) => {
    if (!subject) return "bg-gray-50 border-gray-200";
    if (subject.toLowerCase().includes("break") || subject.toLowerCase().includes("lunch")) {
      return "bg-orange-50 border-orange-200";
    }
    if (subject.toLowerCase().includes("lab")) {
      return "bg-purple-50 border-purple-200";
    }
    return "bg-teal-50 border-teal-200";
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {loading && <div>Loading timetable...</div>}
          {err && <div className="text-red-600">Error: {err}</div>}
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="grid grid-cols-9 border-b bg-gray-50">
              <div className="p-4 font-semibold text-gray-700 border-r">Day/Time</div>
              {timeSlots.map((time) => (
                <div key={time} className="p-4 text-center font-semibold text-gray-700 border-r last:border-r-0">
                  <Clock className="w-4 h-4 inline mr-2" />
                  {time}
                </div>
              ))}
            </div>

            {days.map((day) => (
              <div key={day} className="grid grid-cols-9 border-b last:border-b-0">
                <div className="p-4 font-semibold text-gray-700 bg-gray-50 border-r flex items-center">
                  {day}
                </div>
                {timeSlots.map((time) => {
                  const subject = timetableData[day.toLowerCase()][time];
                  return (
                    <div key={`${day}-${time}`} className="p-2 border-r last:border-r-0">
                      {subject && (
                        <div className={`${getCardColor(subject)} rounded-lg p-3 h-full border-2 transition-all hover:shadow-md cursor-pointer`}>
                          <p className="text-sm font-medium text-gray-800 text-center">
                            {subject}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-4 items-center">
            <span className="text-sm font-medium text-gray-700">Legend:</span>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-teal-50 border-2 border-teal-200 rounded"></div>
              <span className="text-sm text-gray-600">Classes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-50 border-2 border-purple-200 rounded"></div>
              <span className="text-sm text-gray-600">Lab Sessions</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-50 border-2 border-orange-200 rounded"></div>
              <span className="text-sm text-gray-600">Break/Lunch</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimetablePage;
