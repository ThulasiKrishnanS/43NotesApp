const express = require('express');
const router = express.Router();
const Note = require('../models/Note');


// Create
router.post('/', async (req, res) => {
try {
const note = new Note(req.body);
await note.save();
res.status(201).json(note);
} catch (err) {
res.status(400).json({ error: err.message });
}
});


// Read all
router.get('/', async (req, res) => {
try {
const notes = await Note.find().sort({ createdAt: -1 });
res.json(notes);
} catch (err) {
res.status(500).json({ error: err.message });
}
});


// Read one
router.get('/:id', async (req, res) => {
try {
const note = await Note.findById(req.params.id);
if (!note) return res.status(404).json({ error: 'Not found' });
res.json(note);
} catch (err) {
res.status(500).json({ error: err.message });
}
});


// Update
router.put('/:id', async (req, res) => {
try {
const note = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
if (!note) return res.status(404).json({ error: 'Not found' });
res.json(note);
} catch (err) {
res.status(400).json({ error: err.message });
}
});


// Delete
router.delete('/:id', async (req, res) => {
try {
const note = await Note.findByIdAndDelete(req.params.id);
if (!note) return res.status(404).json({ error: 'Not found' });
res.json({ message: 'Deleted' });
} catch (err) {
res.status(500).json({ error: err.message });
}
});


module.exports = router;