const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskWeather,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// Protect all task routes
router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(upload.single('file'), createTask);

router
  .route('/:id')
  .get(getTaskById)
  .put(upload.single('file'), updateTask)
  .patch(upload.single('file'), updateTask)
  .delete(deleteTask);

router.get('/:id/weather', getTaskWeather);

module.exports = router;
