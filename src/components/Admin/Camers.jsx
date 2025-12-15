import React, { useState, useRef, useEffect } from 'react';
import './style.css';
import HeaderSection from "./header";
import FooterSection from "./footer";
import axios from 'axios';

function CameraSection() {
  const videoRefs = [useRef(null), useRef(null), useRef(null)]; // Array of video element references
  const [isProcessing, setIsProcessing] = useState(false); // State to track if face recognition is in progress

  const startSurveillance = async () => {
    try {
      setIsProcessing(true); // Set state to indicate face recognition is in progress

      // Call the backend API to start face recognition
      const response = await axios.get('http://localhost:5000/start-face-recognition');
      const data = response.data;

      if (data.success) {
        console.log(data.message); // Logging the response message received from the backend
      } else {
        console.error('Error starting surveillance:', data.message);
      }
    } catch (error) {
      console.error('Error starting surveillance:', error);
    } finally {
      setIsProcessing(false); // Reset state after face recognition is complete
    }
  };

  return (
    <>
      <HeaderSection />
      <section className="heading-link">
        <h3>Cameras</h3>
        <p>
          <a href="home.html">home</a> / Cameras{' '}
        </p>
      </section>

      <section className="courses">
        <h1 className="heading">Cameras on Ground Floor</h1>
        <div className="box-container">
          {videoRefs.map((videoRef, index) => (
            <div className="box" key={index}>
              <div className="image">
                {/* Video element to display the video feed */}
                <video ref={videoRef} autoPlay playsInline className="video"></video>
              </div>
              <div className="content">
                <p>
                  Camera {index + 1} on Ground floor
                </p>
                <button className="btn" onClick={startSurveillance} disabled={isProcessing}>
                  {isProcessing ? 'Processing...' : 'Start Surveillance'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
      <FooterSection />
    </>
  );
}

export default CameraSection;
