import { useState, useEffect } from 'react';
import './App.css';

const INITIAL_TASKS = [
  { id: 1, title: 'Design Homepage', description: 'Create wireframes', status: 'todo', priority: 'high', dueDate: '2026-01-10' },
  { id: 2, title: 'Setup Database', description: 'Configure MongoDB', status: 'in-progress', priority: 'high', dueDate: '2026-01-08' },
  { id: 3, title: 'Write Documentation', description: 'API docs', status: 'done', priority: 'medium', dueDate: '2026-01-05' },
];

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  const [view, setView] = useState('board');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: ''
  });

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    done: tasks.filter(t => t.status === 'done').length
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...formData, id: t.id } : t));
    } else {
      setTasks([...tasks, { ...formData, id: Date.now() }]);
    }
    setShowModal(false);
    setEditingTask(null);
    setFormData({ title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' });
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData(task);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this task?')) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const handleStatusChange = (id, newStatus) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  return (
    <div className="App">
      {/* Navigation */}
      <nav className="nav">
        <div className="nav-left">
          <div className="logo" onClick={() => setView('board')}>TaskManager</div>
          <div className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div className={`dropdown-menu ${menuOpen ? 'open' : ''}`}>
            <button onClick={() => { setView('board'); setMenuOpen(false); }}>Board</button>
            <button onClick={() => { setView('list'); setMenuOpen(false); }}>List View</button>
            <button onClick={() => { setView('stats'); setMenuOpen(false); }}>Statistics</button>
          </div>
        </div>
        <button className="add-task-btn" onClick={() => { setShowModal(true); setEditingTask(null); setFormData({ title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' }); }}>
          + New Task
        </button>
      </nav>

      {/* Main Content */}
      <div className="container">
        {view === 'board' && (
          <div className="board-view">
            <h2>Task Board</h2>
            <div className="kanban-board">
              {['todo', 'in-progress', 'done'].map(status => (
                <div key={status} className="kanban-column">
                  <div className="column-header">
                    <h3>{status === 'todo' ? 'To Do' : status === 'in-progress' ? 'In Progress' : 'Done'}</h3>
                    <span className="task-count">{tasks.filter(t => t.status === status).length}</span>
                  </div>
                  <div className="task-list">
                    {tasks.filter(t => t.status === status).map(task => (
                      <div key={task.id} className={`task-card priority-${task.priority}`}>
                        <div className="task-header">
                          <h4>{task.title}</h4>
                          <div className="task-actions">
                            <button onClick={() => handleEdit(task)}>✏️</button>
                            <button onClick={() => handleDelete(task.id)}>🗑️</button>
                          </div>
                        </div>
                        <p className="task-description">{task.description}</p>
                        <div className="task-meta">
                          <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
                          <span className="due-date">📅 {task.dueDate}</span>
                        </div>
                        {status !== 'done' && (
                          <select
                            className="status-select"
                            value={task.status}
                            onChange={(e) => handleStatusChange(task.id, e.target.value)}
                          >
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Done</option>
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'list' && (
          <div className="list-view">
            <h2>All Tasks</h2>
            <div className="task-table">
              {tasks.map(task => (
                <div key={task.id} className="table-row">
                  <div className="table-cell">
                    <h4>{task.title}</h4>
                    <p>{task.description}</p>
                  </div>
                  <div className="table-cell">
                    <span className={`status-badge ${task.status}`}>
                      {task.status === 'todo' ? 'To Do' : task.status === 'in-progress' ? 'In Progress' : 'Done'}
                    </span>
                  </div>
                  <div className="table-cell">
                    <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
                  </div>
                  <div className="table-cell">{task.dueDate}</div>
                  <div className="table-cell">
                    <button onClick={() => handleEdit(task)}>Edit</button>
                    <button onClick={() => handleDelete(task.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'stats' && (
          <div className="stats-view">
            <h2>Statistics</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-value">{stats.total}</div>
                <div className="stat-label">Total Tasks</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-value">{stats.todo}</div>
                <div className="stat-label">To Do</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚡</div>
                <div className="stat-value">{stats.inProgress}</div>
                <div className="stat-label">In Progress</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-value">{stats.done}</div>
                <div className="stat-label">Completed</div>
              </div>
            </div>

            <div className="progress-section">
              <h3>Completion Rate</h3>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${stats.total > 0 ? (stats.done / stats.total) * 100 : 0}%` }}
                ></div>
              </div>
              <p className="progress-text">
                {stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0}% Complete
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTask ? 'Edit Task' : 'New Task'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingTask ? 'Update' : 'Create'} Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
