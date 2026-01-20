// Sidebar.jsx
import React, { useEffect, useCallback } from "react";
import "./Sidebar.css";

const Sidebar = ({
  activeSection = "",
  activePage = "",
  collapsed = false,
  onToggleCollapse = () => {},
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
  onSelectDataMarketplace = () => {},
  onSelectConnectionCheck = () => {},
  onSelectDataClean,
}) => {
  const e = React.createElement;

  // Track expanded sections - all collapsed by default
  const [expandedSections, setExpandedSections] = React.useState({
    dataMarket: false,
    dataQuality: false,
    dataInsights: false,
    dataCleaning: false,
    dataHarmonization: false,
    dataGovernance: false,
    pipelineMonitor: false,
    chatbot: false,
    rgm: false,
    dataSource: false  });

  const pageToSection = {
    DataProfile: "dataQuality",
    InputDQChecks: "dataQuality",
    dataInsights: "dataInsights",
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
    dataMarketplace: "dataMarket",
    productScoping: "rgm",
    preModelling: "rgm",
    connectionCheck: "dataSource"  };

  useEffect(() => {
    const targetSection = pageToSection[activePage];
    if (targetSection) {
      // Expand the section that matches the active page
      setExpandedSections(prev => ({
        ...prev,
        [targetSection]: true
      }));
    }
  }, [activePage]);

  const toggleSection = useCallback((sectionKey, event) => {
    event.stopPropagation();
    setExpandedSections(prev => {
      // If the section is already expanded, collapse it
      if (prev[sectionKey]) {
        return {
          ...prev,
          [sectionKey]: false
        };
      }
      // Otherwise, expand this section and collapse all others
      const newState = {};
      Object.keys(prev).forEach(key => {
        newState[key] = key === sectionKey;
      });
      return newState;
    });
  }, []);

  // SVG icons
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
        return e("svg", commonProps, e("rect", { x: 3, y: 4, width: 18, height: 6 }),
          e("rect", { x: 3, y: 14, width: 18, height: 6 }));
      case "dataQuality":
        return e("svg", commonProps,
          e("rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 }),
          e("line", { x1: 9, y1: 8, x2: 9, y2: 16 }),
          e("line", { x1: 15, y1: 6, x2: 15, y2: 18 }));
      case "dataCleaning":
        return e("svg", commonProps,
          e("path", { d: "M20 4L8.12 15.88M8.12 15.88L3 21M8.12 15.88L12 12" }),
          e("path", { d: "M14 7l3 3" }));
      case "dataHarmonization":
        return e("svg", commonProps, e("path", { d: "M3 12h6l4 8V4l4 8h4" }));
      case "dataGovernance":
        return e("svg", commonProps,
          e("circle", { cx: 11, cy: 11, r: 7 }),
          e("line", { x1: 21, y1: 21, x2: 16.65, y2: 16.65 }));
      case "pipelineMonitor":
        return e("svg", commonProps,
          e("path", { d: "M3 12h6l2-3 4 6 4-8 2 3" }));
      case "chatbot":
        return e("svg", commonProps,
          e("path", {
            d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
          }));
      case "rgm":
        return e("svg", commonProps,
          e("path", { d: "M3 3v18h18" }),
          e("path", { d: "M7 13l4-4 4 4 4-8" }));
      case "dataSource":
        return e("svg", commonProps,
          e("rect", { x: 3, y: 4, width: 18, height: 6 }),
          e("rect", { x: 3, y: 14, width: 18, height: 6 }));
      default:
        return e("svg", commonProps, e("circle", { cx: 12, cy: 12, r: 8 }));
    }
  };

  // Sidebar sections
  const sections = [
    {
      key: "dataMarket",
      title: "Data Market",
      items: [
        { id: "dataProduct", label: "Data Product", onClick: onSelectDataMarket },
        { id: "dataMarketplace", label: "Market Place", onClick: onSelectDataMarketplace }
      ]
    },
    {
      key: "dataQuality",
      title: "Data Quality",
      items: [
        { id: "DataProfile", label: "Data Profile", onClick: onSelectDataProfile },
        { id: "InputDQChecks", label: "Input DQ Checks", onClick: onSelectInputDQChecks },
        { id: "potentialIssues", label: "Potential Issues", onClick: onSelectPotentialIssues },
        { id: "issueReport", label: "Issue Report", onClick: onSelectIssueReport }
      ]
    },
    {
      key: "dataInsights",
      title: "Data Insights",
      items: [
        { id: "dataInsights", label: "View Insights", onClick: onSelectDataInsights }
      ]
    },
    {
      key: "dataCleaning",
      title: "Data Cleaning",
      items: [
        { id: "DataClean", label: "Data Clean", onClick: onSelectDataClean }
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
      items: [
        { id: "dataGovernanceReport", label: "Data Governance Report", onClick: onSelectDataGovernanceReport }
      ]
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
      items: [{ id: "connectionCheck", label: "Connection Check", onClick: onSelectConnectionCheck }]
    }
  ];

  const chevronSvg = e("svg",
    { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" },
    e("polyline", { points: "6 9 12 15 18 9" })
  );

  const children = [];

  // Collapse/expand toggle button
  const toggleButton = (
    <div
      className="sidebar-toggle"
      onClick={onToggleCollapse}
      title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
    >
      {collapsed ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      )}
    </div>
  );

  children.push(
    e("div", { key: "sidebar-header", className: "sidebar-header" },
      e("h3", { key: "h3", className: collapsed ? "collapsed" : "" }, "FEATURES"),
      toggleButton
    )
  );

  sections.forEach((sec) => {
    const isActiveSection = activeSection === sec.key;
    const sectionChildren = [];
    const isExpanded = expandedSections[sec.key];

    const headerChildren = [
      e("span", { key: `${sec.key}-icon`, className: "section-icon-svg" }, iconSvg(sec.key)),
      !collapsed && e("span", { key: `${sec.key}-title`, className: "section-title" }, sec.title),
      e("span", { 
        key: `${sec.key}-arrow`, 
        className: `arrow-icon ${isExpanded ? 'expanded' : ''}` 
      }, chevronSvg)
    ];

    sectionChildren.push(
      e(
        "h3",
        {
          key: `${sec.key}-h3`,
          onClick: (e) => toggleSection(sec.key, e),
          className: isActiveSection ? "active" : "",
          'data-tooltip': collapsed ? sec.title : undefined
        },
        headerChildren
      )
    );

    const liChildren = sec.items.map((item) =>
      e(
        "li",
        {
          key: item.id,
          onClick: (e) => {
            e.stopPropagation();
            if (typeof item.onClick === "function") {
              item.onClick();
            }
          },
          className: activePage === item.id ? "active-item" : "",
          style: { display: !collapsed && isExpanded ? 'block' : 'none' }
        },
        item.label
      )
    );
    
    sectionChildren.push(e("ul", { 
      key: `${sec.key}-ul`, 
      className: "expanded-list"
    }, liChildren));
    
    const sectionClass = `section ${isActiveSection ? "active-section" : ""} ${isExpanded ? "expanded" : ""}`;
    
    children.push(e("div", { 
      key: sec.key, 
      className: sectionClass
    }, sectionChildren));
  });

  return e(
    "div",
    {
      className: `sidebar expanded-sidebar ${collapsed ? "collapsed" : ""}`,
    },
    children
  );
};

export default Sidebar;
