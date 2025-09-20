const express = require('express');
const fs = require('fs');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Path to tasks file
const tasksFilePath = path.join(__dirname, 'data', 'tasks.json');

// Helper: Load existing tasks
const loadTasks = () => {
    if (!fs.existsSync(tasksFilePath)) return [];
    try {
        const data = fs.readFileSync(tasksFilePath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading tasks.json:', error);
        return [];
    }
};

// Helper: Save tasks
const saveTasks = (tasks) => {
    fs.writeFileSync(tasksFilePath, JSON.stringify(tasks, null, 2), 'utf-8');
};

// POST /api/tasks - Create a new task
app.post('/api/tasks', (req, res) => {
    const { title, description, priority } = req.body;

    // Validation
    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (!title || !priority) {
        return res.status(400).json({ error: 'Title and priority are required.' });
    }
    if (!validPriorities.includes(priority.toLowerCase())) {
        return res.status(400).json({ error: 'Invalid priority value.' });
    }

    const newTask = {
        taskId: 'TASK-' + Date.now(),
        title,
        description: description || '',
        priority: priority.toLowerCase(),
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    const tasks = loadTasks();
    tasks.push(newTask);
    saveTasks(tasks);

    res.status(201).json({ message: 'Task created successfully.', task: newTask });
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ TaskFlow API server running at http://localhost:${PORT}`);
});
