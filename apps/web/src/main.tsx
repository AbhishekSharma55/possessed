import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/design-system"; // global tokens, fonts and reset
import { App } from "@/app/App";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Missing #root element in index.html");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
