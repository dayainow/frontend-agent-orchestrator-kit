import './App.css';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { StatCard } from './components/StatCard';
import { ActivityFeed } from './components/ActivityFeed';

function App() {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        
        <div className="dashboard-grid">
          <StatCard label="Total Projects" value="24" trend="+12% this week" delay={1} />
          <StatCard label="Active Members" value="142" trend="+3% this week" delay={2} />
          <StatCard label="Commits Today" value="89" trend="+24% today" delay={3} />
        </div>

        <ActivityFeed />
      </div>
    </div>
  );
}

export default App;
