const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect("http://localhost:27017/afford_exam");
    console.log(" MongoDB Connected");
  } catch (err) {
    console.error(" MongoDB Connection Failed", err);
    process.exit(1);
  }
}

module.exports = connectDB;
