import PropTypes from "prop-types";
import React, { useState, useEffect } from "react";
import { connect } from "react-redux";
import withRouter from "../Common/withRouter";

//i18n
import { withTranslation } from "react-i18next";
import SidebarContent from "./SidebarContent";

import { Link } from "react-router-dom";

// Import CompanyLogo component
import CompanyLogo from "../Common/CompanyLogo";

const Sidebar = (props) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Monitor body class changes
  useEffect(() => {
    const checkSidebarState = () => {
      const collapsed = document.body.classList.contains("vertical-collpsed");
      setIsSidebarCollapsed(collapsed);
    };

    // Check initial state
    checkSidebarState();

    // Create observer to watch for class changes
    const observer = new MutationObserver(checkSidebarState);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <React.Fragment>
      <div className="vertical-menu">
        {/* Only show logo when sidebar is not collapsed */}
        {!isSidebarCollapsed && (
          <div className="navbar-brand-box">
            <Link to="/" className="logo">
              <span className="logo-sm">
                <CompanyLogo height={40} alt="Company Logo" />
              </span>
              <span className="logo-lg">
                <CompanyLogo height={40} alt="Company Logo" />
              </span>
            </Link>
          </div>
        )}
        <div data-simplebar className="h-100">
          {props.type !== "condensed" ? <SidebarContent /> : <SidebarContent />}
        </div>

        <div className="sidebar-background"></div>
      </div>
    </React.Fragment>
  );
};

Sidebar.propTypes = {
  type: PropTypes.string,
};

const mapStatetoProps = (state) => {
  return {
    layout: state.Layout,
  };
};
export default connect(
  mapStatetoProps,
  {}
)(withRouter(withTranslation()(Sidebar)));
