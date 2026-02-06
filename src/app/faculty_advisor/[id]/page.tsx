"use client";
import { useState } from "react";
import { DashboardLayout } from "./dashboard-layout";
import { Overview } from "../../components/overview";
import Courses  from "../../components/Instructor_courses";
import { Instructors } from "../../components/instructors";
import  Enrollments  from "../../components/adv_enrollment";
import { Attendance } from "../../components/attendance";
import { Analytics } from "../../components/analytics";
import CoursePage from "../../components/coursepage";

type Page =
  | "overview"
  | "courses" 
  | "instructors"
  | "enrollments"
  | "attendance"
  | "analytics"
  | "coursepage";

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
      case "coursepage":
        return <CoursePage />;
      case "courses":
        return <Courses />;
      case "instructors":
        return <Instructors />;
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
