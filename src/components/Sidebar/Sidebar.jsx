// Sidebar.jsx (updated to sync with App.jsx collapse state)
import React, { useState, useEffect, useCallback } from "react";
import "./Sidebar.css";

const Sidebar = ({
  // Default values directly in parameters
  isVisible = undefined,
  activeSection = "",
  activePage = "",
  onSelectDataFaq = () => {},
  onSelectDataProfile = () => {},
  onSelectInputDQChecks = () => {},
  onSelectIssueReport = () => {},
  onSelectOutputQCChecks = () => {},
  onSelectDataGovernanceReport = () => {},
  onSelectPotentialIssues = () => {},
  onSelectDataInsights = () => {},
  onSelectProductMapping = () => {},
  onSelectStoreMapping = () => {},
  onSelectDataFlow = () => {},
  onSelectProductScoping = () => {},
  onSelectPreModelling = () => {},
  onSelectDataMarket = () => {},
  onSelectConnectionCheck = () => {},
  onSelectDataClean = () => {},
  collapsed = false,
  onToggleCollapse = () => {}
}) => {

  const e = React.createElement;

  // 🔁  We’ll rely on external “collapsed” when present.
  // Keep internalVisible only as fallback for uncontrolled mode.
  const [internalVisible, setInternalVisible] = useState(
    typeof isVisible === "boolean" ? isVisible : true
  );
  
  useEffect(() => {
    if (typeof isVisible === "boolean") setInternalVisible(isVisible);
  }, [isVisible]);

  const controlled = typeof isVisible === "boolean";
  const visible = controlled ? isVisible : internalVisible;

  const [expanded, setExpanded] = useState({
    dataMarket: false,
    dataQuality: false,
    dataCleaning: false,
    dataHarmonization: false,
    dataGovernance: false,
    pipelineMonitor: false,
    chatbot: false,
    productScoping: false,
    preModelling: false,
    rgm: false,
    dataSource: false
  });

  const pageToSection = {
    DataProfile: "dataQuality",
    InputDQChecks: "dataQuality",
    dataInsights: "dataQuality",
    potentialIssues: "dataQuality",
    issueReport: "dataQuality",
    DataClean: "dataCleaning",
    storeMapping: "dataHarmonization",
    productMapping: "dataHarmonization",
    outputQCChecks: "dataHarmonization",
    dataGovernanceReport: "dataGovernance",
    dataFlow: "pipelineMonitor",
    dataFaq: "chatbot",
    dataProduct: "dataMarket",
    productScoping: "rgm",
    preModelling: "rgm",
    connectionCheck: "dataSource"
  };

  useEffect(() => {
    const targetSection = pageToSection[activePage];
    if (targetSection) {
      setExpanded((prev) =>
        prev[targetSection] ? prev : { ...prev, [targetSection]: true }
      );
    }
  }, [activePage]);

  const toggleSection = useCallback((section) => {
    setExpanded((prev) => ({ ...prev, [section]: !prev[section] }));
  }, []);

  // ⬇️ unified sidebar toggle handler (respects parent)
  const handleToggleSidebar = () => {
    // If parent passed onToggleCollapse, use that for new logic
    if (typeof onToggleCollapse === "function") {
      onToggleCollapse();
      return;
    }

    // fallback to legacy behaviour if parent didn’t provide handler
    if (controlled) {
      if (typeof toggleSidebar === "function") toggleSidebar();
      else console.warn(
        "Sidebar: parent passed isVisible but no toggleSidebar callback."
      );
      return;
    }
    setInternalVisible((v) => !v);
    if (typeof toggleSidebar === "function") toggleSidebar();
  };

  // icon svg builder (unchanged)
  const iconSvg = (key) => {
    const commonProps = {
      width: 18,
      height: 18,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.6,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    };
    switch (key) {
      case "dataMarket":
        return e(
          "svg",
          commonProps,
          e("rect", { x: 3, y: 4, width: 18, height: 6 }),
          e("rect", { x: 3, y: 14, width: 18, height: 6 })
        );
      case "dataQuality":
        return e(
          "svg",
          commonProps,
          e("rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 }),
          e("line", { x1: 9, y1: 8, x2: 9, y2: 16 }),
          e("line", { x1: 15, y1: 6, x2: 15, y2: 18 })
        );

      case "dataCleaning":
        return e(
          "svg",
          commonProps,
          e("path", { d: "M20 4L8.12 15.88M8.12 15.88L3 21M8.12 15.88L12 12" }),
          e("path", { d: "M14 7l3 3" })
        );

      case "dataHarmonization":
        return e("svg", commonProps, e("path", { d: "M3 12h6l4 8V4l4 8h4" }));
      case "dataGovernance":
        return e(
          "svg",
          commonProps,
          e("circle", { cx: 11, cy: 11, r: 7 }),
          e("line", { x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
        );
      case "pipelineMonitor":
        return e(
          "svg",
          commonProps,
          e("path", { d: "M3 12h6l2-3 4 6 4-8 2 3" })
        );
      case "chatbot":
        return e(
          "svg",
          commonProps,
          e("path", {
            d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
          })
        );
      case "rgm":
        return e(
          "svg",
          commonProps,
          e("path", { d: "M3 3v18h18" }),
          e("path", { d: "M7 13l4-4 4 4 4-8" })
        );
      case "dataSource":
        return e(
          "svg",
          commonProps,
          e("rect", { x: 3, y: 4, width: 18, height: 6 }),
          e("rect", { x: 3, y: 14, width: 18, height: 6 })
        );
      default:
        return e("svg", commonProps, e("circle", { cx: 12, cy: 12, r: 8 }));
    }
  };

  // Section structure unchanged
  const sections = [
    {
      key: "dataMarket",
      title: "Data Market",
      items: [{ id: "dataProduct", label: "Data Product", onClick: onSelectDataMarket }]
    },
    {
      key: "dataQuality",
      title: "Data Quality",
      items: [
        { id: "DataProfile", label: "Data Profile", onClick: onSelectDataProfile },
        { id: "InputDQChecks", label: "Input DQ Checks", onClick: onSelectInputDQChecks },
        { id: "dataInsights", label: "Data Insights", onClick: onSelectDataInsights },
        { id: "potentialIssues", label: "Potential Issues", onClick: onSelectPotentialIssues },
        { id: "issueReport", label: "Issue Report", onClick: onSelectIssueReport }
      ]
    },

    {
      key: "DataCleaning",
      title: "Data Cleaning",
      items: [
        { id: "Data Clean", label: "Data Clean", onClick: onSelectDataClean },
      ]
    },


    {
      key: "dataHarmonization",
      title: "Data Harmonization",
      items: [
        { id: "storeMapping", label: "Store Mapping", onClick: onSelectStoreMapping },
        { id: "productMapping", label: "Product Mapping", onClick: onSelectProductMapping },
        { id: "outputQCChecks", label: "Output QC Checks", onClick: onSelectOutputQCChecks }
      ]
    },
    {
      key: "dataGovernance",
      title: "Data Governance",
      items: [{ id: "dataGovernanceReport", label: "Data Governance Report", onClick: onSelectDataGovernanceReport }]
    },
    {
      key: "pipelineMonitor",
      title: "Pipeline Monitor",
      items: [{ id: "dataFlow", label: "Data Flow", onClick: onSelectDataFlow }]
    },
    {
      key: "chatbot",
      title: "Chatbot",
      items: [{ id: "dataFaq", label: "Data FAQ's", onClick: onSelectDataFaq }]
    },
    {
      key: "rgm",
      title: "RGM",
      items: [
        { id: "productScoping", label: "Product Scoping", onClick: onSelectProductScoping },
        { id: "preModelling", label: "Pre-Modelling", onClick: onSelectPreModelling }
      ]
    },
    {
      key: "dataSource",
      title: "Data Source",
      items: [
        { id: "connectionCheck", label: "Connection Check", onClick: onSelectConnectionCheck }
      ]
    }
  ];

  // SVGs for open/close toggle
  const chevronSvg = e("svg", { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }, e("polyline", { points: "6 9 12 15 18 9" }));
  const svgOpen = e("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", width: 24, height: 24, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }, e("polyline", { points: "15 6 9 12 15 18" }));
  const svgClosed = e("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", width: 24, height: 24, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }, e("polyline", { points: "9 6 15 12 9 18" }));

  const children = [];

  // collapse/expand toggle
  children.push(
    e(
      "div",
      { key: "toggle", className: "sidebar-toggle", onClick: handleToggleSidebar },
      e("i", { className: `sidebar-toggle-icon ${visible ? "open" : "closed"}`, "aria-hidden": true },
        collapsed ? svgClosed : svgOpen)
    )
  );

  if (!collapsed) children.push(e("h2", { key: "h2" }, "Features"));

  sections.forEach((sec) => {
    const isSectionExpanded = !!expanded[sec.key];
    const isActiveSection = activeSection === sec.key;
    const sectionChildren = [];

    const headerChildren = [
      e("span", { key: `${sec.key}-icon`, className: "section-icon-svg" }, iconSvg(sec.key)),
      e("span", { key: `${sec.key}-title`, className: "section-title" }, sec.title),
      !collapsed ? e("span", { key: `${sec.key}-arrow`, className: "arrow-icon" }, chevronSvg) : null
    ];
    sectionChildren.push(e("h3", {
      key: `${sec.key}-h3`,
      onClick: () => toggleSection(sec.key),
      className: isActiveSection ? "active" : "",
      title: sec.title
    }, headerChildren));

    if (!collapsed) {
      const ulStyle = { maxHeight: isSectionExpanded ? 300 : 0 };
      const liChildren = sec.items.map((item) =>
        e("li", {
          key: item.id,
          onClick: typeof item.onClick === "function" ? item.onClick : undefined,
          className: activePage === item.id ? "active-item" : ""
        }, item.label)
      );
      sectionChildren.push(e("ul", { key: `${sec.key}-ul`, className: "expanded-list", style: ulStyle }, liChildren));
    }

    children.push(e("div", { key: sec.key, className: `section ${isSectionExpanded ? "expanded" : ""} ${isActiveSection ? "active-section" : ""}` }, sectionChildren));
  });

  // ⬇️ Root wrapper uses both generic + collapsed class for CSS hooks
  return e("div", {
    className: `sidebar ${collapsed ? "collapsed-sidebar" : "expanded-sidebar"}`
  }, children);
};

Sidebar.defaultProps = {
  isVisible: undefined,
  activeSection: "",
  activePage: "",
  collapsed: false
};

export default Sidebar;
