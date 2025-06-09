import React, { useEffect, useRef, useState, useMemo } from 'react';
import { format, getMonth, subWeeks, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';

interface ActivityProps {
  data: string[];
  colors?: {
    inactiveColor: string;
    activeColor: string;
  };
  startDayOfTheWeek?: 0 | 6; // 0 for Monday, 6 for Sunday
  width?: number;
}

interface ActivityCell {
  date: Date;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const Activity: React.FC<ActivityProps> = ({
  data,
  colors = {
    inactiveColor: '#ebedf0',
    activeColor: '#216e39'
  },
  startDayOfTheWeek = 0, // 0 for Monday, 6 for Sunday
  width
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(width || (typeof window !== 'undefined' ? window.innerWidth : 0));

  // Function to determine activity level
  const getActivityLevel = (count: number): 0 | 1 | 2 | 3 | 4 => {
    if (count === 0) return 0;
    if (count <= 4) return 1;
    if (count <= 9) return 2;
    if (count <= 19) return 3;
    return 4;
  };

  // Function to get intermediate color
  const getIntermediateColor = (level: number): string => {
    if (level === 0) return colors.inactiveColor;
    if (level === 4) return colors.activeColor;
    
    const inactiveRGB = hexToRgb(colors.inactiveColor);
    const activeRGB = hexToRgb(colors.activeColor);
    
    if (!inactiveRGB || !activeRGB) return colors.inactiveColor;

    const ratio = (level) / 4; 

    return rgbToHex(
      Math.round(inactiveRGB.r + (activeRGB.r - inactiveRGB.r) * ratio),
      Math.round(inactiveRGB.g + (activeRGB.g - inactiveRGB.g) * ratio),
      Math.round(inactiveRGB.b + (activeRGB.b - inactiveRGB.b) * ratio)
    );
  };

  // Helper functions for color conversion
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return '#' + [r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  };

  // Calculate all 364 days (52 weeks) of activity data
  const allCells = useMemo(() => {
    const today = new Date();
    const dateFnsWeekStartsOn = startDayOfTheWeek === 0 ? 1 : 0;

    const endDateForGrid = endOfWeek(today, { weekStartsOn: dateFnsWeekStartsOn });
    const startDateForGrid = startOfWeek(subWeeks(endDateForGrid, 51), { weekStartsOn: dateFnsWeekStartsOn });

    const allDaysInInterval = eachDayOfInterval({ start: startDateForGrid, end: endDateForGrid });

    const activityCounts: { [key: string]: number } = {};
    data.forEach(dateStr => {
      const date = new Date(dateStr);
      const dateKey = format(date, 'yyyy-MM-dd');
      activityCounts[dateKey] = (activityCounts[dateKey] || 0) + 1;
    });

    const generatedCells: ActivityCell[] = [];
    allDaysInInterval.forEach(currentDate => {
      const dateKey = format(currentDate, 'yyyy-MM-dd');
      const count = activityCounts[dateKey] || 0;
      generatedCells.push({ date: currentDate, count, level: getActivityLevel(count) });
    });

    return generatedCells;
  }, [data, startDayOfTheWeek]);

  // Calculate month labels for the full 52-week period
  const months = useMemo(() => {
    const calculatedMonths: { name: string; columnIndex: number; fullDate: Date }[] = [];
    const monthNameSet = new Set<string>(); // Use a Set to track month *names* already added for display

    // Iterate through all cells to find the unique months and their starting week columns
    // The `columnIndex` here refers to the week column within the *full 52-week* period.
    allCells.forEach((cell, index) => {
      const monthName = format(cell.date, 'MMM'); 
      const weekColumn = Math.floor(index / 7); // Week column in the 52-week grid

      // Only add the month if its name (e.g., "Jun") has not been added yet
      if (!monthNameSet.has(monthName)) {
        calculatedMonths.push({
          name: monthName,
          columnIndex: weekColumn,
          fullDate: cell.date, // Store the full date to get the year later
        });
        monthNameSet.add(monthName);
      }
    });
    return calculatedMonths;
  }, [allCells]);

  // Handle container resize
  useEffect(() => {
    if (!width && containerRef.current) {
      const updateWidth = () => {
        if (containerRef.current) {
          setContainerWidth(containerRef.current.offsetWidth);
        }
      };

      updateWidth();
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }
  }, [width]);

  const cellSize = 10; // Cell size in pixels
  const gap = 2; // Gap between cells
  const weekColumnWidth = cellSize + gap; // Width of one week column including gap
  const totalWeeksInYear = 52;

  // Calculate how many weeks can fit in the available width
  const maxWeeksCanFit = Math.floor((containerWidth || 0) / weekColumnWidth);
  const weeksToShow = Math.min(totalWeeksInYear, maxWeeksCanFit);

  // Determine the starting index for cells to display (to show the *last* 'weeksToShow' weeks)
  const cellsStartIndex = (totalWeeksInYear - weeksToShow) * 7;
  const cellsToDisplay = allCells.slice(cellsStartIndex);

  // Determine day names for the left column
  const getDayName = (dayIndex: number) => {
    // dayIndex is 0-6 (relative to startDayOfTheWeek, 0=Mon, 6=Sun)
    // date-fns uses 0=Sun, 1=Mon, ..., 6=Sat
    const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Map our prop `startDayOfTheWeek` (0=Mon, 6=Sun) to date-fns day index
    // If startDayOfTheWeek is Monday (0), then day 0 is Mon, day 1 is Tue, ..., day 6 is Sun
    // If startDayOfTheWeek is Sunday (6), then day 0 is Sun, day 1 is Mon, ..., day 6 is Sat
    const actualDateFnsDayIndex = (startDayOfTheWeek === 0) ? (dayIndex + 1) % 7 : dayIndex; // If starts Mon, shift indices
    return dayNamesShort[actualDateFnsDayIndex];
  };

  return (
    <div ref={containerRef} style={{ width: width ? `${width}px` : '100%', position: 'relative', paddingLeft: '30px', overflowX: 'auto' }}>
      {/* Month labels (positioned absolutely for alignment) */}
      <div style={{ position: 'relative', height: '25px', marginBottom: '10px', zIndex: 1, minWidth: `${totalWeeksInYear * weekColumnWidth}px` }}>
        {months.map((monthInfo, index) => {
          // Calculate adjustedColumnIndex for positioning. This needs to be done for all months.
          const adjustedColumnIndex = monthInfo.columnIndex - (cellsStartIndex / 7);
          
          // Only render month if its adjusted column is visible within the displayed weeks
          if (adjustedColumnIndex >= 0 && adjustedColumnIndex < weeksToShow) {
            return (
              <div
                key={monthInfo.name + index}
                style={{
                  position: 'absolute',
                  left: `${adjustedColumnIndex * weekColumnWidth}px`, 
                  fontSize: '12px',
                  color: '#666',
                  whiteSpace: 'nowrap',
                }}
              >
                {monthInfo.name}
              </div>
            );
          }
          return null;
        })}
      </div>

      <div style={{ display: 'flex' }}>
        {/* Day names column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: `${gap}px`, position: 'absolute', left: 0, top: '35px' }}>
          {Array.from({ length: 7 }, (_, dayIndex) => (
            <div key={dayIndex} style={{ height: cellSize, display: 'flex', alignItems: 'center', fontSize: '10px', color: '#666', justifyContent: 'flex-end', width: '25px' }}>
              {getDayName(dayIndex)}
            </div>
          ))}
        </div>

        {/* Activity Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: `${gap}px`, flexGrow: 1, minWidth: `${totalWeeksInYear * weekColumnWidth}px` }}>
          {Array.from({ length: 7 }, (_, dayOfWeekIndex) => (
            <div key={dayOfWeekIndex} style={{ display: 'flex', gap: `${gap}px` }}>
              {Array.from({ length: weeksToShow }, (_, weekIndex) => {
                // cellIndex refers to the index within 'cellsToDisplay'
                const cell = cellsToDisplay[(weekIndex * 7) + dayOfWeekIndex];
                
                if (!cell) return null;

                return (
                  <div
                    key={`${dayOfWeekIndex}-${weekIndex}`}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: getIntermediateColor(cell.level),
                      transition: 'background-color 0.3s ease',
                      borderRadius: '2px'
                    }}
                    title={`${format(cell.date, 'yyyy-MM-dd')}: ${cell.count} activities`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: '10px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <span style={{ fontSize: '12px', color: '#666' }}>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <div
            key={level}
            style={{
              width: cellSize,
              height: cellSize,
              backgroundColor: getIntermediateColor(level),
              borderRadius: '2px'
            }}
          />
        ))}
        <span style={{ fontSize: '12px', color: '#666' }}>More</span>
      </div>
    </div>
  );
};

export default Activity; 