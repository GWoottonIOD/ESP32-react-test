import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import ESP32Controller from "./ESPTest";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <ESP32Controller />
    </>
  );
}

export default App;
