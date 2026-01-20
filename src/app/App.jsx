// src/app/App.jsx
import React, { useState, createElement } from "react";
import { DataSelectionProvider } from "../contexts/DataSelectionContext";
import { PipelineProvider } from "../contexts/PipelineContext";
import { AssessmentProvider } from "../contexts/AssessmentContext";
import DataProvider from "../contexts/DataContext.jsx";
import HomeLanding from "../screens/Home_Landing/HomeLanding.jsx";
import AppShell from "./layout/AppShell.jsx";
import Dashboard from "../screens/Dashboard/Dashboard.jsx";
import Sidebar from "../components/Sidebar/Sidebar.jsx";
import TopNavigator from "../components/TopNavigator/TopNavigator.jsx";
import InputDQChecks from "../components/Data_Quality/InputDQChecks.jsx";
import DataProduct from "../components/Data_Product/Data_Product.jsx";
import ConnectionCheck from "../screens/Connection/Connection_Check.jsx";
import PowerBIDataQualityDashboard from "../screens/Data_Profiling/DataProfile.jsx";
// import AIEDHADataPipelineBuilder from "../screens/Data_Cleaning/Data_Clean";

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
import ProductScoping from "../components/RGM/product_scope";
// import ProductScoping from "../components/RGM/ProductScopingTest";
import PreModelling from "../components/pre modelling/pre_modelling";

import DataMarketplace from "../components/Data_Marketplace/DataMarketplace.jsx";
import DataClean from "../components/Data_Clean/DataClean.jsx";
// import DataClean2 from "../components/n8nLikeCanvas/N8nCanvas.jsx";

// import DataClean2 from "../components/n8nLikeCanvas/N8nCanvas.jsx";
// import N8nCanvas from "../components/n8nLikeCanvas/N8nCanvas.jsx";

export default function App() {
  const [active, setActive] = useState("home");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Toggle sidebar collapsed state
  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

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
        // return createElement(AIEDHADataPipelineBuilder, { onClose: () => setActive("home") });
        return createElement(DataClean, { onClose: () => setActive("home") });

      case "DataProfile":
        return createElement(PowerBIDataQualityDashboard, { onClose: () => setActive("home") });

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

      case "dataMarketplace":
        return createElement(DataMarketplace, { onClose: () => setActive("home") });

      case "home":
      default:
        return createElement(HomeLanding, null);
    }
  };

  const handleSidebarChange = (key) => {
    // Map sidebar item keys to their corresponding route keys
    const routeMap = {
      dataFaq: 'chatBot',
      dataProfile: 'DataProfile',
      dataQuality: 'InputDQChecks',
      dataInsights: 'dataInsights',
      potentialIssues: 'potentialIssues',
      issueReport: 'issueReport',
      DataClean: 'DataClean',
      storeMapping: 'storeMapping',
      productMapping: 'productMapping',
      outputQCChecks: 'outputQCChecks',
      dataGovernanceReport: 'dataGovernanceReport',
      dataFlow: 'dataFlow',
      dataMarket: 'dataProduct',
      dataMarketplace: 'dataMarketplace',
      chatBot: 'chatBot',
      productScoping: 'productScope',
      preModelling: 'preModelling',
      connectionCheck: 'connectionCheck'
    };

    console.log('Sidebar item clicked:', key, 'Mapped to route:', routeMap[key] || key);
    setActive(routeMap[key] || key);
  };
  return (
    <div className="app">
      <DataSelectionProvider>
        <PipelineProvider>
          <AssessmentProvider>
            <DataProvider>
              <AppShell
                headerSlot={
                  <TopNavigator
                    items={[
                      { key: "home", label: "Home" },
                      { key: "framework", label: "Framework" },
                      { key: "executive", label: "Executive Summary" },
                      { key: "harmonize", label: "Harmonize" },
                    ]}
                    activeKey={active}
                    onChange={handleTopNavChange}
                    onPrev={() => window.history.back()}
                    onNext={() => window.history.forward()}
                    onLogout={() => console.log("Logout")}
                    user={{ name: "Aralikatti, Devaraj" }}
                    onToggleSidebar={toggleSidebar}
                    sidebarCollapsed={sidebarCollapsed}
                  />
                }
                sidebarSlot={
                  <Sidebar
                    activePage={active}
                    onSelectDataFaq={() => handleSidebarChange("dataFaq")}
                    onSelectDataProfile={() => handleSidebarChange("dataProfile")}
                    onSelectInputDQChecks={() => handleSidebarChange("dataQuality")}
                    onSelectIssueReport={() => handleSidebarChange("issueReport")}
                    onSelectOutputQCChecks={() => handleSidebarChange("outputQCChecks")}
                    onSelectDataGovernanceReport={() => handleSidebarChange("dataGovernanceReport")}
                    onSelectPotentialIssues={() => handleSidebarChange("potentialIssues")}
                    onSelectDataInsights={() => handleSidebarChange("dataInsights")}
                    onSelectProductMapping={() => handleSidebarChange("productMapping")}
                    onSelectStoreMapping={() => handleSidebarChange("storeMapping")}
                    onSelectDataFlow={() => handleSidebarChange("dataFlow")}
                    onSelectProductScoping={() => handleSidebarChange("productScoping")}
                    onSelectPreModelling={() => handleSidebarChange("preModelling")}
                    onSelectDataMarket={() => handleSidebarChange("dataMarket")}
                    onSelectDataMarketplace={() => handleSidebarChange("dataMarketplace")}
                    onSelectConnectionCheck={() => handleSidebarChange("connectionCheck")}
                    onSelectDataClean={() => handleSidebarChange("DataClean")}
                    collapsed={sidebarCollapsed}
                    onToggleCollapse={toggleSidebar}
                  />
                }
                sidebarCollapsed={sidebarCollapsed}
              >
                {renderContent()}
                <Cbutton />
              </AppShell>
            </DataProvider>
          </AssessmentProvider>
        </PipelineProvider>
      </DataSelectionProvider>
    </div>
  );
}
