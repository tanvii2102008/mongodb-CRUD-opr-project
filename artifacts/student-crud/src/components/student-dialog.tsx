import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { useCreateStudent, useUpdateStudent, useGetStudent, getListStudentsQueryKey } from "@workspace/api-client-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  age: z.coerce.number().min(1, "Age is required").max(120, "Invalid age"),
  course: z.string().min(2, "Course must be at least 2 characters").max(100),
});

type StudentFormValues = z.infer<typeof studentSchema>;

interface StudentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId?: string | null;
}

export function StudentDialog({ open, onOpenChange, studentId }: StudentDialogProps) {
  const queryClient = useQueryClient();
  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent();
  
  const { data: student, isLoading: isLoadingStudent } = useGetStudent(
    studentId as string,
    { query: { enabled: !!studentId && open, queryKey: ['getStudent', studentId] } }
  );

  const isEditing = !!studentId;

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      age: undefined,
      course: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (student && isEditing) {
        form.reset({
          name: student.name,
          age: student.age,
          course: student.course,
        });
      } else if (!isEditing) {
        form.reset({
          name: "",
          age: undefined as any,
          course: "",
        });
      }
    }
  }, [open, student, isEditing, form]);

  const onSubmit = (data: StudentFormValues) => {
    if (isEditing && studentId) {
      updateStudent.mutate(
        { id: studentId, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
            toast.success("Student record updated");
            onOpenChange(false);
          },
          onError: () => {
            toast.error("Failed to update student");
          },
        }
      );
    } else {
      createStudent.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
            toast.success("Student added successfully");
            onOpenChange(false);
          },
          onError: () => {
            toast.error("Failed to add student");
          },
        }
      );
    }
  };

  const isPending = createStudent.isPending || updateStudent.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Student Record" : "Add New Student"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the details for this student below."
              : "Enter the student's details to enroll them."}
          </DialogDescription>
        </DialogHeader>
        
        {isEditing && isLoadingStudent ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Jane Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="18" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="course"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course / Program</FormLabel>
                      <FormControl>
                        <Input placeholder="Computer Science" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isEditing ? "Save Changes" : "Add Student"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
