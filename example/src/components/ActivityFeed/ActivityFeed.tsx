import React from 'react';

export interface ActivityFeedProps {
  className?: string;
}

export const ActivityFeed = ({ className = '' }: ActivityFeedProps) => {
  return (
    <div className={`activity-feed glass-panel animate-slide-up animate-delay-3 ${className}`.trim()}>
      <div className="activity-header">Recent Activity</div>
      <div className="activity-list">
        <div className="activity-item">
          <div className="activity-dot"></div>
          <div className="activity-text"><span>Sarah Lee</span> pushed to main branch</div>
          <div className="activity-time">2 mins ago</div>
        </div>
        <div className="activity-item">
          <div className="activity-dot"></div>
          <div className="activity-text"><span>John Doe</span> commented on PR #42</div>
          <div className="activity-time">1 hr ago</div>
        </div>
        <div className="activity-item">
          <div className="activity-dot"></div>
          <div className="activity-text"><span>Frontend Team</span> deployed v1.1.0 to staging</div>
          <div className="activity-time">3 hrs ago</div>
        </div>
      </div>
    </div>
  );
};
