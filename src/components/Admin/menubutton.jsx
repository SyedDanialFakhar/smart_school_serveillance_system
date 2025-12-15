// components/MenuButton.js

import React from 'react';
import './style.css';
const MenuButton = ({ onClick, isActive }) => {
  return (
    <div className={`menu-btn ${isActive ? 'active' : ''}`} onClick={onClick}>
      <i className="fas fa-bars"></i>
    </div>
  );
};

export default MenuButton;
