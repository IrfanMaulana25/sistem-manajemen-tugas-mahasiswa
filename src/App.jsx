
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  ClipboardList,
  Plus,
  Search,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  BookOpen,
  CheckCircle2,
  Clock3,
  CircleAlert,
} from 'lucide-react'
import './App.css'

const API_URL = import.meta.env.DEV
  ? 'http://localhost/Sistem%20Manajemen%20Tugas%20Mahasiswa/backend/index.php'
  : 'https://taskmanager-irfan.freehosting.dev/backend/index.php'

const initialForm = {
  title: '',
  category: '',
  description: '',
  priority: 'Medium',
  status: 'To Do',
  due_date: '',
}

function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)

  async function fetchTasks() {
    setLoading(true)

    try {
      const response = await fetch(API_URL)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data tugas.')
      }

      setTasks(result.data || [])
    } catch (error) {
      console.error(error)
      alert('Tidak dapat mengambil data dari server. Periksa koneksi API.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  function openAddModal() {
    setEditingTask(null)
    setForm(initialForm)
    setShowModal(true)
  }

  function openEditModal(task) {
    setEditingTask(task)
    setForm({
      title: task.title || '',
      category: task.category || '',
      description: task.description || '',
      priority: task.priority || 'Medium',
      status: task.status || 'To Do',
      due_date: task.due_date || '',
    })
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditingTask(null)
    setForm(initialForm)
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!form.title.trim()) {
      alert('Nama tugas wajib diisi.')
      return
    }

    const method = editingTask ? 'PUT' : 'POST'
    const url = editingTask
      ? `${API_URL}?id=${editingTask.id}`
      : API_URL

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menyimpan tugas.')
      }

      alert(editingTask ? 'Tugas berhasil diperbarui.' : 'Tugas berhasil ditambahkan.')
      closeModal()
      fetchTasks()
    } catch (error) {
      console.error(error)
      alert(error.message || 'Terjadi kesalahan saat menyimpan tugas.')
    }
  }

  async function handleDelete(id) {
    const confirmDelete = window.confirm('Yakin ingin menghapus tugas ini?')

    if (!confirmDelete) return

    try {
      const response = await fetch(`${API_URL}?id=${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus tugas.')
      }

      alert('Tugas berhasil dihapus.')
      fetchTasks()
    } catch (error) {
      console.error(error)
      alert(error.message || 'Terjadi kesalahan saat menghapus tugas.')
    }
  }

  const completed = tasks.filter((task) => task.status === 'Completed').length
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length
  const pending = tasks.filter((task) => task.status === 'To Do').length

  const filteredTasks = tasks.filter((task) => {
    const keyword = search.toLowerCase()

    const matchesSearch =
      (task.title || '').toLowerCase().includes(keyword) ||
      (task.category || '').toLowerCase().includes(keyword)

    const matchesFilter = filter === 'All' || task.status === filter

    return matchesSearch && matchesFilter
  })

  function formatDate(date) {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <main className="app">
      <aside className="sidebar">
        <h2 className="brand">
          Task<span>Manager.</span>
        </h2>

        <p className="menu-label">MENU UTAMA</p>

        <button
          type="button"
          className={`menu-item ${activePage === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActivePage('dashboard')}
        >
          <LayoutDashboard size={17} />
          Dashboard
        </button>

        <button
          type="button"
          className={`menu-item ${activePage === 'tasks' ? 'active' : ''}`}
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
            <h1>{activePage === 'dashboard' ? 'Dashboard' : 'Daftar Tugas'}</h1>
            <p>
              {activePage === 'dashboard'
                ? 'Kelola dan pantau seluruh tugas kuliah kamu.'
                : 'Lihat dan kelola seluruh tugas perkuliahanmu.'}
            </p>
          </div>

          <div className="profile">Mahasiswa</div>
        </header>

        {activePage === 'dashboard' && (
          <>
            <section className="welcome">
              <div>
                <p>SELAMAT DATANG</p>
                <h2>Atur tugasmu, capai targetmu.</h2>
                <span>Jangan lewatkan deadline tugas perkuliahanmu.</span>
              </div>
              <div className="welcome-icon">
                <CheckCircle2 size={30} />
              </div>
            </section>

            <section className="stats">
              <article className="stat-card">
                <ClipboardList size={19} />
                <p>Total Tugas</p>
                <h2>{tasks.length}</h2>
                <span>Semua tugas</span>
              </article>

              <article className="stat-card">
                <Clock3 size={19} />
                <p>Belum Dikerjakan</p>
                <h2>{pending}</h2>
                <span>To Do</span>
              </article>

              <article className="stat-card">
                <CircleAlert size={19} />
                <p>Sedang Dikerjakan</p>
                <h2>{inProgress}</h2>
                <span>In Progress</span>
              </article>

              <article className="stat-card">
                <CheckCircle2 size={19} />
                <p>Selesai</p>
                <h2>{completed}</h2>
                <span>Completed</span>
              </article>
            </section>
          </>
        )}

        <section className="task-section">
          <div className="section-heading">
            <div>
              <h2>Daftar Tugas</h2>
              <p>Pantau semua tugas perkuliahanmu.</p>
            </div>

            <button className="add-button" onClick={openAddModal}>
              <Plus size={17} />
              Tambah Tugas
            </button>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={17} />
              <input
                type="text"
                placeholder="Cari nama atau mata kuliah..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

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
                    <td colSpan="6" className="empty">Memuat data tugas...</td>
                  </tr>
                ) : filteredTasks.length > 0 ? (
                  filteredTasks.map((task) => (
                    <tr key={task.id}>
                      <td>{task.title}</td>
                      <td>
                        <BookOpen size={15} />
                        {task.category || '-'}
                      </td>
                      <td>
                        <span className={`priority ${task.priority?.toLowerCase()}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td>
                        <span className={`status ${task.status.replace(' ', '-').toLowerCase()}`}>
                          {task.status}
                        </span>
                      </td>
                      <td>
                        <CalendarDays size={14} />
                        {formatDate(task.due_date)}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-button"
                            title="Edit tugas"
                            onClick={() => openEditModal(task)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            className="delete-button"
                            title="Hapus tugas"
                            onClick={() => handleDelete(task.id)}
                          >
                            <Trash2 size={15} />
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
        </section>
      </section>

      {showModal && (
        <div className="modal-overlay">
          <div className="task-modal">
            <div className="modal-heading">
              <div>
                <h2>{editingTask ? 'Edit Tugas' : 'Tambah Tugas'}</h2>
                <p>Masukkan informasi tugas kuliah kamu.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={closeModal}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="task-form">
              <div className="form-group">
                <label htmlFor="title">Nama Tugas *</label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  placeholder="Masukkan nama tugas"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Mata Kuliah</label>
                <input
                  id="category"
                  type="text"
                  name="category"
                  placeholder="Contoh: Pemrograman Web"
                  value={form.category}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="description">Deskripsi</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Tambahkan deskripsi tugas"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label htmlFor="priority">Prioritas</label>
                <select
                  id="priority"
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="due_date">Deadline</label>
                <input
                  id="due_date"
                  type="date"
                  name="due_date"
                  value={form.due_date}
                  onChange={handleChange}
                />
              </div>

              <div className="modal-actions full-width">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeModal}
                >
                  Batal
                </button>

                <button type="submit" className="add-button">
                  {editingTask ? 'Simpan Perubahan' : 'Tambah Tugas'}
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
