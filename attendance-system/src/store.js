import {
  configureStore,
  createSlice,
  createAsyncThunk,
  createSelector,
} from '@reduxjs/toolkit';

// 1. Custom Logger Middleware
const loggerMiddleware = () => (next) => (action) => {
  console.log('[Attendance Redux]:', action.type, action.payload ?? '');
  return next(action);
};

// Initial Sample Students
const DEFAULT_STUDENTS = [
  { id: 'BCA101', name: 'Soumajit Ghosh', department: 'BCA', semester: '7', section: 'A', email: 'soumajit@college.edu' },
  { id: 'BCA102', name: 'Aarav Sen', department: 'BCA', semester: '7', section: 'A', email: 'aarav@college.edu' },
  { id: 'BCA103', name: 'Priya Das', department: 'BCA', semester: '7', section: 'A', email: 'priya@college.edu' },
  { id: 'BCA104', name: 'Rohan Roy', department: 'BCA', semester: '7', section: 'B', email: 'rohan@college.edu' },
  { id: 'CSE201', name: 'Sneha Paul', department: 'CSE', semester: '5', section: 'A', email: 'sneha@college.edu' },
];

const DEFAULT_RECORDS = [
  { id: 'BCA101_React_2026-12-10', studentId: 'BCA101', subject: 'React', date: '2026-12-10', status: 'P' },
  { id: 'BCA102_React_2026-12-10', studentId: 'BCA102', subject: 'React', date: '2026-12-10', status: 'A' },
  { id: 'BCA103_React_2026-12-10', studentId: 'BCA103', subject: 'React', date: '2026-12-10', status: 'PL' },
  { id: 'BCA101_React_2026-12-11', studentId: 'BCA101', subject: 'React', date: '2026-12-11', status: 'P' },
  { id: 'BCA102_React_2026-12-11', studentId: 'BCA102', subject: 'React', date: '2026-12-11', status: 'A' },
  { id: 'BCA103_React_2026-12-11', studentId: 'BCA103', subject: 'React', date: '2026-12-11', status: 'E' },
];

const loadLS = (key, fallback) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

// Simulated Async Thunk (Save Attendance)
export const syncAttendanceAsync = createAsyncThunk(
  'attendance/syncAsync',
  async (records) => {
    await new Promise((res) => setTimeout(res, 400));
    localStorage.setItem('att_records', JSON.stringify(records));
    return records;
  }
);

// 2. Students Slice
const studentsSlice = createSlice({
  name: 'students',
  initialState: {
    list: loadLS('att_students', DEFAULT_STUDENTS),
  },
  reducers: {
    addStudent: (state, action) => {
      state.list.push(action.payload);
      localStorage.setItem('att_students', JSON.stringify(state.list));
    },
    updateStudent: (state, action) => {
      const idx = state.list.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.list[idx] = action.payload;
        localStorage.setItem('att_students', JSON.stringify(state.list));
      }
    },
    deleteStudent: (state, action) => {
      state.list = state.list.filter((s) => s.id !== action.payload);
      localStorage.setItem('att_students', JSON.stringify(state.list));
    },
  },
});

export const { addStudent, updateStudent, deleteStudent } = studentsSlice.actions;

// 3. Attendance Slice (Prevents duplicates for same student + subject + date)
const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: {
    records: loadLS('att_records', DEFAULT_RECORDS),
    syncStatus: 'idle',
  },
  reducers: {
    markAttendance: (state, action) => {
      const { studentId, subject, date, status } = action.payload;
      const key = `${studentId}_${subject}_${date}`;
      const existing = state.records.find((r) => r.id === key);
      if (existing) {
        existing.status = status;
      } else {
        state.records.push({ id: key, studentId, subject, date, status });
      }
      localStorage.setItem('att_records', JSON.stringify(state.records));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(syncAttendanceAsync.pending, (state) => {
        state.syncStatus = 'loading';
      })
      .addCase(syncAttendanceAsync.fulfilled, (state) => {
        state.syncStatus = 'saved';
      })
      .addCase(syncAttendanceAsync.rejected, (state) => {
        state.syncStatus = 'failed';
      });
  },
});

export const { markAttendance } = attendanceSlice.actions;

// 4. Filters Slice
const filtersSlice = createSlice({
  name: 'filters',
  initialState: {
    search: '',
    department: 'All',
    semester: 'All',
    section: 'All',
    threshold: 45,
  },
  reducers: {
    setFilter: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
  },
});

export const { setFilter } = filtersSlice.actions;

// 5. Memoized Selectors
export const selectFilteredStudents = createSelector(
  [(state) => state.students.list, (state) => state.filters],
  (students, filters) =>
    students.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        s.id.toLowerCase().includes(filters.search.toLowerCase());
      const matchDept = filters.department === 'All' || s.department === filters.department;
      const matchSem = filters.semester === 'All' || s.semester === filters.semester;
      const matchSec = filters.section === 'All' || s.section === filters.section;
      return matchSearch && matchDept && matchSem && matchSec;
    })
);

export const selectStudentPercentages = createSelector(
  [(state) => state.students.list, (state) => state.attendance.records],
  (students, records) =>
    students.map((student) => {
      const stuRecords = records.filter((r) => r.studentId === student.id);
      const total = stuRecords.length;
      // P, PL (Internship), E (Official Engagement) count as attended
      const attended = stuRecords.filter((r) => ['P', 'PL', 'E'].includes(r.status)).length;
      const absent = stuRecords.filter((r) => r.status === 'A').length;
      const percentage = total === 0 ? 0 : Math.round((attended / total) * 100);
      return { ...student, total, attended, absent, percentage };
    })
);

// 6. Configure Store
export const store = configureStore({
  reducer: {
    students: studentsSlice.reducer,
    attendance: attendanceSlice.reducer,
    filters: filtersSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(loggerMiddleware),
});