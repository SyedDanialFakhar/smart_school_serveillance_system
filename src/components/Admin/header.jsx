// Header.js (Header Component)

import React from 'react';
import './style.css';
import AccountForm from './AccountForm';
function HeaderComponent() {
  return (
    <>
      {/* Header Section */}
      <header className="header">
        <a href="#" className="logo"> <i className="fas fa-lightbulb"></i> CAMPUS HEEPER </a>
        <nav className="navbar">
          <div id="close-navbar" className="fas fa-times"></div>
          <a href="dashboard">home</a>
          <a href="Camers">Cameras</a>
          <a href="add_StudentForm">AddStudent</a>
          <a href="AddTeacher">AddTeacher</a>
          <a href="StudentsList">Student List</a>
          <a href="TeacherList">Teacher List</a>
          <a href="/">Logout</a>
        </nav>
        
      </header>

      {/* Account Form Section */}
      <div className="account-form">
        <div id="close-form" className="fas fa-times"></div>
        <div className="buttons">
          <span className="btn active login-btn">login</span>
          <span className="btn register-btn">register</span>
        </div>
        <form className="login-form active" action="">
          <h3>login now</h3>
          <input type="email" placeholder="enter your email" className="box" />
          <input type="password" placeholder="enter your password" className="box" />
          <div className="flex">
            <input type="checkbox" name="" id="remember-me" />
            <label htmlFor="remember-me">remember me</label>
            <a href="#">forgot password?</a>
          </div>
          <input type="submit" value="login now" className="btn" />
        </form>
        <form className="register-form" action="">
          <h3>register now</h3>
          <input type="email" placeholder="enter your email" className="box" />
          <input type="password" placeholder="enter your password" className="box" />
          <input type="password" placeholder="confirm your password" className="box" />
          <input type="submit" value="register now" className="btn" />
        </form>
      </div>
    
    </>
  );
}

export default HeaderComponent;
