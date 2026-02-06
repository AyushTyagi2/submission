"use client";

import { useEffect, useState, useMemo } from "react";
import { 
  BookOpen, 
  AlertCircle, 
  Loader2, 
  Check, 
  X, 
  Calendar, 
  Clock, 
  User, 
  Hash,
  Search,
  ArrowUpDown,
  Filter,
  CheckSquare,
  Square
} from "lucide-react";
import { Button } from "./ui/button"; 
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface Enrollment {
  enrollmentId: string;
  studentId: string;
  studentName: string;
  courseCode: string;
  courseName: string;
  semester: string;
  enrollmentDate: string;
  enrollmentType: string;
  status: string;
}

export default function CoursePage() {
  const [course, setCourse] = useState<{ code: string; name: string } | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  // --- Search, Sort, Filter ---
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("date-desc");
  const [filterStatus, setFilterStatus] = useState("all");

  // --- NEW: Selection State ---
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const code = sessionStorage.getItem("currentCourseCode");
    const name = sessionStorage.getItem("currentCourseName");
    const instructorId = sessionStorage.getItem("loginId");

    if (code && name) {
      setCourse({ code, name });
      if (instructorId) {
        fetchCourseEnrollments(instructorId, code);
      }
    } else {
      setLoading(false);
    }
  }, []);

  async function fetchCourseEnrollments(instructorId: string, currentCourseCode: string) {
    try {
      setLoading(true);
      const res = await fetch(`/api/instructor_enroll?instructorId=${instructorId}`);
      if (!res.ok) throw new Error("Failed to fetch enrollments");
      const data = await res.json();
      
      if (Array.isArray(data)) {
        const courseSpecificEnrollments = data.filter(
          (item: Enrollment) => item.courseCode === currentCourseCode
        );
        setEnrollments(courseSpecificEnrollments);
      }
    } catch (err) {
      console.error("Error loading enrollments:", err);
    } finally {
      setLoading(false);
    }
  }

  // --- Client-Side Search, Sort, & Filter Logic ---
  const filteredAndSortedEnrollments = useMemo(() => {
    let result = [...enrollments];

    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(
        (e) =>
          e.studentName.toLowerCase().includes(lowerTerm) ||
          e.studentId.toLowerCase().includes(lowerTerm)
      );
    }

    if (filterStatus !== "all") {
      if (filterStatus === "enrolled") {
         result = result.filter(e => e.status === "Regular" || e.status === "APPROVED");
      } else if (filterStatus === "pending") {
         result = result.filter(e => e.enrollmentType === "FADVAPPROVAL");
      }
    }

    result.sort((a, b) => {
      switch (sortOption) {
        case "name-asc": return a.studentName.localeCompare(b.studentName);
        case "name-desc": return b.studentName.localeCompare(a.studentName);
        case "date-asc": return new Date(a.enrollmentDate).getTime() - new Date(b.enrollmentDate).getTime();
        case "date-desc": default: return new Date(b.enrollmentDate).getTime() - new Date(a.enrollmentDate).getTime();
      }
    });

    return result;
  }, [enrollments, searchTerm, sortOption, filterStatus]);

  // --- Selection Logic ---

  // Select/Deselect all visible items
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredAndSortedEnrollments.length && filteredAndSortedEnrollments.length > 0) {
      setSelectedIds(new Set()); // Deselect all
    } else {
      const allIds = new Set(filteredAndSortedEnrollments.map(e => e.enrollmentId));
      setSelectedIds(allIds); // Select all visible
    }
  };

  // Toggle single item
  const toggleSelectOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  // --- Action Logic ---

  // Single Action
  const handleAction = async (enrollmentId: string, action: 'accept' | 'reject') => {
    setProcessingIds(prev => new Set(prev).add(enrollmentId));
    try {
      const response = await fetch(`/api/instructor_enroll/${enrollmentId}/${action}`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error(`Failed to ${action}`);
      
      setEnrollments(prev => prev.filter(e => e.enrollmentId !== enrollmentId));
      setSelectedIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(enrollmentId);
        return newSet;
      });
    } catch (err) {
      console.error(err);
      alert(`Error: ${err instanceof Error ? err.message : "Action failed"}`);
    } finally {
      setProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(enrollmentId);
        return newSet;
      });
    }
  };

  // Bulk Action
  const handleBulkAction = async (action: 'accept' | 'reject') => {
    if (selectedIds.size === 0) return;

    // Add all selected to processing
    setProcessingIds(prev => new Set([...prev, ...selectedIds]));

    try {
      // Create an array of fetch promises
      const promises = Array.from(selectedIds).map(id => 
        fetch(`/api/instructor_enroll/${id}/${action}`, { method: 'POST' })
          .then(res => {
            if (!res.ok) throw new Error(`Failed to ${action} ${id}`);
            return id;
          })
      );

      // Wait for all to finish (or fail)
      const results = await Promise.allSettled(promises);

      // Identify successful IDs to remove them from UI
      const successfulIds = new Set<string>();
      results.forEach(result => {
        if (result.status === 'fulfilled') {
          successfulIds.add(result.value);
        }
      });

      // Update State
      setEnrollments(prev => prev.filter(e => !successfulIds.has(e.enrollmentId)));
      setSelectedIds(new Set()); // Clear selection
      
    } catch (err) {
      console.error("Bulk action error", err);
    } finally {
      // Clear processing IDs
      setProcessingIds(new Set());
    }
  };


  // --- Render ---

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="size-8 animate-spin text-[#5D9E9C]" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-slate-500">
        <AlertCircle className="size-12 mb-4 text-slate-300" />
        <p className="text-lg font-medium">No course selected</p>
      </div>
    );
  }

  const isAllSelected = filteredAndSortedEnrollments.length > 0 && selectedIds.size === filteredAndSortedEnrollments.length;
  const isBulkProcessing = selectedIds.size > 0 && Array.from(selectedIds).some(id => processingIds.has(id));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Course Header */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-[#5D9E9C] p-4 rounded-lg shadow-sm">
              <BookOpen className="size-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                  {course.code}
                </h1>
                <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-medium border border-indigo-200">
                  {enrollments.length} Requests
                </span>
              </div>
              <p className="text-slate-600 font-medium">{course.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar: Search, Sort, Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <Input 
            placeholder="Search by student name or entry number..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white border-slate-200"
            style={{ color: '#000000' }}
          />
        </div>

        <div className="flex gap-2">
          <Select value={sortOption} onValueChange={setSortOption}>
            <SelectTrigger className="w-[180px] bg-white border-slate-200" style={{ color: '#000000' }}>
              <ArrowUpDown className="size-4 mr-2 text-slate-400" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="bg-white" style={{ color: '#000000' }}>
              <SelectItem value="date-desc">Newest First</SelectItem>
              <SelectItem value="date-asc">Oldest First</SelectItem>
              <SelectItem value="name-asc">Name (A-Z)</SelectItem>
              <SelectItem value="name-desc">Name (Z-A)</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger style={{ color: '#000000' }} className="w-[180px] bg-white border-slate-200">
              <Filter className="size-4 mr-2 text-slate-400" />
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent style={{ color: '#000000' }} className="bg-white">
              <SelectItem value="all">All Requests</SelectItem>
              <SelectItem value="pending">Pending Only</SelectItem>
              <SelectItem value="enrolled">Enrolled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bulk Actions Bar (Only visible when selections exist) */}
      {selectedIds.size > 0 && (
        <div className="bg-slate-800 text-white rounded-lg p-3 flex items-center justify-between shadow-lg animate-in slide-in-from-bottom-2 fade-in">
          <div className="flex items-center gap-3 px-2">
            <CheckSquare className="size-5 text-[#5D9E9C]" />
            <span className="font-medium">{selectedIds.size} student{selectedIds.size !== 1 && 's'} selected</span>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              size="sm" 
              onClick={() => handleBulkAction('accept')}
              disabled={isBulkProcessing}
              className="bg-green-600 hover:bg-green-700 text-white border-none"
            >
              {isBulkProcessing ? <Loader2 className="size-4 animate-spin mr-2"/> : <Check className="size-4 mr-2"/>}
              Approve All
            </Button>
            <Button 
              size="sm" 
              variant="destructive"
              onClick={() => handleBulkAction('reject')}
              disabled={isBulkProcessing}
              className="bg-red-600 hover:bg-red-700 text-white border-none"
            >
              {isBulkProcessing ? <Loader2 className="size-4 animate-spin mr-2"/> : <X className="size-4 mr-2"/>}
              Reject All
            </Button>
          </div>
        </div>
      )}

      {/* Enrollments Table */}
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {/* Checkbox Header */}
                <th className="px-6 py-4 w-[50px]">
                  <div className="flex items-center">
                    <button 
                      onClick={toggleSelectAll}
                      className="text-slate-500 hover:text-slate-700 focus:outline-none"
                    >
                      {isAllSelected ? (
                        <CheckSquare className="size-5 text-[#5D9E9C]" />
                      ) : (
                        <Square className="size-5" />
                      )}
                    </button>
                  </div>
                </th>
                <th className="px-6 py-4 font-semibold text-slate-700 w-[30%]">Student Name</th>
                <th className="px-6 py-4 font-semibold text-slate-700 w-[20%]">Entry Number</th>
                <th className="px-6 py-4 font-semibold text-slate-700 w-[30%]">Date Enrolled</th>
                <th className="px-6 py-4 font-semibold text-slate-700 text-right w-[20%]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredAndSortedEnrollments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <div className="bg-slate-100 p-3 rounded-full">
                        {searchTerm ? <Search className="size-6 text-slate-400" /> : <Check className="size-6 text-green-500" />}
                      </div>
                      <p className="font-medium text-slate-900">
                        {searchTerm ? "No results found" : "No pending enrollments"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAndSortedEnrollments.map((enrollment) => {
                  const isProcessing = processingIds.has(enrollment.enrollmentId);
                  const isSelected = selectedIds.has(enrollment.enrollmentId);
                  
                  return (
                    <tr 
                      key={enrollment.enrollmentId} 
                      className={`group transition-colors ${isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/80'}`}
                    >
                      {/* Checkbox Cell */}
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => toggleSelectOne(enrollment.enrollmentId)}
                          className="flex items-center text-slate-500 hover:text-slate-700 focus:outline-none"
                        >
                          {isSelected ? (
                            <CheckSquare className="size-5 text-[#5D9E9C]" />
                          ) : (
                            <Square className="size-5" />
                          )}
                        </button>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-slate-100 p-2 rounded-full border border-slate-200">
                            <User className="size-4 text-slate-600" />
                          </div>
                          <span className="font-medium text-slate-900">{enrollment.studentName}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Hash className="size-3" />
                          <span className="font-mono bg-slate-50 px-2 py-0.5 rounded text-xs border border-slate-200 text-slate-600">
                            {enrollment.studentId}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1 text-slate-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="size-3" />
                            <span>
                              {new Date(enrollment.enrollmentDate).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleAction(enrollment.enrollmentId, 'accept')}
                            disabled={isProcessing}
                            className="bg-green-600 hover:bg-green-700 text-white shadow-sm h-8 w-8 p-0 rounded-full transition-all hover:scale-105"
                            title="Approve"
                          >
                            {isProcessing ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />}
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAction(enrollment.enrollmentId, 'reject')}
                            disabled={isProcessing}
                            className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 h-8 w-8 p-0 rounded-full hover:border-red-300 transition-all hover:scale-105"
                            title="Reject"
                          >
                            {isProcessing ? <Loader2 className="size-3 animate-spin" /> : <X className="size-3" />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}