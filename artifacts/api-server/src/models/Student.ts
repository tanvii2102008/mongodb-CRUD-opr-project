import mongoose, { Schema, Document } from "mongoose";

export interface IStudent extends Document {
  name: string;
  age: number;
  course: string;
}

const StudentSchema = new Schema<IStudent>(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    course: { type: String, required: true },
  },
  { timestamps: true }
);

export const StudentModel = mongoose.model<IStudent>("Student", StudentSchema);
