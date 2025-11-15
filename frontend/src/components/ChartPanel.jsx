import React, { useState, useEffect } from 'react';
import Plot from 'react-plotly.js';
import axios from 'axios';
import './ChartPanel.css';

function ChartPanel({ marketType, selectedAsset }) {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchChartData();
  }, [marketType, selectedAsset]);

  const calculateMovingAverage = (data, period) => {
    const ma = [];
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) {
        ma.push(null);
      } else {
        const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
        ma.push(sum / period);
      }
    }
    return ma;
  };

  const fetchChartData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      
      if (marketType === 'crypto') {
        const response = await axios.get(`${API_URL}/api/crypto/history`, {
          params: { id: selectedAsset, days: '90' },
          timeout: 10000
        });
        
        if (response.data.error) {
          throw new Error(response.data.error);
        }
        
        const prices = response.data.prices.map(item => item[1]);
        const timestamps = response.data.prices.map(item => new Date(item[0]));
        
        const ma7 = calculateMovingAverage(prices, 7);
        const ma30 = calculateMovingAverage(prices, 30);
        const ma90 = calculateMovingAverage(prices, 90);
        
        setChartData({
          timestamps,
          prices,
          ma7,
          ma30,
          ma90
        });
      } else {
        const response = await axios.get(`${API_URL}/api/stock/history`, {
          params: { symbol: selectedAsset },
          timeout: 10000
        });
        
        if (response.data.error) {
          throw new Error(response.data.error);
        }
        
        const timeSeries = response.data['Time Series (Daily)'];
        if (!timeSeries) {
          if (response.data['Error Message']) {
            throw new Error(response.data['Error Message']);
          } else if (response.data['Note']) {
            throw new Error('API rate limit exceeded. Please try again later.');
          }
          throw new Error('No data available');
        }
        
        const dates = Object.keys(timeSeries).sort();
        const prices = dates.map(date => parseFloat(timeSeries[date]['4. close']));
        const timestamps = dates.map(date => new Date(date));
        
        const ma7 = calculateMovingAverage(prices, 7);
        const ma30 = calculateMovingAverage(prices, 30);
        const ma90 = calculateMovingAverage(prices, 90);
        
        setChartData({
          timestamps,
          prices,
          ma7,
          ma30,
          ma90
        });
      }
    } catch (err) {
      console.error('Error fetching chart data:', err);
      let errorMessage = 'Failed to load chart data. ';
      if (err.response) {
        // Server responded with error status
        errorMessage += `Server error: ${err.response.status}`;
        if (err.response.data && err.response.data.error) {
          errorMessage += ` - ${err.response.data.error}`;
        }
      } else if (err.request) {
        // Request made but no response
        errorMessage += 'Backend server is not running or not reachable. Please start the backend server.';
      } else {
        errorMessage += err.message || 'Please try again later.';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card chart-panel">
        <div className="card-title">Price Chart</div>
        <div className="loading">Loading chart data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card chart-panel">
        <div className="card-title">Price Chart</div>
        <div className="error">{error}</div>
      </div>
    );
  }

  if (!chartData) {
    return null;
  }

  const plotData = [
    {
      x: chartData.timestamps,
      y: chartData.prices,
      type: 'scatter',
      mode: 'lines',
      name: 'Price',
      line: { color: '#5b8fd8', width: 2 }
    },
    {
      x: chartData.timestamps,
      y: chartData.ma7,
      type: 'scatter',
      mode: 'lines',
      name: 'MA 7',
      line: { color: '#fbbf24', width: 1.5, dash: 'dash' }
    },
    {
      x: chartData.timestamps,
      y: chartData.ma30,
      type: 'scatter',
      mode: 'lines',
      name: 'MA 30',
      line: { color: '#f59e0b', width: 1.5, dash: 'dash' }
    },
    {
      x: chartData.timestamps,
      y: chartData.ma90,
      type: 'scatter',
      mode: 'lines',
      name: 'MA 90',
      line: { color: '#ef4444', width: 1.5, dash: 'dash' }
    }
  ];

  const layout = {
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    font: { color: '#ffffff', size: 12 },
    xaxis: {
      gridcolor: 'rgba(255, 255, 255, 0.1)',
      showgrid: true
    },
    yaxis: {
      gridcolor: 'rgba(255, 255, 255, 0.1)',
      showgrid: true
    },
    legend: {
      x: 0,
      y: 1,
      bgcolor: 'rgba(0,0,0,0)',
      bordercolor: 'rgba(255, 255, 255, 0.2)',
      borderwidth: 1
    },
    margin: { l: 50, r: 20, t: 20, b: 50 },
    hovermode: 'x unified'
  };

  const config = {
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'lasso2d'],
    responsive: true
  };

  return (
    <div className="card chart-panel">
      <div className="card-title">Price Chart with Moving Averages</div>
      <div className="chart-container">
        <Plot
          data={plotData}
          layout={layout}
          config={config}
          style={{ width: '100%', height: '500px' }}
        />
      </div>
    </div>
  );
}

export default ChartPanel;



