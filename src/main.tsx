import { createRoot } from "react-dom/client";
import React from "react";
import { App } from "./App";
import "./styles/site.css";
import "./styles/tokens.css";

document.documentElement.setAttribute("lang", "fa");
document.documentElement.setAttribute("dir", "rtl");

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
