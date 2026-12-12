import React, { useState } from 'react';
import './App.css';
import Header from './components/Header';
import StudentList from './components/StudentList';
import Footer from './components/Footer';

function App() {
  const initialStudents = [
    {
      name: 'Aarav Sharma',
      rollNumber: 'BCA202301',
      department: 'BCA',
      semester: '6th',
      cgpa: 8.7,
      photo: 'https://i.pravatar.cc/150?img=11',
    },
    {
      name: 'Priya Sen',
      rollNumber: 'BCA202302',
      department: 'BCA',
      semester: '6th',
      cgpa: 9.4,
      photo: 'https://i.pravatar.cc/150?img=5',
    },
    {
      name: 'Rohan Das',
      rollNumber: 'BCA202303',
      department: 'BCA',
      semester: '4th',
      cgpa: 7.9,
      photo: 'https://i.pravatar.cc/150?img=12',
    },
    {
      name: 'Ananya Roy',
      rollNumber: 'BCA202304',
      department: 'BCA',
      semester: '8th',
      cgpa: 9.1,
      photo: 'https://i.pravatar.cc/150?img=9',
    },
  ];

  const [students, setStudents] = useState(initialStudents);
  const [sortOrder, setSortOrder] = useState('desc');

  const handleSortByCGPA = () => {
    const sorted = [...students].sort((a, b) =>
      sortOrder === 'desc' ? b.cgpa - a.cgpa : a.cgpa - b.cgpa
    );
    setStudents(sorted);
    setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
  };

  return (
    <div className="app-container">
      <Header title="Student Information Portal" />

      <main className="main-content">
        <div className="controls">
          <button onClick={handleSortByCGPA} className="sort-btn">
            Sort by CGPA ({sortOrder === 'desc' ? 'High to Low' : 'Low to High'})
          </button>
        </div>

        <StudentList students={students} />
      </main>

      <Footer text="© 2026 Student Information Portal" />
    </div>
  );
}

export default App;