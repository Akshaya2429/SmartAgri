import React, { useEffect, useState } from "react";
import "./App.css";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set } from "firebase/database";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/* Firebase Config */
const firebaseConfig = {
  apiKey: "AIzaSyBqBxkmh8PBRNXPHWOPHaZlsyuzmtBxj2w",
  authDomain: "smart-irrigation-acb4d.firebaseapp.com",
  databaseURL:
    "https://smart-irrigation-acb4d-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smart-irrigation-acb4d",
  storageBucket: "smart-irrigation-acb4d.firebasestorage.app",
  messagingSenderId: "1092901104230",
  appId: "1:1092901104230:web:3b5ae4e933887483b81ba7",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

function App() {
  const [temperature, setTemperature] = useState(0);
  const [humidity, setHumidity] = useState(0);
  const [moisture, setMoisture] = useState(0);
  const [pumpStatus, setPumpStatus] = useState("OFF");
  const [mode, setMode] = useState("AUTO");

  const [tempData, setTempData] = useState([]);
  const [humData, setHumData] = useState([]);
  const [moistData, setMoistData] = useState([]);

  const limitData = (dataArray, value) => {
    const updated = [...dataArray, { value }];
    if (updated.length > 20) updated.shift();
    return updated;
  };

  useEffect(() => {
    const tempRef = ref(db, "agri/temperature");
    const humRef = ref(db, "agri/humidity");
    const moistRef = ref(db, "agri/moisture");
    const pumpRef = ref(db, "agri/pump_status");
    const modeRef = ref(db, "agri/mode");

    onValue(tempRef, (snapshot) => {
      const val = snapshot.val();
      if (val !== null) {
        setTemperature(val);
        setTempData((prev) => limitData(prev, val));
      }
    });

    onValue(humRef, (snapshot) => {
      const val = snapshot.val();
      if (val !== null) {
        setHumidity(val);
        setHumData((prev) => limitData(prev, val));
      }
    });

    onValue(moistRef, (snapshot) => {
      const val = snapshot.val();
      if (val !== null) {
        setMoisture(val);
        setMoistData((prev) => limitData(prev, val));
      }
    });

    onValue(pumpRef, (snapshot) => {
      setPumpStatus(snapshot.val());
    });

    onValue(modeRef, (snapshot) => {
      setMode(snapshot.val());
    });
  }, []);

  const togglePump = () => {
    set(ref(db, "agri/pump_status"), pumpStatus === "ON" ? "OFF" : "ON");
  };

  const toggleMode = () => {
    set(ref(db, "agri/mode"), mode === "AUTO" ? "MANUAL" : "AUTO");
  };

  const SensorCard = ({ title, value, data, color }) => (
    <div className="card" style={{ background: color }}>
      <h2>{title}</h2>
      <h1>{value}</h1>
      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={data}>
          <XAxis hide />
          <YAxis hide domain={["auto", "auto"]} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#ffffff"
            strokeWidth={2}
            dot={false}
            isAnimationActive={true}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <div className="container">
      <h1 className="title">Smart Irrigation Dashboard</h1>

      <div className="grid">
        <SensorCard
          title="Temperature (°C)"
          value={temperature}
          data={tempData}
          color="linear-gradient(135deg,#ff7e5f,#feb47b)"
        />
        <SensorCard
          title="Humidity (%)"
          value={humidity}
          data={humData}
          color="linear-gradient(135deg,#43cea2,#185a9d)"
        />
        <SensorCard
          title="Moisture"
          value={moisture}
          data={moistData}
          color="linear-gradient(135deg,#11998e,#38ef7d)"
        />
        <div className="card status">
          <h2>Pump Status</h2>
          <h1>{pumpStatus}</h1>
          <button onClick={togglePump}>Toggle Pump</button>
        </div>
        <div className="card status">
          <h2>Mode</h2>
          <h1>{mode}</h1>
          <button onClick={toggleMode}>Toggle Mode</button>
        </div>
      </div>
    </div>
  );
}

export default App;