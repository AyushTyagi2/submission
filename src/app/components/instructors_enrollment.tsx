"use client";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Search, GraduationCap, Loader2, Check, X, Calendar, User, BookOpen } from "lucide-react";

interface Enrollment {
  id: string;
  studentId: string;
  studentName: string;
  courseCode: string;
  courseName: string;
  semester: string;
  enrollmentDate: string;
  enrollmentType: string;
  status: string;
}

function getInstructorId() {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("loginId");
}

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function fetchEnrollments() {
      const instructorId = getInstructorId();

      if (!instructorId) {
        setError("No instructor ID found. Please log in.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const res = await fetch(
          `/api/instructor_enroll?instructorId=${instructorId}`
        );

        if (!res.ok) {
          throw new Error(`Failed to fetch enrollments: ${res.statusText}`);
        }

        const data = await res.json();

        if (data.error) {
          throw new Error(data.error);
        }

        const transformedData: Enrollment[] = data.map((item: any) => ({
          id: item.enrollmentId.toString(),
          studentId: item.studentId,
          studentName: item.studentName,
          courseCode: item.courseCode,
          courseName: item.courseName,
          semester: item.semester,
          enrollmentDate: item.enrollmentDate,
          enrollmentType: item.enrollmentType,
          enrollmentId:item.enrollmentId,
          status: item.status,
        }));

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
  }, []);

  const handleApprove = async (enrollmentId: string) => {
    setProcessingIds(prev => new Set(prev).add(enrollmentId));
    
    try {
      const response = await fetch(`/api/instructor_enroll/${enrollmentId}/accept`, { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to approve enrollment');
      }
      
      // Update the UI with the new status
      setEnrollments(prev => 
        prev.map(e => 
          e.id === enrollmentId 
            ? { ...e, enrollmentType: 'FADVAPPROVAL', status: 'FADVAPPROVAL' } 
            : e
        )
      );

      // Optional: Show success message
      console.log('Enrollment approved successfully');
    } catch (err: any) {
      console.error('Failed to approve enrollment', err);
      alert(err.message || 'Failed to approve enrollment');
    } finally {
      setProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(enrollmentId);
        return newSet;
      });
    }
  };

  const handleReject = async (enrollmentId: string) => {
    setProcessingIds(prev => new Set(prev).add(enrollmentId));
    
    try {
      const response = await fetch(`/api/instructor_enroll/${enrollmentId}/reject`, { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reject enrollment');
      }
      
      // Update the UI with the new status
      setEnrollments(prev => 
        prev.map(e => 
          e.id === enrollmentId 
            ? { ...e, enrollmentType: 'REJECTED', status: 'REJECTED' } 
            : e
        )
      );

      // Optional: Show success message
      console.log('Enrollment rejected successfully');
    } catch (err: any) {
      console.error('Failed to reject enrollment', err);
      alert(err.message || 'Failed to reject enrollment');
    } finally {
      setProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(enrollmentId);
        return newSet;
      });
    }
  };

  const filteredEnrollments = enrollments.filter((enrollment) => {
    const matchesSearch =
      enrollment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.courseName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || enrollment.enrollmentType === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <Loader2 className="size-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-600 text-lg">Loading enrollment requests...</p>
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
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-600 p-3 rounded-lg">
              <GraduationCap className="size-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Enrollment Approvals</h1>
              <p className="text-slate-600 mt-1">Review and approve student enrollment requests</p>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <Input
                  placeholder="Search students or courses..."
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
              <SelectTrigger className="h-11 border-black text-black data-[placeholder]:text-black">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="INSAPPROVAL">Pending Approval</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-blue-600 text-sm font-medium">Total Requests</p>
              <p className="text-2xl font-bold text-blue-900">{enrollments.length}</p>
            </div>
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
              <p className="text-amber-600 text-sm font-medium">Pending</p>
              <p className="text-2xl font-bold text-amber-900">
                {enrollments.filter(e => e.enrollmentType === 'INSAPPROVAL').length}
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-green-600 text-sm font-medium">Approved</p>
              <p className="text-2xl font-bold text-green-900">
                {enrollments.filter(e => e.enrollmentType === 'FADVAPPROVAL').length}
              </p>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredEnrollments.length === 0 && (
          <Card className="p-12 text-center">
            <GraduationCap className="size-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No Enrollment Requests</h3>
            <p className="text-slate-600">
              {searchTerm || filterStatus !== 'all' 
                ? 'No requests match your search criteria.' 
                : 'You don\'t have any pending enrollment requests.'}
            </p>
          </Card>
        )}

        {/* Enrollment Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredEnrollments.map((enrollment) => {
            const isProcessing = processingIds.has(enrollment.id);
            const isPending = enrollment.enrollmentType === 'INSAPPROVAL';
            const isApproved = enrollment.enrollmentType === 'FADVAPPROVAL';
            const isRejected = enrollment.enrollmentType === 'REJECTED';

            return (
              <Card 
                key={enrollment.id} 
                className={`overflow-hidden transition-all hover:shadow-lg ${
                  isApproved ? 'border-green-200 bg-green-50' : 
                  isRejected ? 'border-red-200 bg-red-50' : 
                  'border-slate-200'
                }`}
              >
                <CardHeader className={`pb-3 ${
                  isApproved ? 'bg-green-100' : 
                  isRejected ? 'bg-red-100' : 
                  'bg-slate-50'
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-bold text-slate-900 mb-1">
                        {enrollment.courseCode}
                      </CardTitle>
                      <p className="text-sm text-slate-600">{enrollment.courseName}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      isApproved ? 'bg-green-200 text-green-800' :
                      isRejected ? 'bg-red-200 text-red-800' :
                      'bg-amber-200 text-amber-800'
                    }`}>
                      {isApproved ? 'Approved' : isRejected ? 'Rejected' : 'Pending'}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="size-4 text-slate-500" />
                    <div>
                      <span className="font-semibold text-slate-900">{enrollment.studentName}</span>
                      <span className="text-slate-500 ml-2">({enrollment.studentId})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Calendar className="size-4 text-slate-500" />
                    <span>Semester: <span className="font-medium text-slate-900">{enrollment.semester}</span></span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <BookOpen className="size-4 text-slate-500" />
                    <span>Enrolled: <span className="font-medium text-slate-900">
                      {new Date(enrollment.enrollmentDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </span></span>
                  </div>

                  {isPending && (
                    <div className="flex gap-3 mt-4 pt-4 border-t border-slate-200">
                      <Button
                        onClick={() => handleApprove(enrollment.id)}
                        disabled={isProcessing}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      >
                        {isProcessing ? (
                          <Loader2 className="size-4 animate-spin mr-2" />
                        ) : (
                          <Check className="size-4 mr-2" />
                        )}
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleReject(enrollment.id)}
                        disabled={isProcessing}
                        variant="outline"
                        className="flex-1 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        {isProcessing ? (
                          <Loader2 className="size-4 animate-spin mr-2" />
                        ) : (
                          <X className="size-4 mr-2" />
                        )}
                        Reject
                      </Button>
                    </div>
                  )}

                  {(isApproved || isRejected) && (
                    <div className={`mt-4 pt-4 border-t ${
                      isApproved ? 'border-green-200' : 'border-red-200'
                    }`}>
                      <p className={`text-sm font-medium ${
                        isApproved ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {isApproved ? '✓ This enrollment has been approved' : '✗ This enrollment has been rejected'}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}