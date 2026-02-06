"use client";
import { useState } from "react";
import { DashboardLayout } from "./dashboard-layout";
import { Student } from "../../components/student";
import  Courses  from "../../components/student_courses";
import  Enrollments  from "../../components/enrollments";
import { Attendance } from "../../components/attendance";
import { Analytics } from "../../components/analytics";
import TimetablePage from "../../components/timetable";
import { Students } from "../../components/students";
type Page =
  | "overview"
  | "courses" 
  | "enrollments"
  | "TimeTable"
  | "attendance"
  | "analytics";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>("overview");

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentPage("overview");
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "overview":
        return <Student />;
      case "courses":
        return <Courses />;

      case "enrollments":
        return <Enrollments />;
      case "attendance":
        return <Attendance />;
      case "analytics":
        return <Analytics />;
      case "TimeTable":
        return <TimetablePage/>;
      default:
        return <Students />;
    }
  };



  return (
    <DashboardLayout
      currentPage={currentPage}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    >
      {renderPage()}
    </DashboardLayout>
  );
}
