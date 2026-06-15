const mongoose = require("mongoose");
const MONGODB_URI = "mongodb://127.0.0.1:27017/smart-queue";
const Token = require("./src/models/Token").default;
const Department = require("./src/models/Department").default;
const User = require("./src/models/User").default;

async function test() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected");
  
  const dept = await Department.findOne();
  console.log("Dept:", dept);
  
  const user = await User.findOne();
  console.log("User:", user);

  try {
    const token = await Token.create({
      tokenNumber: "TEST-001",
      userId: user._id,
      departmentId: dept._id,
      status: "WAITING",
      estimatedWaitTime: 10,
      qrCode: "MOCK"
    });
    console.log("Token Created:", token);
  } catch (e) {
    console.log("Error creating token:", e);
  }
  
  process.exit();
}

test();
