const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: String,
  rollNo: Number,
});

const Student = mongoose.model('Student', studentSchema);

async function run() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/studentDB');
    console.log('MongoDB connected');

    await Student.insertMany([
      { name: 'Aarav', rollNo: 101 },
      { name: 'Diya', rollNo: 102 },
    ]);

    const students = await Student.find();
    console.log(students);
  } catch (err) {
    console.log('MongoDB error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

run();
