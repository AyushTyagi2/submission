"use client";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Card } from "./ui/card";
import { Plus, Search, Edit, Trash2, BookOpen, Filter, Award, Calendar, Building2 } from "lucide-react";
import { Badge } from "./ui/badge";

interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  type: string;
  semester: string | null;
  department: string | null;
  description: string | null;
}

function getStudentId() {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("studentId") || "2023-CS-001";
}

function getCurrentSemester() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  
  if (month >= 1 && month <= 5) return { semester: "Spring", year };
  if (month >= 6 && month <= 7) return { semester: "Summer", year };
  return { semester: "Fall", year };
}

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSemester, setFilterSemester] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState<Partial<Course>>({});
  
  const handleEnrollmentType = async (
    course: Course,
    enrollmentType: string
  ) => {
    try {
      const studentId = getStudentId();
      const { semester, year } = getCurrentSemester();
      
      // Map enrollment types to categories
      const categoryMap: { [key: string]: string } = {
        "credit": "Credit",
        "credit-minor": "Credit for Minor",
        "credit-concentration": "Credit for Concentration",
        "audit": "Audit"
      };

      const enrollmentData = {
        studentId,
        studentName: "John Doe", // You should get this from auth/session
        courseCode: course.code,
        courseName: course.name,
        semester,
        year,
        enrollmentDate: new Date().toISOString().split("T")[0],
        status: "Active",
        courseType: categoryMap[enrollmentType] || "Credit",
        credits: course.credits
      };

      // Store in localStorage to be picked up by Enrollments component
      const existingEnrollments = JSON.parse(
        localStorage.getItem("enrollments") || "[]"
      );
      
      const newEnrollment = {
        id: Date.now().toString(),
        ...enrollmentData
      };
      
      existingEnrollments.push(newEnrollment);
      localStorage.setItem("enrollments", JSON.stringify(existingEnrollments));

      // Trigger custom event so Enrollments component can update
      window.dispatchEvent(new CustomEvent("enrollmentAdded", { 
        detail: newEnrollment 
      }));

      // Also try API call
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: course.code,
          enrollmentType
        }),
      });

      if (res.ok) {
        const data = await res.json();
        console.log("Enrollment:", data);
      }

      alert(`Enrollment successful ✅\nCourse: ${course.code}\nType: ${categoryMap[enrollmentType]}`);
    } catch (err: any) {
      alert(err.message);
      console.error(err);
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (course.department && course.department.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === "all" || course.type === filterType;
    const matchesSemester =
      filterSemester === "all" || course.semester === filterSemester;
    return matchesSearch && matchesType && matchesSemester;
  });

  const handleAdd = () => {
    setEditingCourse(null);
    setFormData({});
    setDialogOpen(true);
  };
