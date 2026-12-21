import "animate.css";

import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

import "./i18n/index.ts";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { BrowserRouter } from "react-router";
import { client } from "./api/client.gen.ts";
import { config } from "./config.ts";

// Mutate the original Axios defaults object in place before `client.setConfig`:
// @hey-api/client-axios's `setConfig` reassigns `client.instance.defaults` to a
// new object, leaving Axios's internal `this.defaults.baseURL` stuck on the
// generated Swagger URL (`http://localhost:5176`) for direct `client.instance.*` calls.
client.instance.defaults.baseURL = config.apiUrl;

client.setConfig({
  baseURL: config.apiUrl,
});

client.instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
