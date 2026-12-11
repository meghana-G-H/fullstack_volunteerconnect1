const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/event');
const { authMiddleware, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

function parseSkills(skillsRequired) {
  if (Array.isArray(skillsRequired)) {
    return skillsRequired.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof skillsRequired === 'string') {
    return skillsRequired.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function validateEventInput({ title, description, date, location }) {
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  const trimmedDescription = typeof description === 'string' ? description.trim() : '';
  const trimmedLocation = typeof location === 'string' ? location.trim() : '';
  const parsedDate = date ? new Date(date) : null;

  if (!trimmedTitle || !trimmedDescription || !trimmedLocation || !parsedDate || Number.isNaN(parsedDate.getTime())) {
    return { error: 'Title, description, valid date, and location are required' };
  }

  return {
    title: trimmedTitle,
    description: trimmedDescription,
    date: parsedDate,
    location: trimmedLocation
  };
}

// Get all events (optional ?q= search and ?skill= filter)
router.get('/', async (req, res) => {
  try {
    const { q, skill } = req.query;
    const filter = {};

    if (typeof q === 'string' && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { location: regex },
        { skillsRequired: regex }
      ];
    }

    if (typeof skill === 'string' && skill.trim()) {
      filter.skillsRequired = new RegExp(skill.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    const events = await Event.find(filter)
      .populate('organizerId', 'name email')
      .populate('volunteersRegistered', 'name email')
      .sort({ date: 1 });

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get events for the logged-in user (created by organizer or joined by volunteer)
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const query = req.user.role === 'organizer'
      ? { organizerId: req.user.id }
      : { volunteersRegistered: req.user.id };

    const events = await Event.find(query)
      .populate('organizerId', 'name email')
      .populate('volunteersRegistered', 'name email')
      .sort({ date: 1 });

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get a single event by ID
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(req.params.id)
      .populate('organizerId', 'name email')
      .populate('volunteersRegistered', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create a new event (organizer only)
router.post('/', authMiddleware, authorizeRoles('organizer'), async (req, res) => {
  try {
    const validated = validateEventInput(req.body || {});
    if (validated.error) {
      return res.status(400).json({ message: validated.error });
    }

    const event = new Event({
      ...validated,
      skillsRequired: parseSkills(req.body?.skillsRequired),
      organizerId: req.user.id
    });

    await event.save();
    await event.populate('organizerId', 'name email');

    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update an event (owner organizer only)
router.put('/:id', authMiddleware, authorizeRoles('organizer'), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.organizerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to edit this event' });
    }

    const validated = validateEventInput(req.body || {});
    if (validated.error) {
      return res.status(400).json({ message: validated.error });
    }

    event.title = validated.title;
    event.description = validated.description;
    event.date = validated.date;
    event.location = validated.location;
    event.skillsRequired = parseSkills(req.body?.skillsRequired);

    await event.save();
    await event.populate('organizerId', 'name email');
    await event.populate('volunteersRegistered', 'name email');

    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete an event (owner organizer only)
router.delete('/:id', authMiddleware, authorizeRoles('organizer'), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.organizerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Register current volunteer for an event
router.post('/:id/register', authMiddleware, authorizeRoles('volunteer'), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const alreadyRegistered = event.volunteersRegistered.some(
      (volunteerId) => volunteerId.toString() === req.user.id
    );
    if (alreadyRegistered) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    event.volunteersRegistered.push(req.user.id);
    await event.save();
    await event.populate('organizerId', 'name email');
    await event.populate('volunteersRegistered', 'name email');

    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Unregister current volunteer from an event
router.delete('/:id/register', authMiddleware, authorizeRoles('volunteer'), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    event.volunteersRegistered = event.volunteersRegistered.filter(
      (volunteerId) => volunteerId.toString() !== req.user.id
    );
    await event.save();
    await event.populate('organizerId', 'name email');
    await event.populate('volunteersRegistered', 'name email');

    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
