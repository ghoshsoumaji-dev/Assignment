import React, { useState } from 'react';
import './App.css';

function App() {
  const [employees, setEmployees] = useState([
    {
      id: 'EMP001',
      name: 'Ramesh Mondal',
      department: 'Crop Production',
      gender: 'Male',
      phone: '9876543210',
      localAddress: 'Barasat, Kolkata',
      permanentAddress: 'Nadia, West Bengal',
    },
    {
      id: 'EMP002',
      name: 'Sita Devi',
      department: 'Dairy & Livestock',
      gender: 'Female',
      phone: '9123456780',
      localAddress: 'Belgharia, Kolkata',
      permanentAddress: 'Hooghly, West Bengal',
    },
  ]);

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    department: 'Crop Production',
    gender: 'Male',
    phone: '',
    localAddress: '',
    permanentAddress: '',
  });

  const [editIndex, setEditIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  const departments = ['Crop Production', 'Dairy & Livestock', 'Machinery', 'Management'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.id) {
      alert('Please enter Employee ID and Name');
      return;
    }

    if (editIndex !== null) {
      const updated = [...employees];
      updated[editIndex] = formData;
      setEmployees(updated);
      setEditIndex(null);
    } else {
      setEmployees([...employees, formData]);
    }

    setFormData({
      id: '',
      name: '',
      department: 'Crop Production',
      gender: 'Male',
      phone: '',
      localAddress: '',
      permanentAddress: '',
    });
  };

  const handleEdit = (index) => {
    setFormData(employees[index]);
    setEditIndex(index);
  };

  const handleDelete = (index) => {
    setEmployees(employees.filter((_, i) => i !== index));
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'All' || emp.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="container">
      <header className="header">
        <h1>Farm Employee Directory</h1>
        <span className="badge">Total Employees: {filteredEmployees.length}</span>
      </header>

      {/* Add / Edit Form */}
      <form className="emp-form" onSubmit={handleSubmit}>
        <h2>{editIndex !== null ? 'Edit Employee' : 'Add New Employee'}</h2>
        <div className="form-grid">
          <input
            type="text"
            name="id"
            placeholder="Employee ID (e.g. EMP003)"
            value={formData.id}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <select name="department" value={formData.department} onChange={handleChange}>
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <select name="gender" value={formData.gender} onChange={handleChange}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="localAddress"
            placeholder="Local Address"
            value={formData.localAddress}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="permanentAddress"
            placeholder="Permanent Address"
            value={formData.permanentAddress}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit" className="submit-btn">
          {editIndex !== null ? 'Update Employee' : 'Add Employee'}
        </button>
      </form>

      {/* Search & Department Filter */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by Name or Employee ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
          <option value="All">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>

      {/* Employee List */}
      {filteredEmployees.length === 0 ? (
        <p className="empty-msg">No employees found.</p>
      ) : (
        <div className="emp-grid">
          {filteredEmployees.map((emp, index) => (
            <div key={emp.id + index} className="emp-card">
              <h3>{emp.name} <span>({emp.id})</span></h3>
              <p><strong>Department:</strong> {emp.department}</p>
              <p><strong>Gender:</strong> {emp.gender}</p>
              <p><strong>Phone:</strong> {emp.phone}</p>
              <p><strong>Local Address:</strong> {emp.localAddress}</p>
              <p><strong>Permanent Address:</strong> {emp.permanentAddress}</p>
              <div className="card-actions">
                <button className="edit-btn" onClick={() => handleEdit(index)}>Edit</button>
                <button className="delete-btn" onClick={() => handleDelete(index)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;