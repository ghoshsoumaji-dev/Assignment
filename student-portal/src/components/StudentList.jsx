import React from 'react';
import StudentCard from './StudentCard';

function StudentList({ students }) {
  return (
    <div className="student-grid">
      {students.map((student) => (
        <StudentCard key={student.rollNumber} student={student} />
      ))}
    </div>
  );
}

export default StudentList;