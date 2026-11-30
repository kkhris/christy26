import { prepareSession } from "./auth/tabSession";
import ReactDOM from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles/global.css";

prepareSession().catch(() => {});

const rootElement = document.getElementById("root");

const app = (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
    <Analytics />
  </BrowserRouter>
);

// Private HTML is authorized by the gateway, but the client waits for a fresh
// session check. Mount those routes afresh instead of hydrating different markup.
const isProtectedCase = window.location.pathname.startsWith("/projects/");

if (rootElement.hasChildNodes() && !isProtectedCase) {
  ReactDOM.hydrateRoot(rootElement, app);
} else {
  ReactDOM.createRoot(rootElement).render(app);
}
