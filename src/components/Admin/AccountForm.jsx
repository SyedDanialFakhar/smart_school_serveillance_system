import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './style.css';

function AccountForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function submit(e) {
    e.preventDefault();

    try {
      const response = await axios.post('http://localhost:5000/login', {
        email,
        password,
      });

      if (response.data.success) {
        // Redirect to admin dashboard upon successful login
        navigate('/admin/dashboard');
        notify(response.data.message);
      } else {
        notifyError(response.data.message);
      }
    } catch (error) {
      notifyError('Something went wrong');
    }
  }

  const notify = (message) => {
    toast.success(message);
  };

  const notifyError = (message) => {
    toast.error(message);
  };

  return (
    <>
      <section className="heading-link">
        <h3>Admin Login</h3>
      </section>
      <section className="contact">
        <div className="row">
          <div className="image">
            <img src="images/contact-img.png" alt="" />
          </div>
          <form onSubmit={submit}> {/* Use onSubmit instead of onClick */}
            <h3>Login</h3>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email"
              className="box"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password"
              className="box"
            />
            <input type="submit" value="Login" className="btn" /> {/* Remove onClick */}
          </form>
        </div>
      </section>
      <ToastContainer />
    </>
  );
}

export default AccountForm;
