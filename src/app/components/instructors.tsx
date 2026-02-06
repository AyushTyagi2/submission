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
import { Plus, Search, Edit, Trash2, UserCircle, Mail, BookOpen, Calendar, Briefcase } from "lucide-react";
import { Badge } from "./ui/badge";

interface Instructor {
  id: number;
  employeeId: string;      // login_id
  name: string;
  email: string;
  department: string;
  specialization: string;  // derived from degree
  coursesAssigned: number; // computed / optional
  status: string;
  joinDate: string;
}



export function Instructors() {
 const [instructors, setInstructors] = useState<Instructor[]>([]);
const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [formData, setFormData] = useState<Partial<Instructor>>({});

  const filteredInstructors = instructors.filter((instructor) => {
    const matchesSearch =
      instructor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      instructor.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      instructor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment =
      filterDepartment === "all" || instructor.department === filterDepartment;
    return matchesSearch && matchesDepartment;
  });

  const handleAdd = () => {
    setEditingInstructor(null);
    setFormData({});
    setDialogOpen(true);
  };

  const handleEdit = (instructor: Instructor) => {
    setEditingInstructor(instructor);
    setFormData(instructor);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this instructor?")) {
      setInstructors(instructors.filter((i) => i.id !== id));
    }
  };

  const handleSave = () => {
    if (editingInstructor) {
      setInstructors(
        instructors.map((i) =>
          i.id === editingInstructor.id ? { ...i, ...formData } : i
        )
      );
    } else {
      const newInstructor: Instructor = {
        id: Date.now().toString(),
        employeeId: formData.employeeId || "",
        name: formData.name || "",
        email: formData.email || "",
        department: formData.department || "",
        specialization: formData.specialization || "",
        coursesAssigned: formData.coursesAssigned || 0,
        status: formData.status || "Active",
        joinDate: formData.joinDate || new Date().toISOString().split("T")[0],
      };
      setInstructors([...instructors, newInstructor]);
    }
    setDialogOpen(false);
  };



  useEffect(() => {
  async function fetchInstructors() {
    try {
      const res = await fetch("/api/instructors", {
        cache: "no-store",
      });

      if (!res.ok) throw new Error("Failed to fetch instructors");

      const data = await res.json();

      // Map backend → frontend shape
      const mapped: Instructor[] = data.map((ins: any) => ({
        id: ins.id,
        employeeId: ins.login_id,
        name: ins.name,
        email: ins.email,
        department: ins.department,
        specialization: ins.degree || "—",
        coursesAssigned: ins.courses_assigned ?? 0,
        status: ins.is_locked ? "Inactive" : "Active",
        joinDate: ins.year_of_entry
          ? `${ins.year_of_entry}-01-01`
          : new Date().toISOString().split("T")[0],
      }));

      setInstructors(mapped);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  fetchInstructors();
}, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-orange-500 to-red-600 p-4 rounded-2xl shadow-lg">
              <UserCircle className="size-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-800 tracking-tight">Instructors</h1>
              <p className="text-slate-600 mt-1">Manage faculty and teaching staff</p>
            </div>
          </div>
          <Button 
            onClick={handleAdd} 
            className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 shadow-lg hover:shadow-xl transition-all duration-200 px-6"
          >
            <Plus className="size-5 mr-2" />
            Add Instructor
          </Button>
        </div>

        {/* Search and Filters */}
        <Card className="p-6 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
              <Input
                placeholder="Search instructors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 h-11 border-slate-200 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>
            <div>
              <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                <SelectTrigger className="h-11 border-slate-200">
                  <SelectValue placeholder="Filter by Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="Computer Science">Computer Science</SelectItem>
                  <SelectItem value="Electronics Engineering">Electronics Engineering</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-slate-600 font-medium">
            Showing <span className="text-orange-600 font-bold">{filteredInstructors.length}</span> instructor{filteredInstructors.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Instructors Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredInstructors.map((instructor) => (
            <Card 
              key={instructor.id} 
              className="group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg bg-white overflow-hidden hover:-translate-y-1"
            >
              <div className="p-6 space-y-4">
                {/* Header with Avatar */}
                <div className="flex items-start gap-4">
                  <div className="size-16 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <UserCircle className="size-10 text-orange-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-slate-800 leading-tight group-hover:text-orange-600 transition-colors truncate">
                      {instructor.name}
                    </h3>
                    <p className="text-sm font-medium text-orange-600 bg-orange-50 px-3 py-1 rounded-full inline-block mt-1">
                      {instructor.employeeId}
                    </p>
                  </div>
                  <Badge
                    className={
                      instructor.status === "Active"
                        ? "bg-green-100 text-green-700 border-0"
                        : instructor.status === "On Leave"
                        ? "bg-yellow-100 text-yellow-700 border-0"
                        : "bg-slate-100 text-slate-700 border-0"
                    }
                  >
                    {instructor.status}
                  </Badge>
                </div>

                {/* Contact Info */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3 text-slate-600 group/item hover:text-orange-600 transition-colors">
                    <Mail className="size-5 text-orange-500 flex-shrink-0" />
                    <span className="text-sm truncate">{instructor.email}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 text-slate-600">
                    <Briefcase className="size-5 text-blue-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{instructor.department}</p>
                      <p className="text-xs text-slate-500 truncate">{instructor.specialization}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-slate-600">
                    <BookOpen className="size-5 text-purple-500 flex-shrink-0" />
                    <span className="font-medium text-sm">
                      {instructor.coursesAssigned} Course{instructor.coursesAssigned !== 1 ? 's' : ''} Assigned
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-600">
                    <Calendar className="size-5 text-green-500 flex-shrink-0" />
                    <span className="text-sm">Joined {formatDate(instructor.joinDate)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                  <Button
                    variant="outline"
                    className="flex-1 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300 transition-colors"
                    onClick={() => handleEdit(instructor)}
                  >
                    <Edit className="size-4 mr-2" />
                    Edit
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(instructor.id)}
                    className="hover:bg-red-50 hover:text-red-600 h-10 w-10 p-0 transition-colors"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredInstructors.length === 0 && (
          <div className="text-center py-16">
            <UserCircle className="size-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No instructors found</h3>
            <p className="text-slate-500">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">
                {editingInstructor ? "Edit Instructor" : "Add New Instructor"}
              </DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  value={formData.employeeId || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, employeeId: e.target.value })
                  }
                  placeholder="e.g., EMP-CS-001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g., Dr. John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="instructor@university.edu"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) =>
                    setFormData({ ...formData, department: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Computer Science">Computer Science</SelectItem>
                    <SelectItem value="Electronics Engineering">
                      Electronics Engineering
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="specialization">Specialization</Label>
                <Input
                  id="specialization"
                  value={formData.specialization || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, specialization: e.target.value })
                  }
                  placeholder="e.g., Machine Learning"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="coursesAssigned">Courses Assigned</Label>
                <Input
                  id="coursesAssigned"
                  type="number"
                  value={formData.coursesAssigned || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      coursesAssigned: parseInt(e.target.value) || 0,
                    })
                  }
                  placeholder="e.g., 3"
                />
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
                    <SelectItem value="On Leave">On Leave</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="joinDate">Join Date</Label>
                <Input
                  id="joinDate"
                  type="date"
                  value={formData.joinDate || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, joinDate: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} className="bg-orange-600 hover:bg-orange-700">
                {editingInstructor ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}