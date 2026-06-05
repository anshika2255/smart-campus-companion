// Students Management Page
// Admin can view, add, edit, delete, and search students
// Displays all registered students in a table format
// Includes form validation for adding/editing students

import React, { useState, useEffect } from 'react';
import {
  getAllStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  searchStudents,
} from '../services/api';
import '../styles/Students.css';

function Students() {
  // State variables for students list and form
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form data state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    year: '',
  });

  // Load students on component mount
  useEffect(() => {
    loadStudents();
  }, []);

  // Fetch all students from API
  const loadStudents = async () => {
    setLoading(true);
    setError('');
    const result = await getAllStudents();
    
    if (result.success) {
      setStudents(result.data);
    } else {
      setError('Failed to load students: ' + result.error);
    }
    setLoading(false);
  };

  // Handle search
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      loadStudents();
      return;
    }

    setLoading(true);
    const result = await searchStudents(searchQuery);
    
    if (result.success) {
      setStudents(result.data);
    } else {
      setError('Search failed: ' + result.error);
    }
    setLoading(false);
  };

  // Handle form input changes
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validate form data
  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.department || !formData.year) {
      setError('Please fill in all fields');
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    return true;
  };

  // Handle form submission for add/edit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (editingId) {
        // Update existing student
        const result = await updateStudent(editingId, {
          name: formData.name,
          email: formData.email,
          department: formData.department,
          year: parseInt(formData.year),
        });

        if (result.success) {
          loadStudents();
          resetForm();
        } else {
          setError('Failed to update student: ' + result.error);
        }
      } else {
        // Add new student
        const result = await addStudent(
          formData.name,
          formData.email,
          formData.department,
          parseInt(formData.year)
        );

        if (result.success) {
          loadStudents();
          resetForm();
        } else {
          setError('Failed to add student: ' + result.error);
        }
      }
    } catch (err) {
      setError('An error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      department: '',
      year: '',
    });
    setShowForm(false);
    setEditingId(null);
  };

  // Handle edit button
  const handleEdit = (student) => {
    setFormData({
      name: student.name,
      email: student.email,
      department: student.department,
      year: student.year,
    });
    setEditingId(student.id);
    setShowForm(true);
  };

  // Handle delete button
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setLoading(true);
      const result = await deleteStudent(id);
      
      if (result.success) {
        loadStudents();
      } else {
        setError('Failed to delete student: ' + result.error);
      }
      setLoading(false);
    }
  };

  return (
    <div className="students-container">
      <h1>Student Management</h1>

      {error && <div className="error-message">{error}</div>}

      {/* Search Section */}
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search students by name or email..."
          value={searchQuery}
          onChange={(e) => {
          setSearchQuery(e.target.value);

        if (e.target.value === '') {
    loadStudents();
  }
}}
          className="search-input"
        />
        <button type="submit" className="search-btn">Search</button>
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              loadStudents();
            }}
            className="clear-btn"
          >
            Clear
          </button>
        )}
      </form>

      {/* Add Student Button */}
      {!showForm && (
        <button onClick={() => setShowForm(true)} className="add-btn">
          + Add New Student
        </button>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <form onSubmit={handleFormSubmit} className="add-form">
          <h3>{editingId ? 'Edit Student' : 'Add New Student'}</h3>

          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder="Student name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleFormChange}
              placeholder="Student email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="department">Department</label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleFormChange}
              required
            >
              <option value="">Select Department</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Electronics Engineering">Electronics Engineering</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
              <option value="Civil Engineering">Civil Engineering</option>
              <option value="Electrical Engineering">Electrical Engineering</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="year">Year</label>
            <select
              id="year"
              name="year"
              value={formData.year}
              onChange={handleFormChange}
              required
            >
              <option value="">Select Year</option>
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </select>
          </div>

          <div className="form-buttons">
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Saving...' : editingId ? 'Update Student' : 'Add Student'}
            </button>
            <button type="button" onClick={resetForm} className="cancel-btn">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Students Table */}
      <div className="students-table-container">
        {loading && !showForm ? (
          <p>Loading students...</p>
        ) : students.length === 0 ? (
          <p>No students found</p>
        ) : (
          <table className="students-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Year</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map(student => (
                <tr key={student.id}>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.department}</td>
                  <td>{student.year}</td>
                  <td className="actions">
                    <button
                      onClick={() => handleEdit(student)}
                      className="edit-btn"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(student.id)}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Students;  