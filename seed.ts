import mongoose from "mongoose";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/smart-queue";

if (!MONGODB_URI) {
  console.error("Please define the MONGODB_URI environment variable inside .env.local");
  process.exit(1);
}

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  averageServiceTime: { type: Number, required: true },
});

const Department = mongoose.models.Department || mongoose.model("Department", departmentSchema);

const exampleDepartments = [
  { name: "General Medicine", averageServiceTime: 12, status: "ACTIVE" },
  { name: "Cardiology", averageServiceTime: 20, status: "ACTIVE" },
  { name: "Orthopedics", averageServiceTime: 25, status: "ACTIVE" },
  { name: "Pediatrics", averageServiceTime: 15, status: "ACTIVE" },
  { name: "Dermatology", averageServiceTime: 10, status: "ACTIVE" },
  { name: "Neurology", averageServiceTime: 30, status: "ACTIVE" },
  { name: "Ophthalmology", averageServiceTime: 15, status: "ACTIVE" },
  { name: "ENT", averageServiceTime: 15, status: "ACTIVE" },
  { name: "Gynecology", averageServiceTime: 20, status: "ACTIVE" },
  { name: "Dentistry", averageServiceTime: 25, status: "ACTIVE" },
];

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI as string);
    console.log("Connected successfully!");

    console.log("Clearing existing departments...");
    await Department.deleteMany({});

    console.log("Inserting example departments...");
    await Department.insertMany(exampleDepartments);

    console.log("Successfully seeded departments!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
    process.exit(0);
  }
}

seed();
