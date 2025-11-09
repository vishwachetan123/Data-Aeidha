// src/app/App.jsx
import React, { useState, createElement } from "react";
import { DataSelectionProvider } from "../contexts/DataSelectionContext";
import HomeLanding from "../screens/Home_Landing/HomeLanding.jsx";
import AppShell from "./layout/AppShell.jsx";
import Dashboard from "../screens/Dashboard/Dashboard.jsx";
import Sidebar from "../components/Sidebar/Sidebar.jsx";
import TopNavigator from "../components/TopNavigator/TopNavigator.jsx";
import InputDQChecks from "../components/Data_Quality/InputDQChecks.jsx";
import DataProduct from "../components/Data_Product/Data_Product.jsx";
import ConnectionCheck from "../screens/Connection/Connection_Check.jsx";
import DataProfile from "../screens/Data_Profiling/DataProfile.jsx";
import DataClean from "../screens/Data_Cleaning/Data_Clean.jsx";
import DataInsights from "../components/Data_Quality/DataInsights";
import PotentialIssues from "../components/Data_Quality/PotentialIssues";
import IssueReport from "../components/Data_Quality/IssueReport";
import StoreMapping from "../components/Data Harmonization/Store Mapping";
import ProductMapping from "../components/Data Harmonization/ProductMapping";
import OutputQCChecks from "../components/Data Harmonization/OutputQCChecks";
import DataGovernanceReport from "../components/Data Governance/DataGovernanceReport";
import DataFlow from "../components/Data Flow/DataFlow";
import ErrorBoundary from "../components/ErrorBoundary/ErrorBoundary";
import ChatBot from "../components/Chat Bot/ChatBot";
import Cbutton from "../components/cbutton/Cbutton";
// import ProductScoping from "../components/RGM/product_scope";
import ProductScoping from "../components/RGM/ProductScopingTest";
import PreModelling from "../components/pre modelling/pre_modelling";

export default function App() {
  const [active, setActive] = useState("home");

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const toggleSidebar = () => setSidebarOpen(v => !v);

  // Smooth scroll helper
  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // TOP NAV HANDLER
  const handleTopNavChange = (key) => {
    if (key === "home") {
      setActive("home");
      return;
    }

    // map tabs to section IDs
    const sectionMap = {
      framework: "framework",
      executive: "features",
      harmonize: "integrations",
    };

    const targetId = sectionMap[key];

    // Load landing page first
    setActive("home");

    // Scroll to section after the landing renders
    requestAnimationFrame(() => scrollToId(targetId));
  };

  // Main screen switcher
  const renderContent = () => {
    console.log('Current active route:', active);
    switch (active) {
      case "framework":
        return createElement("div", { style: { padding: 16 } }, "Framework screen");

      case "executive":
        return createElement("div", { style: { padding: 16 } }, "Executive Summary screen");

      case "harmonize":
        return createElement("div", { style: { padding: 16 } }, "Harmonize screen");

      case "DataClean":
        return createElement(DataClean, { onClose: () => setActive("home") });

      case "DataProfile":
        return createElement(DataProfile, { onClose: () => setActive("home") });

      case "InputDQChecks":
        return createElement(ErrorBoundary, null, 
          createElement(InputDQChecks, { onClose: () => setActive("home") })
        );

      case "dataInsights":
        return createElement(DataInsights, { onClose: () => setActive("home") });

      case "potentialIssues":
        return createElement(PotentialIssues, { onClose: () => setActive("home") });

      case "issueReport":
        return createElement(IssueReport, { onClose: () => setActive("home") });

      case "dataProduct":
        return createElement(DataProduct, null);

      case "connectionCheck":
        return createElement(ConnectionCheck, { onClose: () => setActive("home") });
        
      case "storeMapping":
        return createElement(StoreMapping, { onClose: () => setActive("home") });
        
      case "productMapping":
        return createElement(ProductMapping, { onClose: () => setActive("home") });
        
      case "outputQCChecks":
        return createElement(OutputQCChecks, { onClose: () => setActive("home") });
        
      case "dataGovernanceReport":
        return createElement(DataGovernanceReport, { onClose: () => setActive("home") });
        
      case "dataFlow":
        return createElement(DataFlow, { onClose: () => setActive("home") });
        
      case "chatBot":
        return createElement(ChatBot, { onClose: () => setActive("home") });
        
      case "productScope":
        console.log('Rendering ProductScoping component');
        return createElement(ProductScoping, { onClose: () => setActive("home") });
        
      case "preModelling":
        console.log('Rendering PreModelling component');
        return createElement(PreModelling, { onClose: () => setActive("home") });

      case "home":
      default:
        return createElement(HomeLanding, null);
    }
  };

  const header = createElement(TopNavigator, {
    items: [
      { key: "home", label: "Home" },
      { key: "framework", label: "Framework" },
      { key: "executive", label: "Executive Summary" },
      { key: "harmonize", label: "Harmonize" },
    ],
    activeKey: active,
    onChange: handleTopNavChange,
    onPrev: () => window.history.back(),
    onNext: () => window.history.forward(),
    onLogout: () => console.log("Logout"),
    user: { name: "Aralikatti, Devaraj" },
    onToggleSidebar: toggleSidebar,
    isSidebarOpen: sidebarOpen,
  });

  return (
    <DataSelectionProvider>
      {createElement(
        AppShell,
        {
          headerSlot: header,
          sidebarCollapsed: !sidebarOpen,
          sidebarSlot: createElement(Sidebar, {
            activeKey: active,
            onSelect: setActive,
            collapsed: !sidebarOpen,
            onToggleCollapse: toggleSidebar,
            onSelectInputDQChecks: () => setActive("InputDQChecks"),
            onSelectDataProfile: () => setActive("DataProfile"),
            onSelectDataInsights: () => setActive("dataInsights"),
            onSelectPotentialIssues: () => setActive("potentialIssues"),
            onSelectIssueReport: () => setActive("issueReport"),
            onSelectDataMarket: () => setActive("dataProduct"),
            onSelectConnectionCheck: () => setActive("connectionCheck"),
            onSelectStoreMapping: () => setActive("storeMapping"),
            onSelectProductMapping: () => setActive("productMapping"),
            onSelectOutputQCChecks: () => setActive("outputQCChecks"),
            onSelectDataGovernanceReport: () => setActive("dataGovernanceReport"),
            onSelectDataFlow: () => setActive("dataFlow"),
            onSelectDataFaq: () => setActive("chatBot"),
            onSelectDataClean: () => setActive("DataClean"),
            onSelectProductScoping: () => setActive("productScope"),
            onSelectPreModelling: () => setActive("preModelling"),
          }),
        },
        renderContent()
      )}
      <Cbutton />
    </DataSelectionProvider>
  );
}
