import React from 'react';

export interface HeaderProps {
  className?: string;
}

export const Header = ({ className = '' }: HeaderProps) => {
  return (
    <div className={`header-container glass-panel animate-slide-up ${className}`.trim()}>
      <div className="header-title">Team Workspace</div>
      <div className="header-profile">
        <button className="primary-button">Invite Member</button>
        <div className="avatar">JD</div>
      </div>
    </div>
  );
};
