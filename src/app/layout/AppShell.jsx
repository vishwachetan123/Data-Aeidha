// src/app/layout/AppShell.jsx
import React, { createElement } from "react";
import styles from "./AppShell.module.css";

const cx = (...c) => c.filter(Boolean).join(" ");

export default function AppShell({
  headerSlot,
  sidebarSlot,
  children,
  sidebarCollapsed = false
}) {
  return createElement(
    "div",
    {
      className: cx(
        "app-shell",
        styles.root,
        sidebarCollapsed ? `${styles.collapsed} sidebar-collapsed` : ""
      )
    },
    // Header
    createElement(
      "header",
      { className: styles.header },
      headerSlot
    ),
    // Main content area
    createElement(
      "div",
      { className: styles.body },
      // Sidebar
      createElement(
        "aside",
        { className: styles.sidebarContainer },
        sidebarSlot
      ),
      // Main content
      createElement(
        "main",
        { className: styles.mainContent },
        children
      )
    )
  );
}
