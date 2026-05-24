import { useState, useEffect } from 'react'
import './App.css'

const API_URL = '/api/tasks'

function App() {
  const [tasks, setTasks] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const res = await fetch(API_URL)
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`)
      const data = await res.json()
      setTasks(data)
    } catch (err) {
      setError('Failed to load tasks. Is the Spring Boot backend running?')
    } finally {
      setLoading(false)
    }
  }

  const addTask = async (e) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, completed: false }),
      })
      const created = await res.json()
      setTasks([...tasks, created])
      setNewTitle('')
    } catch (err) {
      setError('Failed to add task.')
    }
  }

  const toggleTask = async (task) => {
    try {
      const res = await fetch(`${API_URL}/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...task, completed: !task.completed }),
      })
      const updated = await res.json()
      setTasks(tasks.map((t) => (t.id === updated.id ? updated : t)))
    } catch (err) {
      setError('Failed to update task.')
    }
  }

  const deleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      setTasks(tasks.filter((t) => t.id !== id))
    } catch (err) {
      setError('Failed to delete task.')
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Task Manager</h1>
        <p className="subtitle">Spring Boot + React</p>
      </header>

      {error && (
        <div className="error-banner">
          {error}
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <form className="add-form" onSubmit={addTask}>
        <input
          type="text"
          placeholder="Add a new task..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {loading ? (
        <p className="loading">Loading tasks...</p>
      ) : (
        <ul className="task-list">
          {tasks.length === 0 && <li className="empty">No tasks yet. Add one above!</li>}
          {tasks.map((task) => (
            <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task)}
              />
              <span className="task-title">{task.title}</span>
              <button className="delete-btn" onClick={() => deleteTask(task.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="footer">
        <span>{tasks.filter((t) => t.completed).length} / {tasks.length} completed</span>
      </footer>
    </div>
  )
}

export default App
