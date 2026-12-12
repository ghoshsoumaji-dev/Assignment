import React from 'react';

function Skills() {
  const skills = ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Python', 'Git & GitHub'];

  return (
    <section id="skills" className="section">
      <h2>Skills</h2>
      <div className="skills-grid">
        {skills.map((skill, index) => (
          <div key={index} className="skill-badge">
            {skill}
          </div>
        ))}
      </div>
    </section>
  );
}

export default Skills;