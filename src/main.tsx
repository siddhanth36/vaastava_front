import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// Self-hosted, subset fonts (no third-party requests)
import "@fontsource-variable/manrope/index.css";
import "@fontsource/dm-mono/latin-400.css";
import "@fontsource/noto-serif-kannada/kannada-400.css";
import "./styles/index.css";
import { App } from "./App";
import { captureAttribution } from "./lib/booking/attribution";

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
captureAttribution();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
