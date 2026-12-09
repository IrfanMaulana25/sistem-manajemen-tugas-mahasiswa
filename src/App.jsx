
import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard,
  ClipboardList,
  Plus,
  Search,
  X,
  Pencil,
  Trash2,
  CheckCircle2,
} from 'lucide-react'
import './App.css'

const API_URL =
  'http://localhost/Sistem%20Manajemen%20Tugas%20Mahasiswa/backend/index.php?route=tasks'

const emptyForm = {
  title: '',
  description: '',
  category: '',
  priority: 'Medium',
  status: 'To Do',
  due_date: '',
}

function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadTasks()
  }, [])

  async function loadTasks() {
    try {
      setLoading(true)

      const response = await fetch(API_URL)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data tugas.')
      }

      setTasks(result.data || [])
    } catch (error) {
      alert(error.message || 'Gagal mengambil data tugas.')
    } finally {
      setLoading(false)
    }
  }

  function openAddForm() {
    setEditingTask(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  function openEditForm(task) {
    setEditingTask(task)
    setForm({
      title: task.title || '',
      description: task.description || '',
      category: task.category || '',
      priority: task.priority || 'Medium',
      status: task.status || 'To Do',
      due_date: task.due_date || '',
    })
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingTask(null)
    setForm(emptyForm)
  }

  function handleFormChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!form.title.trim()) {
      alert('Nama tugas wajib diisi.')
      return
    }

    if (!form.priority || !form.status) {
      alert('Prioritas dan status wajib dipilih.')
      return
    }

    try {
      setSaving(true)

      const isEditing = Boolean(editingTask)
      const url = isEditing
        ? `${API_URL}&id=${editingTask.id}`
        : API_URL

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menyimpan tugas.')
      }

      alert(
        isEditing
          ? 'Tugas berhasil diperbarui.'
          : 'Tugas berhasil ditambahkan.'
      )

      closeForm()
      await loadTasks()
    } catch (error) {
      alert(error.message || 'Terjadi kesalahan saat menyimpan tugas.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin menghapus tugas ini?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API_URL}&id=${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus tugas.')
      }

      alert('Tugas berhasil dihapus.')
      await loadTasks()
    } catch (error) {
      alert(error.message || 'Terjadi kesalahan saat menghapus tugas.')
    }
  }

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const keyword = search.toLowerCase()

      const matchesSearch =
        (task.title || '').toLowerCase().includes(keyword) ||
        (task.category || '').toLowerCase().includes(keyword)

      const matchesFilter =
        filter === 'All' || task.status === filter

      return matchesSearch && matchesFilter
    })
  }, [tasks, search, filter])

  const completed = tasks.filter(
    (task) => task.status === 'Completed'
  ).length

  const inProgress = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length

  const pending = tasks.filter(
    (task) => task.status === 'To Do'
  ).length

  function formatDate(date) {
    if (!date) return '-'

    const parts = date.split('-')

    if (parts.length !== 3) return date

    return new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    ).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  function renderTaskTable() {
    return (
      <>
        <div className="toolbar">
          <input
            type="text"
            placeholder="Cari nama atau mata kuliah..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">Semua Status</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nama Tugas</th>
                <th>Mata Kuliah</th>
                <th>Prioritas</th>
                <th>Status</th>
                <th>Deadline</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="empty">
                    Memuat data tugas...
                  </td>
                </tr>
              ) : filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td>{task.title}</td>
                    <td>{task.category || '-'}</td>

                    <td>
                      <span
                        className={`priority ${task.priority
                          ?.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status ${task.status
                          ?.replace(' ', '-')
                          .toLowerCase()}`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td>{formatDate(task.due_date)}</td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() => openEditForm(task)}
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(task.id)}
                        >
                          <Trash2 size={15} />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty">
                    Tidak ada tugas ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </>
    )
  }

  return (
    <main className="app">
      <aside className="sidebar">
        <h2 className="brand">
          Task<span>Manager.</span>
        </h2>

        <p className="menu-label">MENU UTAMA</p>

        <button
          className={`menu-item ${
            activePage === 'dashboard' ? 'active' : ''
          }`}
          onClick={() => setActivePage('dashboard')}
        >
          <LayoutDashboard size={17} />
          Dashboard
        </button>

        <button
          className={`menu-item ${
            activePage === 'tasks' ? 'active' : ''
          }`}
          onClick={() => setActivePage('tasks')}
        >
          <ClipboardList size={17} />
          Daftar Tugas
        </button>

        <div className="sidebar-bottom">
          Sistem Manajemen Tugas Mahasiswa
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div>
            <h1>
              {activePage === 'dashboard'
                ? 'Dashboard'
                : 'Daftar Tugas'}
            </h1>

            <p>
              {activePage === 'dashboard'
                ? 'Kelola dan pantau seluruh tugas kuliah kamu.'
                : 'Kelola seluruh tugas perkuliahanmu.'}
            </p>
          </div>

          <div className="profile">Mahasiswa</div>
        </header>

        {activePage === 'dashboard' ? (
          <>
            <section className="welcome">
              <div>
                <p>SELAMAT DATANG</p>
                <h2>Atur tugasmu, capai targetmu.</h2>
                <span>
                  Jangan lewatkan deadline tugas perkuliahanmu.
                </span>
              </div>

              <div className="welcome-icon">
                <CheckCircle2 size={38} />
              </div>
            </section>

            <section className="stats">
              <article className="stat-card">
                <p>Total Tugas</p>
                <h2>{tasks.length}</h2>
                <span>Semua tugas</span>
              </article>

              <article className="stat-card">
                <p>Belum Dikerjakan</p>
                <h2>{pending}</h2>
                <span>To Do</span>
              </article>

              <article className="stat-card">
                <p>Sedang Dikerjakan</p>
                <h2>{inProgress}</h2>
                <span>In Progress</span>
              </article>

              <article className="stat-card">
                <p>Selesai</p>
                <h2>{completed}</h2>
                <span>Completed</span>
              </article>
            </section>

            <section className="task-section">
              <div className="section-heading">
                <div>
                  <h2>Daftar Tugas</h2>
                  <p>Pantau semua tugas perkuliahanmu.</p>
                </div>

                <button
                  className="add-button"
                  onClick={openAddForm}
                >
                  <Plus size={17} />
                  Tambah Tugas
                </button>
              </div>

              {renderTaskTable()}
            </section>
          </>
        ) : (
          <section className="task-section">
            <div className="section-heading">
              <div>
                <h2>Daftar Tugas</h2>
                <p>
                  Tambahkan, ubah, dan kelola tugas perkuliahanmu.
                </p>
              </div>

              <button
                className="add-button"
                onClick={openAddForm}
              >
                <Plus size={17} />
                Tambah Tugas
              </button>
            </div>

            {renderTaskTable()}
          </section>
        )}
      </section>

      {showForm && (
        <div className="modal-overlay">
          <div className="task-modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingTask ? 'Edit Tugas' : 'Tambah Tugas'}
                </h2>
                <p>Lengkapi informasi tugas perkuliahan.</p>
              </div>

              <button
                className="close-button"
                onClick={closeForm}
                type="button"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nama Tugas *</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="Masukkan nama tugas"
                  required
                />
              </div>

              <div className="form-group">
                <label>Deskripsi</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Masukkan deskripsi tugas"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Mata Kuliah</label>
                <input
                  type="text"
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                  placeholder="Masukkan nama mata kuliah"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Prioritas</label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleFormChange}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Deadline</label>
                <input
                  type="date"
                  name="due_date"
                  value={form.due_date}
                  onChange={handleFormChange}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Menyimpan...'
                    : editingTask
                      ? 'Simpan Perubahan'
                      : 'Tambah Tugas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}

export default App
