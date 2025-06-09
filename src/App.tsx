import React, { useState } from 'react';
import Activity from './Activity';

const App: React.FC = () => {
  const [data, setData] = useState<string[]>([
    "2024-01-01T10:00:00.000Z",
    "2024-01-01T14:00:00.000Z",
    "2024-01-02T09:00:00.000Z",
    "2024-01-02T15:00:00.000Z",
    "2024-01-02T16:00:00.000Z",
    "2024-01-03T11:00:00.000Z",
    "2024-01-03T12:00:00.000Z",
    "2024-01-03T13:00:00.000Z",
    "2024-01-03T14:00:00.000Z",
    "2024-01-03T15:00:00.000Z",
    "2024-01-04T10:00:00.000Z",
    "2024-01-04T11:00:00.000Z",
    "2024-01-04T12:00:00.000Z",
    "2024-01-04T13:00:00.000Z",
    "2024-01-04T14:00:00.000Z",
    "2024-01-04T15:00:00.000Z",
    "2024-01-04T16:00:00.000Z",
    "2024-01-04T17:00:00.000Z",
    "2024-01-04T18:00:00.000Z",
    "2024-01-04T19:00:00.000Z",
    "2024-01-04T20:00:00.000Z",
  ]);

  const [colors, setColors] = useState({
    inactiveColor: '#ebedf0',
    activeColor: '#216e39'
  });

  const [startDayOfTheWeek, setStartDayOfTheWeek] = useState<0 | 6>(0);

  const generateRandomData = () => {
    const newData: string[] = [];
    const today = new Date();
    // Generate data for the last 365 days from today
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 364); // Go back 364 days to cover 365 days in total

    for (let i = 0; i < 365; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      // With 40% probability, the day can be inactive
      if (Math.random() < 0.4) {
        continue; 
      }

      // Generate a random number of activities for each day
      const activitiesCount = Math.floor(Math.random() * 25);
      
      for (let j = 0; j < activitiesCount; j++) {
        const activityDate = new Date(currentDate);
        activityDate.setHours(Math.floor(Math.random() * 24));
        activityDate.setMinutes(Math.floor(Math.random() * 60));
        newData.push(activityDate.toISOString());
      }
    }

    setData(newData);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>Activity Graph Demo</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={generateRandomData}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Generate Random Data
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ marginRight: '10px' }}>
          Start Day:
          <select
            value={startDayOfTheWeek}
            onChange={(e) => setStartDayOfTheWeek(Number(e.target.value) as 0 | 6)}
            style={{ marginLeft: '5px' }}
          >
            <option value={0}>Monday</option>
            <option value={6}>Sunday</option>
          </select>
        </label>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ marginRight: '10px' }}>
          Inactive Color:
          <input
            type="color"
            value={colors.inactiveColor}
            onChange={(e) => setColors(prev => ({ ...prev, inactiveColor: e.target.value }))}
            style={{ marginLeft: '5px' }}
          />
        </label>
        <label>
          Active Color:
          <input
            type="color"
            value={colors.activeColor}
            onChange={(e) => setColors(prev => ({ ...prev, activeColor: e.target.value }))}
            style={{ marginLeft: '5px' }}
          />
        </label>
      </div>

      <Activity
        data={data}
        colors={colors}
        startDayOfTheWeek={startDayOfTheWeek}
      />
    </div>
  );
};

export default App; 