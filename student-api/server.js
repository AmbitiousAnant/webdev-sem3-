const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse incoming JSON requests
app.use(express.json());

// Sample in-memory data
let students = [
  { id: 1, name: 'Aarav Sharma', age: 20, course: 'Computer Science' },
  { id: 2, name: 'Priya Verma', age: 21, course: 'Data Science' },
  { id: 3, name: 'Rohan Mehta', age: 19, course: 'Mechanical Engineering' }
];

// 1. GET all students
app.get('/api/students', (req, res) => {
  res.status(200).json(students);
});

// 2. GET a single student by ID
app.get('/api/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const student = students.find(s => s.id === id);

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }
  res.status(200).json(student);
});

// 3. PUT (Edit) a student by ID
app.put('/api/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const student = students.find(s => s.id === id);

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  // Update only the fields provided in the request body
  const { name, age, course } = req.body;
  if (name) student.name = name;
  if (age) student.age = age;
  if (course) student.course = course;

  res.status(200).json({
    message: 'Student updated successfully',
    student
  });
});

// 4. DELETE a student by ID
app.delete('/api/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = students.findIndex(s => s.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Student not found' });
  }

  const deletedStudent = students.splice(index, 1)[0];
  res.status(200).json({
    message: 'Student deleted successfully',
    deletedStudent
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});