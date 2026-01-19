const express = require('express');
const mongoose = require('mongoose');
const Task = require('./models/Task');

const app = express();
const PORT = 3000;

app.use(express.json());

// Для локальной MongoDB
const MONGODB_URI = 'mongodb://localhost:27017/todo-app';

// Для MongoDB Atlas раскомментируйте и замените своими данными:
// const MONGODB_URI = 'mongodb+srv://username:password@cluster.mongodb.net/todo-app';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// CREATE - POST /todo
app.post('/todo', async (req, res) => {
  try {
    const { title, completed } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ 
        error: 'Title is required and cannot be empty' 
      });
    }

    const task = new Task({
      title: title.trim(),
      completed: completed || false
    });

    const savedTask = await task.save();
    res.status(201).json({
      message: 'Task created successfully',
      task: savedTask
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to create task', 
      details: err.message 
    });
  }
});

// READ - GET /todo
app.get('/todo', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json({
      count: tasks.length,
      tasks
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to retrieve tasks', 
      details: err.message 
    });
  }
});

// READ - GET /todo/:id
app.get('/todo/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid task ID format' });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json({ task });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to retrieve task', 
      details: err.message 
    });
  }
});

// UPDATE - PUT /todo/:id
app.put('/todo/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid task ID format' });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (completed !== undefined) updateData.completed = completed;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ 
        error: 'No valid fields to update' 
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json({
      message: 'Task updated successfully',
      task: updatedTask
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to update task', 
      details: err.message 
    });
  }
});

// DELETE - DELETE /todo/:id
app.delete('/todo/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid task ID format' });
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json({
      message: 'Task deleted successfully',
      task: deletedTask
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to delete task', 
      details: err.message 
    });
  }
});

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Todo API',
    endpoints: {
      'POST /todo': 'Create a new task',
      'GET /todo': 'Get all tasks',
      'GET /todo/:id': 'Get a single task',
      'PUT /todo/:id': 'Update a task',
      'DELETE /todo/:id': 'Delete a task'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});