import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";

/** Force le favicon (Chrome garde souvent l’icône manquante en cache). */
function ensureFavicon() {
  const version = "4";
  const links: Array<[string, string, string?]> = [
    ["icon", `/favicon-32.png?v=${version}`, "image/png"],
    ["icon", `/favicon.ico?v=${version}`],
    ["shortcut icon", `/favicon.ico?v=${version}`],
  ];
  for (const [rel, href, type] of links) {
    let node = document.head.querySelector(`link[rel="${rel}"]${type ? `[type="${type}"]` : ""}`) as HTMLLinkElement | null;
    if (!node) {
      node = document.createElement("link");
      node.rel = rel;
      if (type) node.type = type;
      document.head.appendChild(node);
    }
    node.href = href;
  }
}

ensureFavicon();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
