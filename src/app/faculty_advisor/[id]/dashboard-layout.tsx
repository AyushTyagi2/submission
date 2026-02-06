"use client";
import { ReactNode, useState, useEffect } from "react";
import {
  GraduationCap,
  BookOpen,
  Users,
  UserCircle,
  ClipboardList,
  CheckSquare,
  BarChart3,
  LogOut,
  Menu,
  X,
  Home,
  ChevronDown,
  ChevronRight,
  Loader2
} from "lucide-react";
import { Button } from "../../components/ui/button";

interface DashboardLayoutProps {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

const baseNavItems = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "instructors", label: "Instructors", icon: UserCircle },
  { id: "enrollments", label: "Enrollments", icon: ClipboardList },
  { id: "attendance", label: "Attendance", icon: CheckSquare },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

interface CourseSummary {
  code: string;
  name: string;
}

export function DashboardLayout({
  children,
  currentPage,
  onNavigate,
  onLogout,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // State for dynamic courses
  const [instructorCourses, setInstructorCourses] = useState<CourseSummary[]>([]);
  const [enrollmentsExpanded, setEnrollmentsExpanded] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  
  // Track the currently selected course code locally to highlight it in the menu
  const [selectedCourseCode, setSelectedCourseCode] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCourses() {
      if (typeof window === "undefined") return;
      const instructorId = sessionStorage.getItem("loginId");
      
      // If we are refreshing the page and already on "coursepage", try to recover the active course
      const cachedCourse = sessionStorage.getItem("currentCourseCode");
      if (cachedCourse) setSelectedCourseCode(cachedCourse);

      if (!instructorId) return;

      try {
        setLoadingCourses(true);
        const res = await fetch(`/api/instructor_enroll?instructorId=${instructorId}`);
        
        if (!res.ok) throw new Error("Failed to fetch");
        
        const data = await res.json();
        
        if (data.error) throw new Error(data.error);

        const uniqueMap = new Map();
        data.forEach((item: any) => {
          if (!uniqueMap.has(item.courseCode)) {
            uniqueMap.set(item.courseCode, {
              code: item.courseCode,
              name: item.courseName
            });
          }
        });

        setInstructorCourses(Array.from(uniqueMap.values()));
      } catch (err) {
        console.error("Failed to load navigation courses", err);
      } finally {
        setLoadingCourses(false);
      }
    }

    fetchCourses();
  }, []);

  const handleCourseClick = (course: CourseSummary) => {
    // 1. Save to session so the CoursePage knows what to load
    sessionStorage.setItem("currentCourseCode", course.code);
    sessionStorage.setItem("currentCourseName", course.name);
    
    // 2. Update local state for highlighting
    setSelectedCourseCode(course.code);

    // 3. Navigate to the generic 'coursepage'
    onNavigate("coursepage");
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="px-4 lg:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="bg-[#5D9E9C] p-2 rounded-lg">
                <GraduationCap className="size-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl text-slate-800">AcadStack</h1>
                <p className="text-xs text-slate-500">Academic Management System</p>
              </div>
            </div>
          </div>
          <Button
            onClick={onLogout}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 text-slate-600 hover:text-red-600"
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200
            transform transition-transform duration-200 ease-in-out lg:transform-none
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          `}
        >
          <nav className="p-4 space-y-1 mt-16 lg:mt-0">
            {baseNavItems.map((item) => {
              const Icon = item.icon;
              // Active if it matches ID, OR if it's "enrollments" and we are on "coursepage"
              const isSectionActive = currentPage === item.id || (item.id === 'enrollments' && currentPage === 'coursepage');
              
              if (item.id === "enrollments") {
                return (
                  <div key={item.id} className="space-y-1">
                    <button
                      onClick={() => setEnrollmentsExpanded(!enrollmentsExpanded)}
                      className={`
                        w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all
                        ${isSectionActive ? "bg-slate-100 text-[#5D9E9C] font-medium" : "text-slate-700 hover:bg-slate-100"}
                      `}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="size-5 flex-shrink-0" />
                        <span className="font-medium">{item.label}</span>
                      </div>
                      {enrollmentsExpanded ? (
                        <ChevronDown className="size-4 opacity-50" />
                      ) : (
                        <ChevronRight className="size-4 opacity-50" />
                      )}
                    </button>

                    {/* Sub-list for Courses */}
                    {enrollmentsExpanded && (
                      <div className="ml-4 pl-4 border-l-2 border-slate-100 space-y-1">
                        {loadingCourses ? (
                          <div className="flex items-center gap-2 px-4 py-2 text-xs text-slate-400">
                             <Loader2 className="size-3 animate-spin" /> Loading...
                          </div>
                        ) : instructorCourses.length > 0 ? (
                          instructorCourses.map((course) => {
                            // Highlight if we are on "coursepage" AND this is the selected code
                            const isCourseActive = currentPage === "coursepage" && selectedCourseCode === course.code;
                            
                            return (
                              <button
                                key={course.code}
                                onClick={() => handleCourseClick(course)}
                                className={`
                                  w-full text-left px-4 py-2 rounded-md text-sm transition-colors truncate
                                  ${isCourseActive 
                                    ? "bg-[#5D9E9C]/10 text-[#5D9E9C] font-medium" 
                                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"}
                                `}
                                title={course.name}
                              >
                                {course.code}
                              </button>
                            );
                          })
                        ) : (
                          <div className="px-4 py-2 text-xs text-slate-400 italic">
                            No courses found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setSidebarOpen(false);
                    // Clear course selection if navigating away
                    setSelectedCourseCode(null);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                    ${
                      currentPage === item.id
                        ? "bg-[#5D9E9C] text-white shadow-md"
                        : "text-slate-700 hover:bg-slate-100"
                    }
                  `}
                >
                  <Icon className="size-5 flex-shrink-0" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}