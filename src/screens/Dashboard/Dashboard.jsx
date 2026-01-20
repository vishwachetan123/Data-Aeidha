// src/screens/Dashboard/Dashboard.jsx
import React, { createElement } from "react";
import styles from "./Dashboard.module.css";
import HexagonJoiner from "../../features/HexagonJoiner/HexagonJoiner.jsx"; // ensure .jsx or convert that file too

export default function Dashboard() {
  const kpiCard = (label) =>
    createElement("div", { className: `card ${styles.kpi}` }, label);

  const kpis = createElement(
    "div",
    { className: styles.kpis },
    kpiCard("KPI 1"),
    kpiCard("KPI 2"),
    kpiCard("KPI 3"),
    kpiCard("KPI 4")
  );

  const hexagonSection = createElement(
    "div",
    { className: "mt-16" },
    createElement(HexagonJoiner, null)
  );

  const dashboardHeader = createElement(
    "div",
    { className: styles.dashboardHeader },
    createElement("h1", { className: styles.dashboardTitle }, "Dashboard"),
    createElement("p", { className: styles.dashboardSubtitle }, "Overview of key metrics and data visualization")
  );

  return createElement("div", { className: "card" }, dashboardHeader, kpis, hexagonSection);
}
