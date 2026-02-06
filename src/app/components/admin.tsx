import { useState, useRef } from "react";
import {
  GraduationCap,
  BookOpen,
  Users,
  UserCircle,
  TrendingUp,
  Calendar,
  Upload,
  CheckCircle,
  XCircle,
  Loader2,
  Bell,
  ArrowRight,
} from "lucide-react";

const stats = [
  {
    label: "Total Programs",
    value: "12",
    icon: GraduationCap,
    color: "bg-blue-500",
    trend: "+2 this year",
  },
  {
    label: "Active Courses",
    value: "156",
    icon: BookOpen,
    color: "bg-green-500",
    trend: "+18 this semester",
  },
  {
    label: "Enrolled Students",
    value: "3,847",
    icon: Users,
    color: "bg-purple-500",
    trend: "+342 this year",
  },
  {
    label: "Instructors",
    value: "89",
    icon: UserCircle,
    color: "bg-orange-500",
    trend: "+7 this year",
  },
];

const recentActivity = [
  {
    action: "New course offering",
    detail: "Data Structures and Algorithms - Spring 2026",
    time: "2 hours ago",
    type: "course",
  },
  {
    action: "Student enrollment",
    detail: "45 students enrolled in Machine Learning",
    time: "5 hours ago",
    type: "enrollment",
  },
  {
    action: "Attendance updated",
    detail: "Database Systems - Lecture 12",
    time: "1 day ago",
    type: "attendance",
  },
  {
    action: "New instructor added",
    detail: "Dr. Sarah Johnson - Computer Science",
    time: "2 days ago",
    type: "instructor",
  },
];

const upcomingEvents = [
  {
    title: "Spring Semester Begins",
    date: "Jan 20, 2026",
    category: "Academic",
  },
  {
    title: "Faculty Meeting",
    date: "Jan 22, 2026",
    category: "Meeting",
  },
  {
    title: "Registration Deadline",
    date: "Jan 25, 2026",
    category: "Deadline",
  },
  {
    title: "Workshop: AI in Education",
    date: "Jan 28, 2026",
    category: "Event",
  },
];

export function Overview() {
  const [status, setStatus] = useState("idle");
  const [count, setCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpload = async (file) => {
  setStatus("loading");

  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/calender", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error("Upload failed");
    }

    const data = await res.json();
    setCount(data.inserted || 0);
    setStatus("success");

    setTimeout(() => setStatus("idle"), 3000);
  } catch (err) {
    console.error(err);
    setStatus("error");
  }
};


  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleUpload(file);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case "course":
        return <BookOpen className="w-4 h-4 text-blue-600" />;
      case "enrollment":
        return <Users className="w-4 h-4 text-green-600" />;
      case "attendance":
        return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case "instructor":
        return <UserCircle className="w-4 h-4 text-orange-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-2">
              Dashboard Overview
            </h1>
            <p className="text-slate-600">
              Welcome to AcadStack. Here's a summary of your academic information.
            </p>
          </div>
          <div className="text-sm text-slate-500">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="p-6 bg-white rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-500 mb-1">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold text-slate-800 mb-3">
                      {stat.value}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{stat.trend}</span>
                    </div>
                  </div>
                  <div className={`${stat.color} p-3 rounded-xl shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <div className="lg:col-span-2 p-6 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-800">Recent Activity</h2>
              <button className="text-sm text-[#5D9E9C] hover:text-[#4a7d7b] font-medium flex items-center gap-1">
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="mt-1 p-2 bg-slate-100 rounded-lg">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800">{activity.action}</p>
                    <p className="text-sm text-slate-600 truncate">
                      {activity.detail}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events & Calendar Import */}
          <div className="space-y-6">
            {/* Calendar Import */}
            <div className="p-6 bg-white rounded-lg shadow-md">
              <h2 className="text-xl font-semibold text-slate-800 mb-4">
                Import Calendar
              </h2>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  e.target.files?.[0] && handleUpload(e.target.files[0])
                }
              />

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-all ${
                  isDragging
                    ? "border-[#5D9E9C] bg-teal-50"
                    : "border-slate-300 hover:border-[#5D9E9C] hover:bg-slate-50"
                }`}
              >
                {status === "idle" && (
                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <Upload className="w-10 h-10 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-1">
                        Drop calendar image here
                      </p>
                      <p className="text-xs text-slate-500 mb-3">or</p>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-[#5D9E9C] text-white rounded-lg hover:bg-[#4a7d7b] transition-colors text-sm font-medium"
                      >
                        Browse Files
                      </button>
                    </div>
                  </div>
                )}

                {status === "loading" && (
                  <div className="space-y-3">
                    <Loader2 className="w-10 h-10 text-[#5D9E9C] animate-spin mx-auto" />
                    <p className="text-sm text-slate-600">Processing calendar...</p>
                  </div>
                )}

                {status === "success" && (
                  <div className="space-y-3">
                    <CheckCircle className="w-10 h-10 text-green-600 mx-auto" />
                    <div>
                      <p className="text-sm font-medium text-green-600 mb-1">
                        Import Successful!
                      </p>
                      <p className="text-xs text-slate-600">
                        {count} events added to calendar
                      </p>
                    </div>
                  </div>
                )}

                {status === "error" && (
                  <div className="space-y-3">
                    <XCircle className="w-10 h-10 text-red-600 mx-auto" />
                    <div>
                      <p className="text-sm font-medium text-red-600 mb-1">
                        Import Failed
                      </p>
                      <p className="text-xs text-slate-600">
                        Please try again with a valid image
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="p-6 bg-white rounded-lg shadow-md">
              <h2 className="text-xl font-semibold text-slate-800 mb-4">
                Upcoming Events
              </h2>
              <div className="space-y-3">
                {upcomingEvents.map((event, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <Calendar className="w-5 h-5 text-[#5D9E9C] flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 text-sm">
                        {event.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500">{event.date}</span>
                        <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">
                          {event.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-6 bg-white rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button className="p-5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left group">
              <BookOpen className="w-7 h-7 text-blue-600 mb-3 group-hover:scale-110 transition-transform" />
              <p className="font-semibold text-slate-800">Add New Course</p>
              <p className="text-xs text-slate-600 mt-1">Create course offerings</p>
            </button>
            <button className="p-5 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left group">
              <Users className="w-7 h-7 text-green-600 mb-3 group-hover:scale-110 transition-transform" />
              <p className="font-semibold text-slate-800">Register Student</p>
              <p className="text-xs text-slate-600 mt-1">Enroll new students</p>
            </button>
            <button className="p-5 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left group">
              <UserCircle className="w-7 h-7 text-purple-600 mb-3 group-hover:scale-110 transition-transform" />
              <p className="font-semibold text-slate-800">Add Instructor</p>
              <p className="text-xs text-slate-600 mt-1">Manage faculty members</p>
            </button>
            <button className="p-5 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left group">
              <Calendar className="w-7 h-7 text-orange-600 mb-3 group-hover:scale-110 transition-transform" />
              <p className="font-semibold text-slate-800">Schedule Class</p>
              <p className="text-xs text-slate-600 mt-1">Set up class timings</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}