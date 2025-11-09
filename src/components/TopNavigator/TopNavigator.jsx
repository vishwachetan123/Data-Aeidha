// src/components/TopNavigator/TopNavigator.jsx
import React, { createElement, useEffect } from "react";
import { ArrowLeft, ArrowRight, LogOut, ChevronDown } from "lucide-react";
import styles from "./TopNavigator.module.css";

export default function TopNavigator({
  items = [],
  activeKey = "home",
  onChange,
  onPrev,
  onNext,
  onLogout,
  onProfileClick,
  user = { name: "User" },
}) {
  // Alt + arrow navigation
  useEffect(() => {
    const handler = (e) => {
      if (!e.altKey) return;
      if (e.key === "ArrowLeft") onPrev && onPrev();
      if (e.key === "ArrowRight") onNext && onNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onPrev, onNext]);

  const initials =
    (user?.name || "")
      .split(/\s|,/)
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join("") || "AD";

  const tabButtons = items.map((item) => {
    const isActive = item.key === activeKey;
    const className = isActive
      ? `${styles.navItem} ${styles.active}`
      : styles.navItem;

    const underline = isActive
      ? createElement("span", {
          className: styles.underline,
          key: `${item.key}-underline`,
          "aria-hidden": true,
        })
      : null;

    return createElement(
      "button",
      {
        key: item.key,
        className,
        role: "tab",
        "aria-selected": isActive,
        "aria-current": isActive ? "page" : undefined,
        onClick: () => onChange && onChange(item.key),
      },
      item.label,
      underline
    );
  });

  const leftArrows = createElement(
    "div",
    { className: styles.navArrows },
    createElement(
      "button",
      { className: styles.iconBtn, onClick: onPrev, "aria-label": "Back" },
      createElement(ArrowLeft, { size: 18 })
    ),
    createElement(
      "button",
      { className: styles.iconBtn, onClick: onNext, "aria-label": "Forward" },
      createElement(ArrowRight, { size: 18 })
    )
  );

  const title = createElement(
    "div",
    { className: styles.title },
    "AI Enabled Data Harmonization Accelerator"
  );

  const tabs = createElement(
    "nav",
    { className: styles.navTabs, role: "tablist" },
    tabButtons
  );

  const profile = createElement(
    "div",
    { className: styles.profile },
    createElement("div", { className: styles.avatar }, initials),
    createElement(
      "button",
      { className: styles.username, onClick: onProfileClick },
      user?.name || "User"
    ),
    createElement(ChevronDown, { size: 16 }),
    createElement(
      "button",
      { onClick: onLogout, className: styles.logout, "aria-label": "Logout" },
      createElement(LogOut, { size: 16 })
    )
  );

  const inner = createElement(
    "div",
    { className: styles.navContainer },
    leftArrows,
    title,
    tabs,
    profile
  );

  return createElement("header", { className: styles.navbar }, inner);
}
