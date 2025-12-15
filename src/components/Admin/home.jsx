import React from 'react';
import './style.css';
import HeaderSection from "./header";
import FooterSection from "./footer";
import AddStudent from './AddStudent';

/*import AddStudent from '../../../public/images/home-slide-1.jpg';*/
function HomeSection() {
  return (
    <>
    <HeaderSection />
      {/* Home Section */}
      <section className="home">
        <div className="swiper home-slider">
          <div className="swiper-wrapper">
            <section className="swiper-slide slide" style={{ background: "url(https://miro.medium.com/max/3840/1*OXEkganNIubkJ4kZ-kCDxg.png) no-repeat" }}>
              <div className="content">
                <h3>Smart School Surveillance-Based Guidance System !</h3>
                <p>School surveillance and student guidance system, featuring facial recognition, real-time communication, and comprehensive management modules for administrators, teachers, and parents.</p>
                <a href="Camers" className="btn">Start Surveillance </a>
              </div>
            </section>
            {/* Repeat similar sections for other slides */}
          </div>
          <div className="swiper-pagination"></div>
        </div>
      </section>

      

      <AddStudent/>
      
     
      <FooterSection/>
    </>
  );
}

export default HomeSection;