const loadCourses = async () => {
  try {
    const res = await fetch("/api/courses", { cache: "no-store" });
    const data = await res.json();
    setCourses(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error("Failed to load courses", err);
  }
};

useEffect(() => {
  loadCourses();
}, []);


  


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-green-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-2xl shadow-lg">
              <BookOpen className="size-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-800 tracking-tight">Courses</h1>
              <p className="text-slate-600 mt-1">Manage course catalog and offerings</p>
            </div>
          </div>
          
        </div>

        {/* Search and Filters */}
        <Card className="p-6 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <div className="relative">
<<<<<<< HEAD
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-black" />
                <Input
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-11 h-11 text-black border-slate-200 focus:border-green-500 focus:ring-green-500"
                />
=======
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
               <Input
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="
                  pl-10 
                  border-black 
                  text-black 
                  placeholder:text-black 
                  focus-visible:ring-0 
                  focus-visible:ring-offset-0
                "
              />

>>>>>>> f631460 (UI change)
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="size-5 text-slate-500" />
              <Select value={filterType} onValueChange={setFilterType}>
<<<<<<< HEAD
                <SelectTrigger className="h-11 border-slate-200 text-black">
                  <SelectValue placeholder="Course Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-black">All Types</SelectItem>
                  <SelectItem value="Mandatory" className="text-black">Mandatory</SelectItem>
                  <SelectItem value="Elective" className="text-black">Elective</SelectItem>
                </SelectContent>
=======
                <SelectTrigger className="h-11 border-black text-black data-[placeholder]:text-black">
                <SelectValue placeholder="Course Type" />
                </SelectTrigger>

                <SelectContent className="bg-white text-black">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Mandatory">Mandatory</SelectItem>
                <SelectItem value="Elective">Elective</SelectItem>
              </SelectContent>

>>>>>>> f631460 (UI change)
              </Select>
            </div>
            <div>
              <Select value={filterSemester} onValueChange={setFilterSemester}>
<<<<<<< HEAD
                <SelectTrigger className="h-11 border-slate-200 text-black">
                  <SelectValue placeholder="Semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-black">All Semesters</SelectItem>
                  <SelectItem value="Fall" className="text-black">Fall</SelectItem>
                  <SelectItem value="Spring" className="text-black">Spring</SelectItem>
                  <SelectItem value="Summer" className="text-black">Summer</SelectItem>
                </SelectContent>
=======
                <SelectTrigger className="h-11 border-black text-black data-[placeholder]:text-black">
                <SelectValue placeholder="Semester" />
                </SelectTrigger>

                <SelectContent className="bg-white text-black">
                <SelectItem value="all">All Semesters</SelectItem>
                <SelectItem value="Fall">Fall</SelectItem>
                <SelectItem value="Spring">Spring</SelectItem>
                <SelectItem value="Summer">Summer</SelectItem>
              </SelectContent>

>>>>>>> f631460 (UI change)
              </Select>
            </div>
          </div>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-slate-600 font-medium">
            Showing <span className="text-green-600 font-bold">{filteredCourses.length}</span> course{filteredCourses.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card 
              key={course.id} 
              className="group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg bg-white overflow-hidden hover:-translate-y-1"
            >
              <div className="p-6 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        {course.code}
                      </span>
                      <Badge
                        variant={course.type === "Mandatory" ? "default" : "secondary"}
                        className={
                          course.type === "Mandatory"
                            ? "bg-blue-100 text-blue-700 border-0"
                            : "bg-amber-100 text-amber-700 border-0"
                        }
                      >
                        {course.type}
                      </Badge>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 leading-tight group-hover:text-green-600 transition-colors">
                      {course.name}
                    </h3>
                  </div>
                </div>

                {/* Course Details */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3 text-slate-600">
                    <Award className="size-5 text-green-500" />
                    <span className="font-medium">{course.credits} Credits</span>
                  </div>
                  
                  {course.semester && (
                    <div className="flex items-center gap-3 text-slate-600">
                      <Calendar className="size-5 text-blue-500" />
                      <span className="font-medium">{course.semester} Semester</span>
                    </div>
                  )}
                  
                  {course.department && (
                    <div className="flex items-center gap-3 text-slate-600">
                      <Building2 className="size-5 text-purple-500" />
                      <span className="font-medium">{course.department}</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                {course.description && (
                  <p className="text-slate-600 text-sm line-clamp-2 pt-2 border-t border-slate-100">
                    {course.description}
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                  <Select onValueChange={(value) => handleEnrollmentType(course, value)} >
                    <SelectTrigger className="flex-1 h-10 bg-black border-slate-200 hover:border-green-500 transition-colors">
                      <SelectValue placeholder="Enroll" className="bg-black"/>
                    </SelectTrigger>
                    <SelectContent className="bg-black">
                      <SelectItem value="credit">Credit</SelectItem>
                      <SelectItem value="credit-minor">Credit + Minor</SelectItem>
                      <SelectItem value="credit-concentration">Credit + Concentration</SelectItem>
                      <SelectItem value="audit">Audit</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredCourses.length === 0 && (
          <div className="text-center py-16">
            <BookOpen className="size-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No courses found</h3>
            <p className="text-slate-500">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Add/Edit Dialog */}
        
        
      </div>
    </div>
  );
}