import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  addStudent,
  updateStudent,
  deleteStudent,
  markAttendance,
  syncAttendanceAsync,
  setFilter,
  selectFilteredStudents,
  selectStudentPercentages,
} from './store';
import './App.css';

const SUBJECTS = ['React', 'AI & ML', 'Computer Vision', 'DBMS'];

export default function App() {
  const dispatch = useDispatch();
  const students = useSelector((state) => state.students.list);
  const filteredStudents = useSelector(selectFilteredStudents);
  const records = useSelector((state) => state.attendance.records);
  const syncStatus = useSelector((state) => state.attendance.syncStatus);
  const filters = useSelector((state) => state.filters);
  const studentStats = useSelector(selectStudentPercentages);

  const [tab, setTab] = useState('attendance'); // 'students' | 'attendance' | 'reports'

  // Student Form
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    id: '',
    name: '',
    department: 'BCA',
    semester: '7',
    section: 'A',
    email: '',
  });

  // Attendance Controls
  const [attDate, setAttDate] = useState('2026-12-12');
  const [attSubject, setAttSubject] = useState('React');
  const [attSem, setAttSem] = useState('7');
  const [attSec, setAttSec] = useState('A');

  // Report Filters
  const [repSubject, setRepSubject] = useState('All');
  const [repStart, setRepStart] = useState('2026-12-01');
  const [repEnd, setRepEnd] = useState('2026-12-31');

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.name.trim()) return;
    if (editingId) {
      dispatch(updateStudent(form));
      setEditingId(null);
    } else {
      if (students.some((s) => s.id === form.id.trim())) {
        alert('Student ID already exists!');
        return;
      }
      dispatch(addStudent({ ...form, id: form.id.trim() }));
    }
    setForm({ id: '', name: '', department: 'BCA', semester: '7', section: 'A', email: '' });
  };

  const handleEditClick = (stu) => {
    setEditingId(stu.id);
    setForm(stu);
  };

  // Students for selected class
  const classStudents = students.filter(
    (s) => s.semester === attSem && s.section === attSec
  );

  const getStatus = (studentId) => {
    const rec = records.find(
      (r) => r.studentId === studentId && r.subject === attSubject && r.date === attDate
    );
    return rec ? rec.status : '';
  };

  // Daily Summary for selected class
  const todayRecords = classStudents.map((s) => getStatus(s.id));
  const presentCount = todayRecords.filter((st) => st === 'P').length;
  const absentCount = todayRecords.filter((st) => st === 'A').length;
  const otherCount = todayRecords.filter((st) => st === 'PL' || st === 'E').length;

  // Filtered Report Records
  const reportRecords = records.filter((r) => {
    const matchSub = repSubject === 'All' || r.subject === repSubject;
    const matchDate = r.date >= repStart && r.date <= repEnd;
    return matchSub && matchDate;
  });

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Student ID', 'Name', 'Department', 'Semester', 'Total Classes', 'Attended', 'Absent', 'Percentage (%)'];
    const rows = studentStats.map((s) => [
      s.id, s.name, s.department, s.semester, s.total, s.attended, s.absent, `${s.percentage}%`,
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${attDate}.csv`;
    a.click();
  };

  return (
    <div className="att-app">
      <header className="att-header">
        <div>
          <h1>Student Attendance System</h1>
          <p>Redux Toolkit Centralized Attendance, Analytics & Reporting</p>
        </div>
        <nav className="att-nav">
          <button className={tab === 'attendance' ? 'active' : ''} onClick={() => setTab('attendance')}>
            Mark Attendance
          </button>
          <button className={tab === 'students' ? 'active' : ''} onClick={() => setTab('students')}>
            Students ({students.length})
          </button>
          <button className={tab === 'reports' ? 'active' : ''} onClick={() => setTab('reports')}>
            Reports & Charts
          </button>
        </nav>
      </header>

      {/* TAB 1: MARK ATTENDANCE */}
      {tab === 'attendance' && (
        <main>
          <div className="summary-grid">
            <div className="s-card blue"><span>Total Class Students</span><strong>{classStudents.length}</strong></div>
            <div className="s-card green"><span>Present (P)</span><strong>{presentCount}</strong></div>
            <div className="s-card red"><span>Absent (A)</span><strong>{absentCount}</strong></div>
            <div className="s-card orange"><span>Internship / Official (PL/E)</span><strong>{otherCount}</strong></div>
          </div>

          <div className="panel">
            <div className="controls-row">
              <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} />
              <select value={attSubject} onChange={(e) => setAttSubject(e.target.value)}>
                {SUBJECTS.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
              </select>
              <select value={attSem} onChange={(e) => setAttSem(e.target.value)}>
                <option value="5">Semester 5</option>
                <option value="7">Semester 7</option>
              </select>
              <select value={attSec} onChange={(e) => setAttSec(e.target.value)}>
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </select>
              <button
                className="save-btn"
                onClick={() => dispatch(syncAttendanceAsync(records))}
              >
                {syncStatus === 'loading' ? 'Saving...' : 'Save to Store'}
              </button>
            </div>

            {classStudents.length === 0 ? (
              <p className="empty-msg">No students registered in Semester {attSem} Section {attSec}.</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student Name</th>
                    <th>Dept</th>
                    <th>Mark Status (P / A / PL / E)</th>
                  </tr>
                </thead>
                <tbody>
                  {classStudents.map((stu) => {
                    const current = getStatus(stu.id);
                    return (
                      <tr key={stu.id}>
                        <td><strong>{stu.id}</strong></td>
                        <td>{stu.name}</td>
                        <td>{stu.department}</td>
                        <td>
                          <div className="status-btns">
                            {['P', 'A', 'PL', 'E'].map((code) => (
                              <button
                                key={code}
                                className={`st-btn ${code} ${current === code ? 'selected' : ''}`}
                                onClick={() =>
                                  dispatch(
                                    markAttendance({
                                      studentId: stu.id,
                                      subject: attSubject,
                                      date: attDate,
                                      status: code,
                                    })
                                  )
                                }
                              >
                                {code}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </main>
      )}

      {/* TAB 2: MANAGE STUDENTS */}
      {tab === 'students' && (
        <main className="two-col">
          <section className="panel">
            <h3>{editingId ? 'Edit Student' : 'Add New Student'}</h3>
            <form className="stu-form" onSubmit={handleStudentSubmit}>
              <input
                placeholder="Student ID (e.g. BCA105)"
                value={form.id}
                disabled={!!editingId}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                required
              />
              <input
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <div className="form-row">
                <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                  <option value="BCA">BCA</option>
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                </select>
                <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
                  <option value="5">Sem 5</option>
                  <option value="7">Sem 7</option>
                </select>
                <select value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>
                  <option value="A">Sec A</option>
                  <option value="B">Sec B</option>
                </select>
              </div>
              <button type="submit" className="save-btn">
                {editingId ? 'Update Student' : 'Add Student'}
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="controls-row">
              <input
                placeholder="Search by ID or Name..."
                value={filters.search}
                onChange={(e) => dispatch(setFilter({ field: 'search', value: e.target.value }))}
              />
              <select
                value={filters.department}
                onChange={(e) => dispatch(setFilter({ field: 'department', value: e.target.value }))}
              >
                <option value="All">All Depts</option>
                <option value="BCA">BCA</option>
                <option value="CSE">CSE</option>
              </select>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>
                      <strong>{s.name}</strong>
                      <div className="sub-text">{s.email}</div>
                    </td>
                    <td>{s.department} • S{s.semester}-{s.section}</td>
                    <td>
                      <button className="act-btn edit" onClick={() => handleEditClick(s)}>Edit</button>
                      <button className="act-btn del" onClick={() => dispatch(deleteStudent(s.id))}>Del</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </main>
      )}

      {/* TAB 3: REPORTS & CHARTS */}
      {tab === 'reports' && (
        <main>
          <div className="panel" style={{ marginBottom: '1.2rem' }}>
            <div className="controls-row">
              <label className="inline-label">
                Low Attendance Threshold (%):
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={filters.threshold}
                  onChange={(e) => dispatch(setFilter({ field: 'threshold', value: Number(e.target.value) }))}
                />
              </label>
              <select value={repSubject} onChange={(e) => setRepSubject(e.target.value)}>
                <option value="All">All Subjects</option>
                {SUBJECTS.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
              </select>
              <input type="date" value={repStart} onChange={(e) => setRepStart(e.target.value)} />
              <input type="date" value={repEnd} onChange={(e) => setRepEnd(e.target.value)} />
              <button className="save-btn" onClick={handleExportCSV}>Export CSV</button>
            </div>

            <h3 style={{ margin: '1rem 0' }}>Attendance Percentage Chart</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={studentStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(val) => `${val}%`} />
                <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                  {studentStats.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.percentage < filters.threshold ? '#ef4444' : '#16a34a'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel">
            <h3 style={{ marginBottom: '1rem' }}>
              Individual Attendance Summary (Filtered Records: {reportRecords.length})
            </h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Attended / Total</th>
                  <th>Percentage</th>
                  <th>Alert Status</th>
                </tr>
              </thead>
              <tbody>
                {studentStats.map((s) => {
                  const isLow = s.percentage < filters.threshold;
                  return (
                    <tr key={s.id} className={isLow ? 'low-row' : ''}>
                      <td>{s.id}</td>
                      <td><strong>{s.name}</strong></td>
                      <td>{s.attended} / {s.total}</td>
                      <td><strong>{s.percentage}%</strong></td>
                      <td>
                        <span className={isLow ? 'badge red' : 'badge green'}>
                          {isLow ? `Below ${filters.threshold}%` : 'Good Standing'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </main>
      )}
    </div>
  );
}