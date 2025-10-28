import { useState, useEffect } from 'react'
import './App.css'

const API = 'http://localhost:5000/api/notes';

function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [editing, setEditing] = useState(null);
  const [editNote, setEditNote] = useState({ title: '', content: '' });

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error('Failed to fetch notes');
      const data = await res.json();
      setNotes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newNote.title.trim()) return;
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNote)
      });
      if (!res.ok) throw new Error('Failed to create note');
      const note = await res.json();
      setNotes([note, ...notes]);
      setNewNote({ title: '', content: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (note) => {
    setEditing(note._id);
    setEditNote({ title: note.title, content: note.content });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editNote.title.trim()) return;
    try {
      const res = await fetch(`${API}/${editing}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editNote)
      });
      if (!res.ok) throw new Error('Failed to update note');
      const updatedNote = await res.json();
      setNotes(notes.map(n => n._id === editing ? updatedNote : n));
      setEditing(null);
      setEditNote({ title: '', content: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete note');
      setNotes(notes.filter(n => n._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="loading">Loading notes...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="app">
      <header>
        <h1>Notes App</h1>
      </header>
      <main>
        <form onSubmit={handleCreate} className="note-form">
          <input
            type="text"
            placeholder="Note title"
            value={newNote.title}
            onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Note content "
            value={newNote.content}
            onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
            rows="3"
          />
          <button type="submit">Add Note</button>
        </form>
        <div className="notes-list">
          {notes.length === 0 ? (
            <p>No notes yet. Add one above!</p>
          ) : (
            notes.map(note => (
              <div key={note._id} className="note">
                {editing === note._id ? (
                  <form onSubmit={handleUpdate} className="edit-form">
                    <input
                      type="text"
                      value={editNote.title}
                      onChange={(e) => setEditNote({ ...editNote, title: e.target.value })}
                      required
                    />
                    <textarea
                      value={editNote.content}
                      onChange={(e) => setEditNote({ ...editNote, content: e.target.value })}
                      rows="3"
                    />
                    <div className="edit-buttons">
                      <button type="submit">Save</button>
                      <button type="button" onClick={() => setEditing(null)}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h3>{note.title}</h3>
                    {note.content && <p>{note.content}</p>}
                    <small>Created: {new Date(note.createdAt).toLocaleString()}</small>
                    <div className="note-actions">
                      <button onClick={() => handleEdit(note)}>Edit</button>
                      <button onClick={() => handleDelete(note._id)}>Delete</button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
