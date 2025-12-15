import React, { useState } from 'react';
import axios from 'axios';
import HeaderSection from "./header";
import FooterSection from "./footer";

function AddStudentForm() {
  const [name, setName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('guardianName', guardianName);
      formData.append('guardianEmail', guardianEmail); // Added guardian email
      formData.append('rollNumber', rollNumber);
      formData.append('class', studentClass);
      formData.append('file', file);

      const response = await axios.post('http://localhost:5000/students/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setImageUrl(response.data.imageUrl);
      setName('');
      setGuardianName('');
      setGuardianEmail('');
      setRollNumber('');
      setStudentClass('');
      setFile(null);
      alert('Student added successfully');
    } catch (error) {
      console.error('Error adding student:', error);
      alert('Failed to add student');
    }
  };

  const handleDelete = () => {
    // Implement delete functionality here
    
    console.log('Delete button clicked');
  };

  return (
    <>
      <HeaderSection />
      <section className="contact">
        <div className="row">
          <div className="image">
            <img src={imageUrl ? imageUrl : 'https://img.freepik.com/premium-photo/happy-smiling-boy-preparing-school_127093-2809.jpg'} alt="" />
          </div>
          <form onSubmit={handleSubmit}>
            <h3>Add Student</h3>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="box" required />
            <input type="text" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} placeholder="Guardian Name" className="box" required />
            <input type="email" value={guardianEmail} onChange={(e) => setGuardianEmail(e.target.value)} placeholder="Guardian Email" className="box" required /> {/* Added guardian email */}
            <input type="text" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} placeholder="Roll Number" className="box" required />
            <input type="text" value={studentClass} onChange={(e) => setStudentClass(e.target.value)} placeholder="Class" className="box" required />
            <input type="file" onChange={handleFileChange} accept="image/*" className="box" placeholder="Image of student "/>
            <input type="submit" value="Add" className="btn" />
            <button 
                type="button" 
                onClick={handleDelete} 
                className="btn"
                style={{ marginLeft: '10px' }} // Inline CSS for margin-left
              >
                Delete
              </button>
          </form>
        </div>
      </section>
      <FooterSection />
    </>
  );
}

export default AddStudentForm;
