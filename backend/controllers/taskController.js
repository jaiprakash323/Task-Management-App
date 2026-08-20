const Task = require('../models/Task');
const { getWeatherByCity } = require('../utils/weatherService');
const { sendTaskCreatedEmail, sendTaskCompletedEmail } = require('../utils/emailService');

// @desc    Get user tasks with filtering, search, pagination & sorting
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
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

    if (search && search.trim() !== '') {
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
        query.dueDate.$gte = new Date(startDate);
      }
      if (endDate) {
        // Set end of day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.dueDate.$lte = end;
      }
    }

    const numericPage = Math.max(1, parseInt(page, 10));
    const numericLimit = Math.max(1, parseInt(limit, 10));
    const skip = (numericPage - 1) * numericLimit;

    // Build sort object
    const sort = {};
    const direction = sortOrder === 'asc' ? 1 : -1;
    sort[sortBy] = direction;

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
    res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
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
    res.status(500).json({ message: 'Error fetching task details', error: error.message });
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, location } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Task title is required' });
    }

    let fileUrl = '';
    let fileName = '';
    let fileType = '';

    if (req.file) {
      // If using Cloudinary, file path is Cloudinary URL.
      // If using local storage, generate static URL.
      if (req.file.path.startsWith('http')) {
        fileUrl = req.file.path;
      } else {
        const protocol = req.protocol;
        const host = req.get('host');
        fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
      }
      fileName = req.file.originalname;
      fileType = req.file.mimetype;
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status: status || 'PENDING',
      priority: priority || 'MEDIUM',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      location: location || '',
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
    res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Ensure user owns task
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const previousStatus = task.status;
    const { title, description, status, priority, dueDate, location } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
    if (location !== undefined) task.location = location;

    if (req.file) {
      if (req.file.path.startsWith('http')) {
        task.fileUrl = req.file.path;
      } else {
        const protocol = req.protocol;
        const host = req.get('host');
        task.fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
      }
      task.fileName = req.file.originalname;
      task.fileType = req.file.mimetype;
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
    res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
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
    res.status(500).json({ message: 'Failed to delete task', error: error.message });
  }
};

// @desc    Get live weather for task location
// @route   GET /api/tasks/:id/weather
// @access  Private
const getTaskWeather = async (req, res) => {
  try {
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
    res.status(500).json({ message: 'Failed to fetch weather for task' });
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
