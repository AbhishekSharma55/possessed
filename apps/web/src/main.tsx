// Mounts <App />. Nothing else (AGENTS.md §3).
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./design-system/global.css";
import { App } from "./app/App";

const root = document.getElementById("root");
if (root === null) {
  throw new Error("Missing #root element in index.html");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
