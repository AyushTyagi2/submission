"use client";
import { useState } from "react";
import { DashboardLayout } from "./dashboard-layout";
import { Overview } from "../../components/overview";
import  Courses  from "../../components/Instructor_courses";
import { Students } from "../../components/students";
import  Enrollments  from "../../components/instructors_enrollment";
import { Attendance } from "../../components/attendance";
import { Analytics } from "../../components/analytics";

type Page =
  | "overview"
  | "courses"
  | "students"
  | "enrollments"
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
        return <Overview />;
    
      case "courses":
        return <Courses />;
      case "students":
        return <Students />;
    
      case "enrollments":
        return <Enrollments />;
      case "attendance":
        return <Attendance />;
      case "analytics":
        return <Analytics />;
      default:
        return <Overview />;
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
