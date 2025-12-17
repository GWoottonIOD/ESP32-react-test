import React, { useState, useEffect } from 'react';

function ESP32Controller() {
  const [value, setValue] = useState(0);
  const [ledStatus, setLedStatus] = useState(false);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [esp32IP, setEsp32IP] = useState('192.168.1.100'); // Replace with your ESP32's IP
  const [isConnected, setIsConnected] = useState(false);

  // Fetch current status from ESP32
  const fetchStatus = async () => {
    try {
      const response = await fetch(`http://${esp32IP}/status`);
      const data = await response.json();
      
      setValue(data.value);
      setLedStatus(data.led === 1);
      setIsConnected(true);
      return true;
    } catch (error) {
      console.error('Error fetching status:', error);
      setIsConnected(false);
      setStatus('❌ Cannot connect to ESP32');
      return false;
    }
  };

  // Poll ESP32 every 2 seconds for updates
  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, [esp32IP]);

  // Send update to ESP32
  const sendToESP32 = async (newValue) => {
    setLoading(true);
    setStatus('Sending...');
    
    try {
      const response = await fetch(
        `http://${esp32IP}/update?value=${newValue}`,
        { method: 'POST' }
      );
      
      const data = await response.json();
      
      if (data.success) {
        setValue(newValue);
        setLedStatus(newValue > 0);
        setStatus(`✓ Value set to ${newValue}`);
        setIsConnected(true);
      } else {
        setStatus('❌ Failed to update');
      }
    } catch (error) {
      console.error('Error:', error);
      setStatus('❌ Connection error');
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>ESP32 Controller</h1>
      
      {/* IP Address Input */}
      <div style={styles.ipSection}>
        <label style={styles.label}>ESP32 IP Address:</label>
        <input 
          type="text" 
          value={esp32IP}
          onChange={(e) => setEsp32IP(e.target.value)}
          style={styles.ipInput}
          placeholder="192.168.1.100"
        />
        <button 
          onClick={fetchStatus}
          style={{...styles.button, ...styles.refreshButton}}
        >
          🔄 Test Connection
        </button>
      </div>

      {/* Status Display */}
      <div style={{
        ...styles.statusBox,
        backgroundColor: isConnected ? '#d4edda' : '#f8d7da'
      }}>
        <h3 style={styles.statusTitle}>
          {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
        </h3>
        <div style={styles.statusGrid}>
          <div>
            <p style={styles.label}>Current Value:</p>
            <p style={styles.value}>{value}</p>
          </div>
          <div>
            <p style={styles.label}>LED Status:</p>
            <p style={styles.value}>
              {ledStatus ? '💡 ON' : '⚫ OFF'}
            </p>
          </div>
        </div>
        {status && <p style={styles.statusMessage}>{status}</p>}
      </div>

      {/* Control Buttons */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Quick Controls</h3>
        <div style={styles.buttonGrid}>
          <button 
            onClick={() => sendToESP32(0)}
            disabled={loading || !isConnected}
            style={{...styles.button, ...styles.offButton}}
          >
            Turn OFF (0)
          </button>
          
          <button 
            onClick={() => sendToESP32(1)}
            disabled={loading || !isConnected}
            style={{...styles.button, ...styles.onButton}}
          >
            Turn ON (1)
          </button>
          
          <button 
            onClick={() => sendToESP32(50)}
            disabled={loading || !isConnected}
            style={styles.button}
          >
            Set to 50
          </button>
          
          <button 
            onClick={() => sendToESP32(100)}
            disabled={loading || !isConnected}
            style={styles.button}
          >
            Set to 100
          </button>
          
          <button 
            onClick={() => sendToESP32(255)}
            disabled={loading || !isConnected}
            style={styles.button}
          >
            Set to 255 (MAX)
          </button>
        </div>
      </div>

      {/* Custom Value Input */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Custom Value</h3>
        <div style={styles.customInput}>
          <input 
            type="number" 
            placeholder="Enter value (0-255)"
            min="0"
            max="255"
            style={styles.numberInput}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !loading && isConnected) {
                const val = parseInt(e.target.value) || 0;
                sendToESP32(val);
              }
            }}
          />
          <button 
            onClick={(e) => {
              const input = e.target.previousSibling;
              const val = parseInt(input.value) || 0;
              sendToESP32(val);
            }}
            disabled={loading || !isConnected}
            style={{...styles.button, ...styles.sendButton}}
          >
            Send Value
          </button>
        </div>
      </div>

      {/* Instructions */}
      {!isConnected && (
        <div style={styles.instructions}>
          <h4>📋 Setup Instructions:</h4>
          <ol style={styles.instructionsList}>
            <li>Make sure your ESP32 is powered on and connected to WiFi</li>
            <li>Check the Serial Monitor for the IP address</li>
            <li>Enter the IP address above</li>
            <li>Click "Test Connection"</li>
            <li>Your Mac and ESP32 must be on the same network</li>
          </ol>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },
  title: {
    textAlign: 'center',
    color: '#333',
    marginBottom: '30px',
  },
  ipSection: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  label: {
    fontWeight: 'bold',
    color: '#555',
    marginBottom: '5px',
  },
  ipInput: {
    flex: 1,
    minWidth: '200px',
    padding: '10px',
    fontSize: '16px',
    border: '2px solid #ddd',
    borderRadius: '5px',
  },
  statusBox: {
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '30px',
    border: '2px solid #ddd',
  },
  statusTitle: {
    margin: '0 0 15px 0',
    fontSize: '20px',
  },
  statusGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '10px',
  },
  value: {
    fontSize: '32px',
    fontWeight: 'bold',
    margin: '5px 0',
    color: '#667eea',
  },
  statusMessage: {
    marginTop: '10px',
    fontSize: '14px',
    fontStyle: 'italic',
  },
  section: {
    marginBottom: '30px',
  },
  sectionTitle: {
    marginBottom: '15px',
    color: '#333',
  },
  buttonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '10px',
  },
  button: {
    padding: '12px 20px',
    fontSize: '16px',
    cursor: 'pointer',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    transition: 'all 0.3s',
    fontWeight: 'bold',
  },
  offButton: {
    backgroundColor: '#dc3545',
  },
  onButton: {
    backgroundColor: '#28a745',
  },
  refreshButton: {
    backgroundColor: '#17a2b8',
  },
  sendButton: {
    backgroundColor: '#ffc107',
    color: '#333',
  },
  customInput: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  numberInput: {
    flex: 1,
    minWidth: '200px',
    padding: '10px',
    fontSize: '16px',
    border: '2px solid #ddd',
    borderRadius: '5px',
  },
  instructions: {
    backgroundColor: '#e7f3ff',
    padding: '20px',
    borderRadius: '10px',
    border: '2px solid #2196F3',
  },
  instructionsList: {
    marginTop: '10px',
    paddingLeft: '20px',
  },
};

export default ESP32Controller;