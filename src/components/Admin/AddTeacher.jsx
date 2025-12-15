import React, { useState } from 'react';
import axios from 'axios';
import HeaderSection from "./header";
import FooterSection from "./footer";
import './style.css';

function AddTeacherForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [teacherClass, setTeacherClass] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post('http://localhost:5000/teachers/add', {
        name,
        email,
        class: teacherClass,
        password,
        confirmPassword,
      });

      if (response.data.success) {
        alert('Teacher added successfully');
        // Optionally, you can redirect the user to another page here
      } else {
        alert('Failed to add teacher');
      }
    } catch (error) {
      console.error('Error adding teacher:', error);
      alert('Failed to add teacher');
    }
  };

  return (
    <>
      <HeaderSection />
      <section className="heading-link">
        <h3>Add Teacher</h3>
        <p>
          {' '}
          <a href="home.html">home</a> / AddTeacher{' '}
        </p>
      </section>

      {/* Contact Section */}
      <section className="contact">
        {/* Contact Form */}
        <div className="row">
          <div className="image">
            <img src="https://img.freepik.com/free-photo/portrait-female-teacher-holding-notepad-green_140725-149619.jpg" alt="" />
          </div>

          {/* Contact Form */}
          <form onSubmit={handleSubmit}>
            <h3>Add Teacher</h3>
            <input 
              type="text" 
              placeholder="Name" 
              className="box" 
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input 
              type="email" 
              placeholder="Email" 
              className="box" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input 
              type="text" 
              placeholder="Class" 
              className="box" 
              value={teacherClass}
              onChange={(e) => setTeacherClass(e.target.value)}
            />
            <input 
              type="password" 
              placeholder="Password" 
              className="box" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <input 
              type="password" 
              placeholder="Confirm Password" 
              className="box" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <input type="submit" value="ADD" className="btn" />
          </form>
        </div>
      </section>
      <FooterSection />
    </>
  );
}

export default AddTeacherForm;
