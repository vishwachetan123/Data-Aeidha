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
  canGoBack = true,
  canGoForward = true
}) {
  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!e.altKey) return;
      e.preventDefault();
      if (e.key === "ArrowLeft" && canGoBack) {
        onPrev?.();
      } else if (e.key === "ArrowRight" && canGoForward) {
        onNext?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onPrev, onNext, canGoBack, canGoForward]);

  // Generate user initials
  const initials =
    (user?.name || "")
      .split(/\s|,/)
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join("") || "AD";

  // Create tab buttons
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
        onClick: () => onChange?.(item.key),
      },
      item.label,
      underline
    );
  });

  // Create navigation arrows with proper states
  const leftArrows = createElement(
    "div",
    { className: styles.navArrows },
    createElement(
      "button",
      {
        className: `${styles.iconBtn} ${!onPrev || !canGoBack ? styles.disabled : ''}`,
        onClick: onPrev,
        "aria-label": "Back",
        disabled: !onPrev || !canGoBack,
        title: "Go back (Alt+Left)"
      },
      createElement(ArrowLeft, { 
        size: 18,
        color: (!onPrev || !canGoBack) ? 'var(--text-disabled, #9e9e9e)' : 'currentColor'
      })
    ),
    createElement(
      "button",
      {
        className: `${styles.iconBtn} ${!onNext || !canGoForward ? styles.disabled : ''}`,
        onClick: onNext,
        "aria-label": "Forward",
        disabled: !onNext || !canGoForward,
        title: "Go forward (Alt+Right)"
      },
      createElement(ArrowRight, { 
        size: 18,
        color: (!onNext || !canGoForward) ? 'var(--text-disabled, #9e9e9e)' : 'currentColor'
      })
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
      { 
        className: styles.username, 
        onClick: onProfileClick,
        "aria-label": "User profile"
      },
      user?.name || "User"
    ),
    createElement(ChevronDown, { 
      size: 16,
      className: styles.chevronIcon
    }),
    onLogout && createElement(
      "button",
      { 
        onClick: onLogout, 
        className: styles.logout, 
        "aria-label": "Logout",
        title: "Logout"
      },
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