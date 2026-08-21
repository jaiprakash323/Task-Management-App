const mongoose = require('mongoose');
const Task = require('../models/Task');
const { getWeatherByCity } = require('../utils/weatherService');
const { sendTaskCreatedEmail, sendTaskCompletedEmail } = require('../utils/emailService');

// Helper to check DB connection state
const isDBConnected = () => mongoose.connection.readyState === 1;
const dbUnavailableResponse = (res) =>
  res.status(503).json({
    message: 'Database connection is currently unavailable. Please check backend MONGO_URI configuration.',
  });

// @desc    Get user tasks with filtering, search, pagination & sorting
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    if (!isDBConnected()) return dbUnavailableResponse(res);

    const {
      page = 1,
      limit = 9,
      status,
      priority,
      search,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    // Filter tasks so users only access their own data
    const query = { user: req.user._id };

    if (status && status !== 'ALL') {
      query.status = status;
    }

    if (priority && priority !== 'ALL') {
      query.priority = priority;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
      ];
    }

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) {
        const sDate = new Date(startDate);
        if (!isNaN(sDate.getTime())) {
          query.dueDate.$gte = sDate;
        }
      }
      if (endDate) {
        const eDate = new Date(endDate);
        if (!isNaN(eDate.getTime())) {
          eDate.setHours(23, 59, 59, 999);
          query.dueDate.$lte = eDate;
        }
      }
      if (Object.keys(query.dueDate).length === 0) {
        delete query.dueDate;
      }
    }

    const parsedPage = parseInt(page, 10);
    const numericPage = isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
    const parsedLimit = parseInt(limit, 10);
    const numericLimit = isNaN(parsedLimit) || parsedLimit < 1 ? 9 : parsedLimit;
    const skip = (numericPage - 1) * numericLimit;

    // Build sort object safely
    const allowedSortFields = ['createdAt', 'dueDate', 'priority', 'status', 'title'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sort = {};
    sort[safeSortBy] = sortOrder === 'asc' ? 1 : -1;

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .sort(sort)
        .skip(skip)
        .limit(numericLimit),
      Task.countDocuments(query),
    ]);

    // Fetch weather data for each task with a location (in parallel)
    const tasksWithWeather = await Promise.all(
      tasks.map(async (task) => {
        const taskObj = task.toObject();
        if (taskObj.location) {
          taskObj.weather = await getWeatherByCity(taskObj.location);
        } else {
          taskObj.weather = null;
        }
        return taskObj;
      })
    );

    const totalPages = Math.ceil(total / numericLimit) || 1;

    res.json({
      data: tasksWithWeather,
      meta: {
        total,
        page: numericPage,
        limit: numericLimit,
        totalPages,
        hasPrevPage: numericPage > 1,
        hasNextPage: numericPage < totalPages,
      },
    });
  } catch (error) {
    console.error('[Get Tasks Error]:', error.message);
    next(error);
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    if (!isDBConnected()) return dbUnavailableResponse(res);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to access this task' });
    }

    const taskObj = task.toObject();
    if (taskObj.location) {
      taskObj.weather = await getWeatherByCity(taskObj.location);
    }

    res.json(taskObj);
  } catch (error) {
    console.error('[Get Task By ID Error]:', error.message);
    next(error);
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    if (!isDBConnected()) return dbUnavailableResponse(res);

    const { title, description, status, priority, dueDate, location } = req.body || {};

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ message: 'Task title is required' });
    }

    let fileUrl = '';
    let fileName = '';
    let fileType = '';

    if (req.file) {
      if (req.file.path && req.file.path.startsWith('http')) {
        fileUrl = req.file.path;
      } else if (req.file.filename) {
        const protocol = req.protocol;
        const host = req.get('host');
        fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
      }
      fileName = req.file.originalname || '';
      fileType = req.file.mimetype || '';
    }

    let parsedDueDate;
    if (dueDate) {
      const d = new Date(dueDate);
      if (!isNaN(d.getTime())) {
        parsedDueDate = d;
      }
    }

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      status: status || 'PENDING',
      priority: priority || 'MEDIUM',
      dueDate: parsedDueDate,
      location: location ? location.trim() : '',
      fileUrl,
      fileName,
      fileType,
    });

    // Asynchronously send task creation confirmation email
    sendTaskCreatedEmail(req.user.email, task);

    const taskObj = task.toObject();
    if (taskObj.location) {
      taskObj.weather = await getWeatherByCity(taskObj.location);
    }

    res.status(201).json(taskObj);
  } catch (error) {
    console.error('[Create Task Error]:', error.message);
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    if (!isDBConnected()) return dbUnavailableResponse(res);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Ensure user owns task
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const previousStatus = task.status;
    const { title, description, status, priority, dueDate, location } = req.body || {};

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) {
      if (dueDate) {
        const d = new Date(dueDate);
        task.dueDate = !isNaN(d.getTime()) ? d : task.dueDate;
      } else {
        task.dueDate = null;
      }
    }
    if (location !== undefined) task.location = location.trim();

    if (req.file) {
      if (req.file.path && req.file.path.startsWith('http')) {
        task.fileUrl = req.file.path;
      } else if (req.file.filename) {
        const protocol = req.protocol;
        const host = req.get('host');
        task.fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
      }
      task.fileName = req.file.originalname || '';
      task.fileType = req.file.mimetype || '';
    }

    const updatedTask = await task.save();

    // Trigger email notification if task newly transitioned to DONE
    if (previousStatus !== 'DONE' && updatedTask.status === 'DONE') {
      sendTaskCompletedEmail(req.user.email, updatedTask);
    }

    const taskObj = updatedTask.toObject();
    if (taskObj.location) {
      taskObj.weather = await getWeatherByCity(taskObj.location);
    }

    res.json(taskObj);
  } catch (error) {
    console.error('[Update Task Error]:', error.message);
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    if (!isDBConnected()) return dbUnavailableResponse(res);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully', id: req.params.id });
  } catch (error) {
    console.error('[Delete Task Error]:', error.message);
    next(error);
  }
};

// @desc    Get live weather for task location
// @route   GET /api/tasks/:id/weather
// @access  Private
const getTaskWeather = async (req, res, next) => {
  try {
    if (!isDBConnected()) return dbUnavailableResponse(res);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (!task.location) {
      return res.status(400).json({ message: 'Task has no location specified' });
    }

    const weather = await getWeatherByCity(task.location);
    res.json(weather);
  } catch (error) {
    console.error('[Get Task Weather Error]:', error.message);
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskWeather,
};

