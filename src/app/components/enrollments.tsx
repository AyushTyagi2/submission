"use client";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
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
import { Search, GraduationCap, Loader2 } from "lucide-react";

interface Enrollment {
  id: string;
  studentId: string;
  studentName: string;
  courseCode: string;
  courseName: string;
  semester: string;
  year: number; 
  enrollmentDate: string;
  status: string;
  grade?: string;
  credits?: number;
  courseType?: string;
  ltp?: string;
}

function getStudentId() {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("loginId") || null;
}

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSemester, setFilterSemester] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Enrollment>>({});

  const gradeToPoints: { [key: string]: number } = {
    'A': 10, 'A-': 9,
    'B': 8, 'B-': 7,
    'C': 6, 'C-': 5,
    'D': 4, 'E': 0,
    'F': 0
  };

  // Extract credits from course name format like (3-1-0-5-3)
  const extractCredits= (ltp: string): number => {
    if (!ltp) return 0;
    const parts = ltp.split('-');
    // Credits is the last number in the LTP format
    if (parts.length >= 5) {
      return parseFloat(parts[4]) || 0;
    }
    return 0;
  };


  const parseSemester = (acadSession: string): { year: number; semester: string } => {
    const [yearStr, semNum] = acadSession.split('-');
    const year = parseInt(yearStr);
    const semesterMap: { [key: string]: string } = {
      'I': 'Spring',
      'S': 'Summer',
      'III': 'Fall'
    };
    return {
      year,
      semester: semesterMap[semNum] || 'Spring'
    };
  };

  // Group enrollments by courseType
  const groupByCourseType = () => {
    const grouped: { [key: string]: { [semKey: string]: Enrollment[] } } = {};
    
    enrollments.forEach(enrollment => {
      const courseType = enrollment.courseType || "Credit";
      const semesterKey = `${enrollment.year}-${enrollment.semester}`;
      
      if (!grouped[courseType]) {
        grouped[courseType] = {};
      }
      if (!grouped[courseType][semesterKey]) {
        grouped[courseType][semesterKey] = [];
      }
      grouped[courseType][semesterKey].push(enrollment);
    });

    return grouped;
  };

  const filteredEnrollments = enrollments.filter((enrollment) => {
    const matchesSearch =
      enrollment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.courseName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || enrollment.status === filterStatus;
    const matchesSemester =
      filterSemester === "all" || enrollment.semester === filterSemester;
    return matchesSearch && matchesStatus && matchesSemester;
  });

  const handleEnrollmentType = (id: string, type: string) => {
    setEnrollments(enrollments.map(e => 
      e.id === id ? { ...e, status: type === 'Drop' ? 'Dropped' : 'Withdrawn' } : e
    ));
  };

  useEffect(() => {
    async function fetchEnrollments() {
      const studentId = getStudentId();
      if (!studentId) {
        setError("No student ID found. Please log in.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await fetch(`/api/enrollments?studentId=${studentId}`);
        
        if (!res.ok) {
          throw new Error(`Failed to fetch enrollments: ${res.statusText}`);
        }
        
        const data = await res.json();
        
        if (data.error) {
          throw new Error(data.error);
        }

        // Transform API data to match our Enrollment interface
        const transformedData: Enrollment[] = data.map((item: any) => {
          const { year, semester } = parseSemester(item.semester);
          return {
            id: item.id.toString(),
            studentId: item.studentId,
            studentName: item.studentName,
            courseCode: item.courseCode,
            courseName: item.courseName,
            semester,
            year,
            enrollmentDate: item.enrollmentDate,
            status: item.status || 'Active',
            grade: item.grade,
            courseType: 'Credit', 
            credits: extractCredits(item.ltp)            
          };
        });

        setEnrollments(transformedData);
        setError(null);
      } catch (err: any) {
        console.error("Failed to load enrollments", err);
        setError(err.message || "Failed to load enrollments");
      } finally {
        setLoading(false);
      }
    }

    fetchEnrollments();

    // Listen for enrollment events from Courses component
    const handleEnrollmentAdded = (event: Event) => {
      const customEvent = event as CustomEvent;
      setEnrollments(prev => [...prev, customEvent.detail]);
    };

    window.addEventListener('enrollmentAdded', handleEnrollmentAdded);

    return () => {
      window.removeEventListener('enrollmentAdded', handleEnrollmentAdded);
    };
  }, []);

  const handleSave = () => {
    const newEnrollment: Enrollment = {
      id: Date.now().toString(),
      studentId: formData.studentId || "",
      studentName: formData.studentName || "",
      courseCode: formData.courseCode || "",
      courseName: formData.courseName || "",
      semester: formData.semester || "",
      year: formData.year || new Date().getFullYear(),
      enrollmentDate:
        formData.enrollmentDate || new Date().toISOString().split("T")[0],
      status: formData.status || "Active",
      grade: formData.grade,
      courseType: formData.courseType || "Credit",
      credits: formData.credits || 0,
    };
    setEnrollments([...enrollments, newEnrollment]);
    setDialogOpen(false);
  };

  const groupedByCourseType = groupByCourseType();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <Loader2 className="size-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-600 text-lg">Loading your academic records...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Card className="p-8 max-w-md">
          <div className="text-center">
            <div className="bg-red-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <span className="text-red-600 text-2xl">⚠️</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Error Loading Data</h2>
            <p className="text-slate-600 mb-4">{error}</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-slate-50 p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-indigo-600 p-3 rounded-lg">
            <GraduationCap className="size-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Academics</h1>
            <p className="text-slate-600 mt-1">Academic Transcript - All Course Types</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-black" />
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

          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="border-black text-black data-[placeholder]:text-black">
            <SelectValue placeholder="All Status" />
            </SelectTrigger>

           <SelectContent className="bg-black text-white">
             <SelectItem value="all">All Status</SelectItem>
             <SelectItem value="Active">Active</SelectItem>
             <SelectItem value="Completed">Completed</SelectItem>
             <SelectItem value="Dropped">Dropped</SelectItem>
           </SelectContent>
          </Select>

          <Select value={filterSemester} onValueChange={setFilterSemester}>
            <SelectTrigger className="border-black text-black data-[placeholder]:text-black">
              <SelectValue placeholder="All Semesters" />
            </SelectTrigger>
            <SelectContent className="bg-black text-white">
              <SelectItem value="all">All Semesters</SelectItem>
              <SelectItem value="Spring">Spring</SelectItem>
              <SelectItem value="Fall">Fall</SelectItem>
              <SelectItem value="Summer">Summer</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>


      {enrollments.length === 0 && (
        <Card className="p-12 text-center">
          <GraduationCap className="size-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No Enrollments Found</h3>
          <p className="text-slate-600">You don't have any course enrollments yet.</p>
        </Card>
      )}

      {/* Course Type Groups */}
      {Object.entries(groupedByCourseType).map(([courseType, semesterData]) => {
        let cumulativeCredits = 0;
        let cumulativePoints = 0;

        const sortedSemesters = Object.entries(semesterData).sort((a, b) => {
          const [yearA, semA] = a[0].split('-');
          const [yearB, semB] = b[0].split('-');
          if (yearA !== yearB) return parseInt(yearA) - parseInt(yearB);
          const semOrder: { [key: string]: number } = { 'Spring': 1, 'Summer': 2, 'Fall': 3 };
          return (semOrder[semA] || 0) - (semOrder[semB] || 0);
        });

        return (
          <div key={courseType} className="space-y-6">
            {/* Course Type Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg p-4 shadow-lg">
              <h2 className="text-2xl font-bold">{courseType}</h2>
            </div>

            {/* Semester Tables for this Course Type */}
            {sortedSemesters.map(([semesterKey, semesterEnrollments]) => {
              const [year, semester] = semesterKey.split('-');
              const semesterNum = semester === 'Spring' ? 'I' : semester === 'Summer' ? 'II' : 'III';
              
              const completedEnrollments = semesterEnrollments.filter(e => e.status === 'Completed');
              const semesterCredits = completedEnrollments.reduce((sum, e) => sum + extractCredits(e.courseName), 0);
              
              let semesterPoints = 0;
              completedEnrollments.forEach(e => {
                if (e.grade) {
                  const credits = extractCredits(e.courseName);
                  semesterPoints += (gradeToPoints[e.grade] || 0) * credits;
                }
              });
              
              const sgpa = semesterCredits > 0 ? (semesterPoints / semesterCredits).toFixed(2) : '0.00';
              
              cumulativeCredits += semesterCredits;
              cumulativePoints += semesterPoints;
              const cgpa = cumulativeCredits > 0 ? (cumulativePoints / cumulativeCredits).toFixed(2) : '0.00';

              return (
                <Card key={semesterKey} className="border border-slate-300 shadow-sm overflow-hidden">
                  {/* Semester Header */}
                  <div className="bg-slate-900 text-white px-6 py-3 text-sm font-medium">
                    Academic session: {year}-{semesterNum} | SGPA: {sgpa} | Credits registered: {semesterCredits} | Earned Credits: {semesterCredits} | Cumul. Earned Credits: {cumulativeCredits} | CGPA: {cgpa}
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-100 hover:bg-slate-100">
                          <TableHead className="text-slate-900 font-semibold text-center w-12">#</TableHead>
                          <TableHead className="text-slate-900 font-semibold">Course</TableHead>
                          <TableHead className="text-slate-900 font-semibold text-center">Type</TableHead>
                          <TableHead className="text-slate-900 font-semibold text-center">Status</TableHead>
                          <TableHead className="text-slate-900 font-semibold text-center">Category</TableHead>
                          <TableHead className="text-slate-900 font-semibold text-center">Grade</TableHead>
                          <TableHead className="text-slate-900 font-semibold text-center">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {semesterEnrollments.map((enrollment, idx) => (
                          <TableRow 
                            key={enrollment.id} 
                            className={idx % 2 === 0 ? 'bg-white hover:bg-slate-50' : 'bg-slate-50 hover:bg-slate-100'}
                          >
                            <TableCell className="text-center font-medium text-slate-900">
                              {idx + 1}
                            </TableCell>
                            <TableCell className="text-slate-900">
                              <div className="font-medium">{enrollment.courseCode} - {enrollment.courseName}</div>
                              <div className="text-xs text-slate-500">({enrollment.status})</div>
                            </TableCell>
                            <TableCell className="text-center text-slate-900">
                              {enrollment.courseType || 'Credit'}
                            </TableCell>
                            <TableCell className="text-center text-slate-900">
                              Enrolled
                            </TableCell>
                            <TableCell className="text-center text-slate-900 font-medium">
                              {enrollment.courseCode?.substring(0, 2) || 'GR'}
                            </TableCell>
                            <TableCell className="text-center font-semibold text-slate-900">
                              {enrollment.grade || '-'}
                            </TableCell>
                            <TableCell className="text-center">
                              {enrollment.status === 'ACTIVE' && (
                                <Select onValueChange={(value) => handleEnrollmentType(enrollment.id, value)}>
                                <SelectTrigger className="w-28 h-8 text-xs border-slate-300 bg-black">
                                  <SelectValue placeholder="Action" />
                                </SelectTrigger>

                                <SelectContent position="popper" className="z-50 bg-black">
                                  <SelectItem value="Drop">Drop</SelectItem>
                                  <SelectItem value="Withdraw">Withdraw</SelectItem>
                                </SelectContent>
                              </Select>

                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </Card>
              );
            })}
          </div>
        );
      })}

      {/* Add Enrollment Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Enrollment</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="studentId">Student ID</Label>
              <Input
                id="studentId"
                value={formData.studentId || ""}
                onChange={(e) =>
                  setFormData({ ...formData, studentId: e.target.value })
                }
                placeholder="e.g., 2024-CS-001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="studentName">Student Name</Label>
              <Input
                id="studentName"
                value={formData.studentName || ""}
                onChange={(e) =>
                  setFormData({ ...formData, studentName: e.target.value })
                }
                placeholder="e.g., John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="courseCode">Course Code</Label>
              <Input
                id="courseCode"
                value={formData.courseCode || ""}
                onChange={(e) =>
                  setFormData({ ...formData, courseCode: e.target.value })
                }
                placeholder="e.g., CS101"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="courseName">Course Name</Label>
              <Input
                id="courseName"
                value={formData.courseName || ""}
                onChange={(e) =>
                  setFormData({ ...formData, courseName: e.target.value })
                }
                placeholder="e.g., Introduction to Programming"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="semester">Semester</Label>
              <Select
                value={formData.semester}
                onValueChange={(value) =>
                  setFormData({ ...formData, semester: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Spring">Spring</SelectItem>
                  <SelectItem value="Fall">Fall</SelectItem>
                  <SelectItem value="Summer">Summer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                value={formData.year || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    year: parseInt(e.target.value) || 2026,
                  })
                }
                placeholder="2026"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="courseType">Course Type</Label>
              <Select
                value={formData.courseType}
                onValueChange={(value) =>
                  setFormData({ ...formData, courseType: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Credit">Credit</SelectItem>
                  <SelectItem value="Credit for Minor">Credit for Minor</SelectItem>
                  <SelectItem value="Credit for Concentration">Credit for Concentration</SelectItem>
                  <SelectItem value="Audit">Audit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <Select
                value={formData.grade}
                onValueChange={(value) =>
                  setFormData({ ...formData, grade: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A</SelectItem>
                  <SelectItem value="A-">A-</SelectItem>
                  <SelectItem value="B">B</SelectItem>
                  <SelectItem value="B-">B-</SelectItem>
                  <SelectItem value="C">C</SelectItem>
                  <SelectItem value="C-">C-</SelectItem>
                  <SelectItem value="D">D</SelectItem>
                  <SelectItem value="E">E</SelectItem>
                  <SelectItem value="F">F</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Dropped">Dropped</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}