import express from 'express';
import Workout from '../models/Workout.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(auth);

// @route   GET /api/workouts
// @desc    Get all workouts for logged-in user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { search, category, intensity, sortBy } = req.query;
    let query = { userId: req.user._id };

    // Search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (category && category !== 'All') query.category = category;

    // Intensity filter
    if (intensity && intensity !== 'All') query.intensity = intensity;

    // Sorting
    let sortOptions = { date: -1 };
    if (sortBy === 'oldest') sortOptions = { date: 1 };
    if (sortBy === 'duration') sortOptions = { duration: -1 };
    if (sortBy === 'calories') sortOptions = { calories: -1 };

    const workouts = await Workout.find(query).sort(sortOptions);

    res.json({
      count: workouts.length,
      workouts
    });
  } catch (error) {
    console.error('Get workouts error:', error);
    res.status(500).json({ message: 'Error fetching workouts' });
  }
});

// @route   GET /api/workouts/:id
// @desc    Get single workout
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!workout) return res.status(404).json({ message: 'Workout not found' });

    res.json(workout);
  } catch (error) {
    console.error('Get workout error:', error);
    res.status(500).json({ message: 'Error fetching workout' });
  }
});

// @route   POST /api/workouts
// @desc    Create new workout
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { title, description, duration, calories, category, intensity, date } = req.body;

    if (!title || !duration) {
      return res.status(400).json({ message: 'Title and duration are required' });
    }

    const workout = new Workout({
      userId: req.user._id,
      title,
      description,
      duration,
      calories,
      category,
      intensity,
      date: date || Date.now()
    });

    await workout.save();

    res.status(201).json({
      message: 'Workout created successfully',
      workout
    });
  } catch (error) {
    console.error('Create workout error:', error);
    res.status(500).json({ message: 'Error creating workout', error: error.message });
  }
});

// @route   PUT /api/workouts/:id
// @desc    Update workout
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { title, description, duration, calories, category, intensity, date } = req.body;

    const workout = await Workout.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!workout) return res.status(404).json({ message: 'Workout not found' });

    if (title) workout.title = title;
    if (description !== undefined) workout.description = description;
    if (duration) workout.duration = duration;
    if (calories !== undefined) workout.calories = calories;
    if (category) workout.category = category;
    if (intensity) workout.intensity = intensity;
    if (date) workout.date = date;

    await workout.save();

    res.json({
      message: 'Workout updated successfully',
      workout
    });
  } catch (error) {
    console.error('Update workout error:', error);
    res.status(500).json({ message: 'Error updating workout', error: error.message });
  }
});

// @route   DELETE /api/workouts/:id
// @desc    Delete workout
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!workout) return res.status(404).json({ message: 'Workout not found' });

    res.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    console.error('Delete workout error:', error);
    res.status(500).json({ message: 'Error deleting workout' });
  }
});

// @route   GET /api/workouts/stats/summary
// @desc    Get workout statistics
// @access  Private
router.get('/stats/summary', async (req, res) => {
  try {
    const workouts = await Workout.find({ userId: req.user._id });

    const stats = {
      totalWorkouts: workouts.length,
      totalDuration: workouts.reduce((sum, w) => sum + w.duration, 0),
      totalCalories: workouts.reduce((sum, w) => sum + (w.calories || 0), 0),
      avgDuration: workouts.length > 0
        ? Math.round(workouts.reduce((sum, w) => sum + w.duration, 0) / workouts.length)
        : 0,
      byCategory: {}
    };

    workouts.forEach(w => {
      if (!stats.byCategory[w.category]) stats.byCategory[w.category] = 0;
      stats.byCategory[w.category]++;
    });

    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Error fetching statistics' });
  }
});

export default router;
