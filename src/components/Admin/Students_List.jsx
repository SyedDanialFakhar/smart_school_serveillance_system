import React, { useState, useEffect } from "react";
import HeaderSection from "./header";
import FooterSection from "./footer";
import axios from 'axios';

function StudentsList() {
  const [students, setStudents] = useState([]);
  const [hoveredButton, setHoveredButton] = useState(null);

  useEffect(() => {
    async function fetchStudents() {
      try {
        const response = await axios.get('http://localhost:5000/students/all');
        console.log(response.data.students); // Debug: Check fetched students
        setStudents(response.data.students);
      } catch (error) {
        console.error('Error fetching students:', error);
      }
    }
    fetchStudents();
  }, []);

  const handleEdit = (studentId) => {
    console.log(`Editing student with ID: ${studentId}`);
    // Implement your edit logic here
  };

  const handleDelete = async (studentId) => {
    console.log(`Attempting to delete student with ID: ${studentId}`); // Debug: Check student ID to delete
    try {
      const response = await axios.delete(`http://localhost:5000/students/${studentId}`);
      console.log(`Student with ID ${studentId} deleted successfully`);
      setStudents(prevStudents => prevStudents.filter(student => student._id !== studentId));
    } catch (error) {
      console.error(`Error deleting student with ID ${studentId}:`, error);
    }
  };

  return (
    <div>
      <HeaderSection />
      <h1 style={{ textAlign: 'center', color: 'blue' }}>Students List</h1>
      <ul style={{ listStyleType: 'none', padding: 0 }}>
        {students.map(student => (
          <li key={student._id} style={{ marginBottom: '20px', border: '2px solid #ccc', padding: '10px', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ flex: '0 0 auto', marginRight: '20px' }}>
                <img src={student.image_url} alt={student.name} style={{ maxWidth: '100px', borderRadius: '5px' }} />
              </div>
              <div style={{ flex: '1 1 0%', display: 'flex', flexDirection: 'row', fontSize: '20px' }}>
                <p style={{ marginBottom: '5px', marginRight: '20px' }}><span style={{ fontWeight: 'bold' }}>Name:</span> {student.name}</p>
                <p style={{ marginBottom: '5px', marginRight: '20px' }}><span style={{ fontWeight: 'bold' }}>Guardian Name:</span> {student.guardian_name}</p>
                <p style={{ marginBottom: '5px', marginRight: '20px' }}><span style={{ fontWeight: 'bold' }}>Roll Number:</span> {student.roll_number}</p>
                <p style={{ marginBottom: '5px' }}><span style={{ fontWeight: 'bold' }}>Class:</span> {student.student_class}</p>
              </div>
              <div>
                <button
                  style={{
                    display: 'inline-block',
                    marginTop: '1rem',
                    padding: '1rem 3rem',
                    fontSize: '1.8rem',
                    border: '0.1rem solid #0eb582',
                    background: hoveredButton === `edit-${student._id}` ? '#0eb582' : '#f0fdfa',
                    color: hoveredButton === `edit-${student._id}` ? '#fff' : '#0eb582',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    marginRight: '10px',
                    transition: 'background 0.3s, color 0.3s'
                  }}
                  onMouseEnter={() => setHoveredButton(`edit-${student._id}`)}
                  onMouseLeave={() => setHoveredButton(null)}
                  onClick={() => handleEdit(student._id)}
                >
                  Edit
                </button>
                <button
                  style={{
                    display: 'inline-block',
                    marginTop: '1rem',
                    padding: '1rem 3rem',
                    fontSize: '1.8rem',
                    border: '0.1rem solid #ff6347',
                    background: hoveredButton === `delete-${student._id}` ? '#ff6347' : '#f0fdfa',
                    color: hoveredButton === `delete-${student._id}` ? '#fff' : '#ff6347',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    transition: 'background 0.3s, color 0.3s'
                  }}
                  onMouseEnter={() => setHoveredButton(`delete-${student._id}`)}
                  onMouseLeave={() => setHoveredButton(null)}
                  onClick={() => handleDelete(student._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <FooterSection />
    </div>
  );
}

export default StudentsList;
