import React, { useState, useEffect } from "react";
import HeaderSection from "./header";
import FooterSection from "./footer";
import axios from 'axios';

function TeachersList() {
  const [teachers, setTeachers] = useState([]);
  const [hoveredButton, setHoveredButton] = useState(null);

  useEffect(() => {
    async function fetchTeachers() {
      try {
        const response = await axios.get('http://localhost:5000/teachers/all');
        console.log(response.data.teachers); // Debug: Check fetched teachers
        setTeachers(response.data.teachers);
      } catch (error) {
        console.error('Error fetching teachers:', error);
      }
    }
    fetchTeachers();
  }, []);

  const handleDelete = async (teacherId) => {
    console.log(`Attempting to delete teacher with ID: ${teacherId}`);
    try {
      const response = await axios.delete(`http://localhost:5000/teachers/${teacherId}`);
      console.log(`Teacher with ID ${teacherId} deleted successfully`);
      setTeachers(prevTeachers => prevTeachers.filter(teacher => teacher._id !== teacherId));
    } catch (error) {
      console.error(`Error deleting teacher with ID ${teacherId}:`, error);
    }
  };

  const handleEdit = (teacherId) => {
    console.log(`Editing teacher with ID: ${teacherId}`);
    // Implement your edit logic here
  };

  return (
    <div>
      <HeaderSection />
      <h1 style={{ textAlign: 'center', color: 'blue' }}>Teachers List</h1>
      <ul style={{ listStyleType: 'none', padding: 0 }}>
        {teachers.map(teacher => (
          <li key={teacher._id} style={{ marginBottom: '20px', border: '2px solid #ccc', padding: '10px', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ flex: '1 1 0%', display: 'flex', flexDirection: 'column', fontSize: '20px' }}>
                <p style={{ marginBottom: '5px' }}><span style={{ fontWeight: 'bold' }}>Name:</span> {teacher.name}</p>
                <p style={{ marginBottom: '5px' }}><span style={{ fontWeight: 'bold' }}>Email:</span> {teacher.email}</p>
                <p style={{ marginBottom: '5px' }}><span style={{ fontWeight: 'bold' }}>Class:</span> {teacher.class}</p>
              </div>
              <div>
                <button
                  style={{
                    display: 'inline-block',
                    marginTop: '1rem',
                    padding: '1rem 3rem',
                    fontSize: '1.8rem',
                    border: '0.1rem solid #ff6347',
                    background: hoveredButton === `delete-${teacher._id}` ? '#ff6347' : '#f0fdfa',
                    color: hoveredButton === `delete-${teacher._id}` ? '#fff' : '#ff6347',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    marginRight: '10px',
                    transition: 'background 0.3s, color 0.3s'
                  }}
                  onMouseEnter={() => setHoveredButton(`delete-${teacher._id}`)}
                  onMouseLeave={() => setHoveredButton(null)}
                  onClick={() => handleDelete(teacher._id)}
                >
                  Delete
                </button>
                <button
                  style={{
                    display: 'inline-block',
                    marginTop: '1rem',
                    padding: '1rem 3rem',
                    fontSize: '1.8rem',
                    border: '0.1rem solid #0eb582',
                    background: hoveredButton === `edit-${teacher._id}` ? '#0eb582' : '#f0fdfa',
                    color: hoveredButton === `edit-${teacher._id}` ? '#fff' : '#0eb582',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    transition: 'background 0.3s, color 0.3s'
                  }}
                  onMouseEnter={() => setHoveredButton(`edit-${teacher._id}`)}
                  onMouseLeave={() => setHoveredButton(null)}
                  onClick={() => handleEdit(teacher._id)}
                >
                  Edit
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

export default TeachersList;
