import './App.css';
import React, { useState, useEffect } from 'react';
import { Pie } from '@ant-design/plots'; // Import Pie component
import { Card } from 'antd';
import EmptyImage from "./noData.svg";

function App() {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchDataFromAPI = async () => {
      // Define the API endpoint and headers
      const apiUrl = "https://development-appdeveloper.kissflow.com/form-report/2/Ac5zRHRLPMys/Tangible_Asset_Master_A00/Asset_Status_Chart_A00?apply_preference=true&_application_id=IT_Asset_Management_A00";
      const headers = {
        'X-Access-Key-Id': 'Akd0ce21f9-a691-48a2-b662-13b088074886',
        'X-Access-Key-Secret': 'KLIQwUYLXV5KR0lEzTx1eHVMQL1LUP02waaB9A2x48jwxUuFqc5gw3gWqEr66gABLT4uxC3aweTuCKCrVdlzg',
      };

      try {
        // Fetch data from the API and wait for the response
        const response = await fetch(apiUrl, { headers });

        // Check if the response status is OK (200)
        if (!response.ok) {
          throw new Error(`Request failed with status: ${response.status}`);
        }

        // Parse the response data as JSON
        const responseData = await response.json();

        // Extract column and value keys dynamically
        const columnKey = responseData.Columns[0].Id;
        const valueKey = responseData.Values[0].Id;

        // Create a mapping function for column names
        const columnNameMapping = {
          "Available": "In Stock",
          "In use": "Assigned",
          "Under repair": "Under repair",
        };

        // Extract chart data directly from the "Data" array in the API response
        const chartData = responseData.Data.map((item) => ({
          type: columnNameMapping[item[columnKey]] || item[columnKey],
          allocation: item[valueKey],
        }));

        // Calculate the sum of valueKey for "Total Assets"
        const totalAssetsAllocation = chartData.reduce(
          (total, item) => total + item.allocation,
          0
        );

        // Add "Total Assets" to the chart data
        chartData.push({
          type: "Total Assets",
          allocation: totalAssetsAllocation,
        });

        // Update the state with the chart data
        setChartData(chartData);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    // Call the fetchDataFromAPI function when the component mounts
    fetchDataFromAPI();
  }, []); // The empty dependency array ensures this effect runs once when the component mounts

  const config = {
    data: chartData,
    angleField: 'allocation',
    colorField: 'type',
    color: ["#1890ff", "#52c41a", "#faad14", "#722ed1"], // Colors for each segment
    radius: 0.8,
    innerRadius: 0.5,
    tooltip: {
      formatter: (datum) => ({ name: datum.type, value: ` ${datum.allocation}` }), // Show 'Type' and 'Allocation' in the tooltip
    },
    statistic: {
      title: false,
      content: {
        style: {
          whiteSpace: 'pre-wrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        },
        content: '',
      },
    },
  };

  const separatorLineStyle = {
    height: '1px',
    backgroundColor: '#ddd',
    margin: '16px 0',
    marginLeft: '-50px'
  };
  const cardHeadStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    textAlign: 'left',
  };
  const titleStyle = {
    fontWeight: '600',
    fontSize: '16px',
    marginBottom: '15px',
    marginTop: '15px',
    marginLeft: '24px',
  };

  const emptyText = (
    <div>
      <img src={EmptyImage} alt="Empty" />
      <p
        style={{
          fontSize: '13px',
          color: '#BAC2CB',
        }}
      >No data available</p>
    </div>
  );

  return (
    <div>
      <Card title="ASSET HUB" headStyle={cardHeadStyle} style={titleStyle}>
        <div style={separatorLineStyle}></div>
        {chartData.length > 0 ? (
          <Pie {...config} />
        ) : (
          emptyText
        )}
      </Card>
    </div>
  );
}

export default App;
