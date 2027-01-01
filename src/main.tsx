import { createRoot } from "react-dom/client";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/dm-sans";
// Latin subsets only: preload so headings/body swap in without a late
// reflow. @fontsource-variable already declares font-display: swap.
import spaceGroteskLatin from "@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?url";
import dmSansLatin from "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2?url";
import App from "./App.tsx";
import "./index.css";

for (const href of [spaceGroteskLatin, dmSansLatin]) {
  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "font";
  link.type = "font/woff2";
  link.href = href;
  link.crossOrigin = "anonymous";
  document.head.appendChild(link);
}

const root = document.getElementById("root");

if (root) {
  createRoot(root).render(<App />);
}
