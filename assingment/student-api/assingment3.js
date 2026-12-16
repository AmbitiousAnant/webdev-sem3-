const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse JSON request bodies
app.use(express.json());

// In-memory data store
let students = [
  { id: 1, name: 'Aarav Sharma', age: 20, course: 'Computer Science' },
  { id: 2, name: 'Priya Verma', age: 21, course: 'Data Science' },
  { id: 3, name: 'Rohan Mehta', age: 19, course: 'Mechanical Engineering' }
];
let nextId = 4;

// 1. CREATE a new student (POST)
app.post('/api/students', (req, res) => {
  const { name, age, course } = req.body || {};

  if (!name || !age || !course) {
    return res.status(400).json({ message: 'Name, age, and course are required' });
  }

  const newStudent = {
    id: nextId++,
    name,
    age,
    course
  };

  students.push(newStudent);
  res.status(201).json({
    message: 'Student created successfully',
    student: newStudent
  });
});

// 2. READ all students (GET)
app.get('/api/students', (req, res) => {
  res.status(200).json(students);
});

// 3. READ a single student by ID (GET)
app.get('/api/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const student = students.find(s => s.id === id);

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }
  res.status(200).json(student);
});

// 4. UPDATE a student by ID (PUT)
app.put('/api/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const student = students.find(s => s.id === id);

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  const { name, age, course } = req.body || {};
  if (name !== undefined) student.name = name;
  if (age !== undefined) student.age = age;
  if (course !== undefined) student.course = course;

  res.status(200).json({
    message: 'Student updated successfully',
    student
  });
});

// 5. DELETE a student by ID (DELETE)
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