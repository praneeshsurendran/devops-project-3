import { useCallback, useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || '/api';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`${API}/tasks`);
      if (!response.ok) throw new Error('Could not load tasks. Is the API running?');
      setTasks(await response.json());
      setError('');
    } catch (err) { setError(err.message); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function addTask(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const response = await fetch(`${API}/tasks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, description }) });
      if (!response.ok) throw new Error('Could not create task.');
      setTitle(''); setDescription(''); await refresh();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function updateTask(task, changes) {
    const response = await fetch(`${API}/tasks/${task.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...task, ...changes }) });
    if (!response.ok) setError('Could not update task.'); else refresh();
  }

  async function deleteTask(id) {
    const response = await fetch(`${API}/tasks/${id}`, { method: 'DELETE' });
    if (!response.ok) setError('Could not delete task.'); else refresh();
  }

  const done = tasks.filter((task) => task.completed).length;
  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark">✓</span> little list</a><span className="status"><i /> API connected</span></header>
    <section className="intro"><p className="eyebrow">YOUR SPACE, YOUR PACE</p><h1>Make room for<br /><em>what matters.</em></h1><p className="subtitle">A quieter place to keep track of the things you want to get done.</p></section>
    <section className="board">
      <div className="board-head"><div><p className="eyebrow">THE LIST</p><h2>Today’s tasks <span>{tasks.length.toString().padStart(2, '0')}</span></h2></div><p className="progress-label">{done} of {tasks.length} done</p></div>
      <div className="progress"><i style={{ width: `${tasks.length ? done / tasks.length * 100 : 0}%` }} /></div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="task-list">{tasks.map((task) => <article className={`task ${task.completed ? 'is-done' : ''}`} key={task.id}>
        <button className="check" aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'} onClick={() => updateTask(task, { completed: !task.completed })}>{task.completed ? '✓' : ''}</button>
        <div className="task-copy"><p>{task.title}</p>{task.description && <small>{task.description}</small>}</div>
        <button className="delete" aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task.id)}>×</button>
      </article>)}
      {!tasks.length && <p className="empty">Your list is clear. Add a task to get started.</p>}</div>
      <form className="add-form" onSubmit={addTask}><div className="add-icon">＋</div><div className="fields"><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a task to your list..." maxLength="200" aria-label="Task title" /><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="A little detail (optional)" maxLength="2000" aria-label="Task description" /></div><button className="add-button" disabled={busy || !title.trim()} type="submit">Add task <span>↗</span></button></form>
    </section>
    <footer><span>ONE THING AT A TIME.</span><span>BUILT FOR A CLEARER DAY</span></footer>
  </main>;
}
