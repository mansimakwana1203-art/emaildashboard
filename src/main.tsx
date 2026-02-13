import { createRoot } from "react-dom/client";
import App from "./App.tsx"; // <--- NO { } here
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);