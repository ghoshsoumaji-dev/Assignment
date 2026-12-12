import React from 'react';

function Header() {
  return (
    <header className="header">
      <div className="logo">Soumajit Ghosh</div>
      <nav className="navbar">
        <a href="#about">About</a>
        <a href="#education">Education</a>
        <a href="#skills">Skills</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}

export default Header;