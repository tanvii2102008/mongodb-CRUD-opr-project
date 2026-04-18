import { useState } from "react";
import { useListStudents, useDeleteStudent, useHealthCheck, getListStudentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Loader2, MoreVertical, Pencil, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { StudentDialog } from "@/components/student-dialog";

export default function Home() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { data: students, isLoading, isError } = useListStudents();
  const { data: health, isError: isHealthError } = useHealthCheck();
  const deleteStudent = useDeleteStudent();

  const filteredStudents = students?.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase()) ||
    student.course.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this student record?")) {
      deleteStudent.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
            toast.success("Student deleted successfully");
          },
          onError: () => {
            toast.error("Failed to delete student");
          },
        }
      );
    }
  };

  const handleEdit = (student: any) => {
    setEditingStudentId(student.id);
    setDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingStudentId(null);
    setDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      <div className="bg-white border-b px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Student Records</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage directory and enrollments</p>
          </div>
          <Button onClick={handleCreate} className="gap-2 shadow-sm font-medium">
            <Plus className="h-4 w-4" />
            Add Student
          </Button>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b bg-gray-50/50 flex items-center justify-between">
            <div className="relative w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search students or courses..."
                className="pl-9 bg-white"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="text-sm text-gray-500 font-medium">
              {filteredStudents?.length || 0} {filteredStudents?.length === 1 ? 'student' : 'students'}
            </div>
          </div>

          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-full rounded-md" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-600 mb-4">
                <Trash2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">Failed to load students</h3>
              <p className="text-gray-500 mt-1">Please check your connection and try again.</p>
              <Button variant="outline" className="mt-4" onClick={() => queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() })}>
                Retry
              </Button>
            </div>
          ) : filteredStudents?.length === 0 ? (
            <div className="p-16 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 text-gray-400 mb-4">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No students found</h3>
              <p className="text-gray-500 mt-1">
                {search ? "No students matched your search criteria." : "Get started by adding a new student record."}
              </p>
              {!search && (
                <Button onClick={handleCreate} className="mt-6">
                  Add First Student
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-gray-50/80">
                <TableRow>
                  <TableHead className="w-[300px]">Name</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead className="w-[100px] text-right">Age</TableHead>
                  <TableHead className="w-[100px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents?.map((student) => (
                  <TableRow key={student.id} className="group hover:bg-gray-50/50 transition-colors">
                    <TableCell className="font-medium text-gray-900">
                      {student.name}
                      <div className="text-xs text-gray-400 font-normal mt-0.5 font-mono">ID: {student.id.substring(0, 8)}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100">
                        {student.course}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-gray-600">{student.age}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity data-[state=open]:opacity-100">
                            <span className="sr-only">Open menu</span>
                            <MoreVertical className="h-4 w-4 text-gray-500" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem onClick={() => handleEdit(student)}>
                            <Pencil className="mr-2 h-4 w-4 text-gray-500" />
                            Edit Record
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDelete(student.id)}
                            className="text-red-600 focus:bg-red-50 focus:text-red-700"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </main>

      <StudentDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
        studentId={editingStudentId} 
      />
    </div>
  );
}
