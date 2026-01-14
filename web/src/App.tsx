import { useState, useEffect } from 'react';
import Chat from './components/Chat';
import LeadInfo from './components/LeadInfo';
import './App.css';

function App() {
  const [userId, setUserId] = useState<string>('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const storedUserId = localStorage.getItem('salesAgentUserId');
    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      const newUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('salesAgentUserId', newUserId);
      setUserId(newUserId);
    }
  }, []);

  const handleMessageSent = () => {
    // Trigger lead data refresh when message is sent
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleReset = () => {
    // Trigger lead data refresh when conversation is reset
    setRefreshTrigger((prev) => prev + 1);
  };

  if (!userId) {
    return (
      <div className="app">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Sales Agent Demo</h1>
        <p className="user-id">User ID: {userId}</p>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <Chat userId={userId} onMessageSent={handleMessageSent} onReset={handleReset} />
        </div>

        <div className="right-panel">
          <LeadInfo userId={userId} refreshTrigger={refreshTrigger} />
        </div>
      </main>
    </div>
  );
}

export default App;
