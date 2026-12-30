import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles/site.css";
import "./styles/tokens.css";

// The site ships a light + dark theme via [data-theme]. Default = dark (what the live site shows).
document.documentElement.setAttribute("data-theme", "dark");
document.documentElement.setAttribute("lang", "fa");
document.documentElement.setAttribute("dir", "rtl");

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
