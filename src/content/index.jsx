import { createRoot } from "react-dom/client";
import Switcher from "./Switcher.jsx";
import tabsCss from "../shared/tabs.css?inline";
import switcherCss from "./switcher.css?inline";

(() => {
  if (window.__mruSwitcherHost) {
    window.__mruSwitcherHost.remove();
  }

  const host = document.createElement("div");
  window.__mruSwitcherHost = host;
  host.style.cssText = "all: initial; position: fixed; z-index: 2147483647;";
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = tabsCss + switcherCss;
  shadow.appendChild(style);

  // Keys typed in the search box bubble out of the shadow root; stop them here
  // so page shortcuts (YouTube "k", GitHub "s", ...) don't fire while typing.
  // React's own handlers run first because its root is inside the shadow root.
  for (const type of ["keydown", "keyup", "keypress"]) {
    host.addEventListener(type, (e) => e.stopPropagation());
  }

  const mount = document.createElement("div");
  shadow.appendChild(mount);
  document.documentElement.appendChild(host);

  createRoot(mount).render(<Switcher />);
})();
