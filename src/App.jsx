import React, { useState, useEffect } from 'react';
import './App.css';

// Constants
const API_URL = 'https://codejudge-question-artifacts.s3.ap-south-1.amazonaws.com/poplution-countries-yearwise.json';
const START_YEAR = 1960;
const END_YEAR = 2018;
const ANIMATION_SPEED_MS = 100; // Update every 100ms
const TOP_N_COUNTRIES = 10;

// An array of colors for the bars
const BAR_COLORS = [
  '#2a9d8f', '#264653', '#e9c46a', '#f4a261', '#e76f51',
  '#0077b6', '#00b4d8', '#90e0ef', '#fb8500', '#ffb703'
];

function App() {
  // State variables
  const [allData, setAllData] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [currentYear, setCurrentYear] = useState(START_YEAR);
  const [selectedYear, setSelectedYear] = useState(START_YEAR);
  const [loading, setLoading] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);

  // Generate the list of years for the dropdown
  const yearOptions = Array.from(
    { length: END_YEAR - START_YEAR + 1 },
    (_, i) => START_YEAR + i
  );

  // --- Effects ---

  useEffect(() => {
    fetch(API_URL)
      .then(response => response.json())
      .then(data => {
        setAllData(data);
        setLoading(false);
        setIsAnimating(true); // Start animation after data is loaded
      })
      .catch(error => {
        console.error("Error fetching data:", error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (isAnimating && allData.length > 0) {
      const timer = setInterval(() => {
        setCurrentYear(prevYear => {
          if (prevYear < selectedYear) {
            return prevYear + 1;
          } else {
            clearInterval(timer); // Stop the animation
            setIsAnimating(false);
            return prevYear;
          }
        });
      }, ANIMATION_SPEED_MS);

      return () => clearInterval(timer);
    }
  }, [isAnimating, selectedYear, allData]);

  useEffect(() => {
    if (allData.length > 0) {
      const yearData = allData
        .filter(item => item.Year === currentYear)
        .sort((a, b) => b.Value - a.Value) // Sort by population descending
        .slice(0, TOP_N_COUNTRIES);        // Take the top N
      
      setChartData(yearData);
    }
  }, [currentYear, allData]);


  const handleYearChange = (e) => {
    const newSelectedYear = parseInt(e.target.value, 10);
    setSelectedYear(newSelectedYear);
    setCurrentYear(START_YEAR); // Reset the animation to the beginning
    setIsAnimating(true);       // Start the animation
  };

  
  if (loading) {
    return <div className="loading-container">Loading Population Data...</div>;
  }
  
  const maxPopulation = chartData.length > 0 ? chartData[0].Value : 0;

  return (
    <div className="app-container">
      <h1 className="title">World Population Growth (Top 10)</h1>
      <div className="controls">
        <label htmlFor="year-select">Select End Year:</label>
        <select id="year-select" value={selectedYear} onChange={handleYearChange}>
          {yearOptions.map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
      </div>

      <div className="chart-container">
        <div className="year-display">{currentYear}</div>
        <div className="bar-chart">
          {chartData.map((country, index) => (
            <div className="bar-row" key={country['Country Code']}>
              <div className="country-label">{country['Country Name']}</div>
              <div className="bar-wrapper">
                <div
                  className="bar"
                  style={{
                    width: `${(country.Value / maxPopulation) * 100}%`,
                    backgroundColor: BAR_COLORS[index % BAR_COLORS.length],
                  }}
                ></div>
              </div>
              <div className="population-value">{country.Value.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;