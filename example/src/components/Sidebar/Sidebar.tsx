import React from 'react';

export interface SidebarProps {
  className?: string;
}

export const Sidebar = ({ className = '' }: SidebarProps) => {
  return (
    <div className={`sidebar-container ${className}`.trim()}>
      <div className="sidebar-logo">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        NEXUS
      </div>
      <ul className="nav-menu">
        <li className="nav-item active">Dashboard</li>
        <li className="nav-item">Projects</li>
        <li className="nav-item">Team</li>
        <li className="nav-item">Analytics</li>
        <li className="nav-item">Settings</li>
      </ul>
    </div>
  );
};
