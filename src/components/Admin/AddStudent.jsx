
import React from 'react';
import './style.css';

function AddStudent() {
    return (
      <>
    
        <section className="heading-link">
          
        </section>
  
        <section className="courses">
          <h1 className="heading"></h1>
          <div className="box-container">
            {/* add student */}
            <div className="box">
              <div className="image">
                <img src="https://img.freepik.com/premium-photo/happy-smiling-boy-preparing-school_127093-2809.jpg" alt="" />
              </div>
              <div className="content">
                <h3>Add Student</h3>
                <p>
                Input, update, and delete student details, facilitating effective class and student.
                </p>
                <a href=" add_StudentForm" className="btn">
                 Add Student
                </a>
               
              </div>
            </div>
  
            {/* add teacher */}
            <div className="box">
              <div className="image">
                <img src="https://img.freepik.com/free-photo/portrait-female-teacher-holding-notepad-green_140725-149619.jpg" alt="" />
              </div>
              <div className="content">
                <h3>Add Teachers</h3>
                <p>
                Interface with necessary input fields, ensuring a seamless experience for administrators to input teacher details.
                </p>
                <a href="AddTeacher" className="btn">
                 Add Teacher
                </a>
                
              </div>
            </div>
            
           
          </div>
  
        
        </section>
    
      </>
    );
  }
  
  export default AddStudent;
  