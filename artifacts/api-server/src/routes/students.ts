import { Router, type IRouter } from "express";
import { StudentModel } from "../models/Student";
import {
  CreateStudentBody,
  UpdateStudentBody,
  GetStudentParams,
  UpdateStudentParams,
  DeleteStudentParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students", async (req, res): Promise<void> => {
  const students = await StudentModel.find().sort({ createdAt: -1 });
  const result = students.map((s) => ({
    id: s._id.toString(),
    name: s.name,
    age: s.age,
    course: s.course,
  }));
  res.json(result);
});

router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const student = await StudentModel.create(parsed.data);
  res.status(201).json({
    id: student._id.toString(),
    name: student.name,
    age: student.age,
    course: student.course,
  });
});

router.get("/students/:id", async (req, res): Promise<void> => {
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const student = await StudentModel.findById(params.data.id);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json({
    id: student._id.toString(),
    name: student.name,
    age: student.age,
    course: student.course,
  });
});

router.patch("/students/:id", async (req, res): Promise<void> => {
  const params = UpdateStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const student = await StudentModel.findByIdAndUpdate(
    params.data.id,
    parsed.data,
    { new: true }
  );
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json({
    id: student._id.toString(),
    name: student.name,
    age: student.age,
    course: student.course,
  });
});

router.delete("/students/:id", async (req, res): Promise<void> => {
  const params = DeleteStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const student = await StudentModel.findByIdAndDelete(params.data.id);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
