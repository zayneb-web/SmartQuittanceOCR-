import PropTypes from "prop-types";
import React, { useEffect, useRef } from "react";

// //Import Scrollbar
import SimpleBar from "simplebar-react";

// MetisMenu
import MetisMenu from "metismenujs";
import { Link, useLocation } from "react-router-dom";
import withRouter from "../Common/withRouter";

//i18n
import { withTranslation } from "react-i18next";
import { useCallback } from "react";

// Import permissions
import {
  hasPermission,
  getUserRole,
  getUserAgencyId,
} from "../../utils/permissions";

// Import Redux
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";
import { fetchCompanies } from "../../store/companies/actions";

const SidebarContent = (props) => {
  const ref = useRef();
  const path = useLocation();
  const dispatch = useDispatch();

  // Get companies data to check user's company
  const CompaniesProperties = createSelector(
    (state) => state.companies,
    (companies) => ({
      companies: companies.companies,
      loading: companies.loading,
    })
  );

  const { companies } = useSelector(CompaniesProperties);

  // Fetch companies on component mount
  useEffect(() => {
    dispatch(fetchCompanies());
  }, [dispatch]);

  const activateParentDropdown = useCallback((item) => {
    item.classList.add("active");
    const parent = item.parentElement;
    const parent2El = parent.childNodes[1];
    if (parent2El && parent2El.id !== "side-menu") {
      parent2El.classList.add("mm-show");
    }

    if (parent) {
      parent.classList.add("mm-active");
      const parent2 = parent.parentElement;

      if (parent2) {
        parent2.classList.add("mm-show"); // ul tag

        const parent3 = parent2.parentElement; // li tag

        if (parent3) {
          parent3.classList.add("mm-active"); // li
          parent3.childNodes[0].classList.add("mm-active"); //a
          const parent4 = parent3.parentElement; // ul
          if (parent4) {
            parent4.classList.add("mm-show"); // ul
            const parent5 = parent4.parentElement;
            if (parent5) {
              parent5.classList.add("mm-show"); // li
              parent5.childNodes[0].classList.add("mm-active"); // a tag
            }
          }
        }
      }
      scrollElement(item);
      return false;
    }
    scrollElement(item);
    return false;
  }, []);

  const removeActivation = (items) => {
    for (var i = 0; i < items.length; ++i) {
      var item = items[i];
      const parent = items[i].parentElement;

      if (item && item.classList.contains("active")) {
        item.classList.remove("active");
      }
      if (parent) {
        const parent2El =
          parent.childNodes && parent.childNodes.lenght && parent.childNodes[1]
            ? parent.childNodes[1]
            : null;
        if (parent2El && parent2El.id !== "side-menu") {
          parent2El.classList.remove("mm-show");
        }

        parent.classList.remove("mm-active");
        const parent2 = parent.parentElement;

        if (parent2) {
          parent2.classList.remove("mm-show");

          const parent3 = parent2.parentElement;
          if (parent3) {
            parent3.classList.remove("mm-active"); // li
            parent3.childNodes[0].classList.remove("mm-active");

            const parent4 = parent3.parentElement; // ul
            if (parent4) {
              parent4.classList.remove("mm-show"); // ul
              const parent5 = parent4.parentElement;
              if (parent5) {
                parent5.classList.remove("mm-show"); // li
                parent5.childNodes[0].classList.remove("mm-active"); // a tag
              }
            }
          }
        }
      }
    }
  };

  const activeMenu = useCallback(() => {
    const pathName = path.pathname;
    let matchingMenuItem = null;
    const ul = document.getElementById("side-menu");
    const items = ul.getElementsByTagName("a");
    removeActivation(items);

    for (let i = 0; i < items.length; ++i) {
      if (pathName === items[i].pathname) {
        matchingMenuItem = items[i];
        break;
      }
    }
    if (matchingMenuItem) {
      activateParentDropdown(matchingMenuItem);
    }
  }, [path.pathname, activateParentDropdown]);

  useEffect(() => {
    ref.current.recalculate();
  }, []);

  // useEffect(() => {
  //   new MetisMenu("#side-menu");
  //   activeMenu();
  // }, []);
  useEffect(() => {
    const metisMenu = new MetisMenu("#side-menu");
    activeMenu();

    // Cleanup on component unmount
    return () => {
      metisMenu.dispose();
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    activeMenu();
  }, [activeMenu]);

  function scrollElement(item) {
    if (item) {
      const currentPosition = item.offsetTop;
      if (currentPosition > window.innerHeight) {
        ref.current.getScrollElement().scrollTop = currentPosition - 300;
      }
    }
  }

  const userRole = getUserRole();
  const agencyId = getUserAgencyId();

  // Fonction pour vérifier si un élément doit être affiché
  const shouldShowMenuItem = (path) => {
    if (!path) return true;

    // Special handling for companies-list - show for all company managers
    if (
      path === "companies-list" &&
      (userRole === "COMPANY_MANAGER" || userRole === "FINANCE_COMPANY_MANAGER")
    ) {
      return true; // Show companies list for all company managers
    }

    // Special handling for my-company - show for all company managers
    if (
      path === "my-company" &&
      (userRole === "COMPANY_MANAGER" || userRole === "FINANCE_COMPANY_MANAGER")
    ) {
      return true;
    }

    return hasPermission(path, userRole);
  };

  return (
    <React.Fragment>
      <SimpleBar className="h-100" ref={ref}>
        <div id="sidebar-menu">
          <ul className="metismenu list-unstyled" id="side-menu">
            <li className="menu-title">{props.t("Menu")} </li>

            {/* Dashboard */}
            {(shouldShowMenuItem("dashboard") ||
              shouldShowMenuItem("companymanagersDashboard") ||
              shouldShowMenuItem("agent")) && (
              <li>
                <Link to="/dashboard">
                  <i className="bx bx-home-circle"></i>
                  <span>{props.t("Dashboard")}</span>
                </Link>
              </li>
            )}

            <li className="menu-title">{props.t("Apps")}</li>
            {shouldShowMenuItem("apps-filemanager") && (
              <li>
                <Link to="/apps-filemanager">
                  <i className="bx bx-news"></i>
                  <span>{props.t("File Manager")}</span>
                </Link>
              </li>
            )}
            {shouldShowMenuItem("activity") && (
              <li>
                <Link to="/activity">
                  <i className="bx bx-news"></i>
                  <span>{props.t("Activity")}</span>
                </Link>
              </li>
            )}

            {/* My Activity - for specific user roles */}
            {[
              "COMPANY_MANAGER",
              "FINANCE_COMPANY_MANAGER",
              "ADMIN_AGENCY",
              "AGENT",
            ].includes(userRole) && (
              <li>
                <Link to="/my-activity">
                  <i className="bx bx-news"></i>
                  <span>My Activity</span>
                </Link>
              </li>
            )}

            {/* Help & Support - Only for Company Manager, Admin Agency, Agent */}
            {(userRole === "COMPANY_MANAGER" ||
              userRole === "FINANCE_COMPANY_MANAGER" ||
              userRole === "ADMIN_AGENCY" ||
              userRole === "ADMIN_AGENCY_MANAGER" ||
              userRole === "AGENT") && (
              <li>
                <Link to="/#" className="has-arrow">
                  <i className="bx bx-help-circle"></i>
                  <span>Help & Support</span>
                </Link>
                <ul className="sub-menu" aria-expanded="false">
                  <li>
                    <Link to="/help-support/upload-guide">
                      Extraction Guide
                    </Link>
                  </li>
                  <li>
                    <Link to="/help-support">Support Center</Link>
                  </li>
                </ul>
              </li>
            )}

            {(shouldShowMenuItem("companies-list") ||
              shouldShowMenuItem("companymanagers") ||
              shouldShowMenuItem("my-company")) && (
              <li>
                <Link to="/#" className="has-arrow ">
                  <i className="bx bx-briefcase-alt-2"></i>
                  <span>{props.t("Company")}</span>
                </Link>
                <ul className="sub-menu" aria-expanded="false">
                  
                  {shouldShowMenuItem("my-company") && (
                    <li>
                      <Link to="/my-company">{props.t("My Company")}</Link>
                    </li>
                  )}
                </ul>
              </li>
            )}

            {(shouldShowMenuItem("agencies") ||
              shouldShowMenuItem("adminagencies")) && (
              <li>
                <Link to="/#" className="has-arrow">
                  <i className="bx bxs-user-detail"></i>
                  <span key="t-jobs">{props.t("Agency")}</span>
                </Link>
                <ul className="sub-menu">
                  {userRole === "ADMIN_AGENCY" && agencyId ? (
                    <li>
                      <Link to={`/agency-overview/${agencyId}`}>
                        {props.t("My Agency")}
                      </Link>
                    </li>
                  ) : (
                    <>
                      {shouldShowMenuItem("agencies") && (
                        <li>
                          <Link to="/agencies">{props.t("Agencies")}</Link>
                        </li>
                      )}
                      {shouldShowMenuItem("adminagencies") && (
                        <li>
                          <Link to="/adminagencies">
                            {props.t("Admin Agencies")}
                          </Link>
                        </li>
                      )}
                    </>
                  )}
                  {shouldShowMenuItem("agents") && (
                    <li>
                      <Link to="/agents">{props.t("Agents")}</Link>
                    </li>
                  )}
                </ul>
              </li>
            )}
            {(shouldShowMenuItem("create-license") ||
              shouldShowMenuItem("licenses")) && (
              <li>
                <Link to="/#" className="has-arrow">
                  <i className="bx bx-money"></i>
                  <span>{props.t("License")}</span>
                </Link>
                <ul className="sub-menu" aria-expanded="false">
                  {shouldShowMenuItem("create-license") && (
                    <li>
                      <Link to="/create-license">
                        {props.t("Create License")}
                      </Link>
                    </li>
                  )}
                  {shouldShowMenuItem("licenses") && (
                    <li>
                      <Link to="/licenses">{props.t("licenses")}</Link>
                    </li>
                  )}
                </ul>
              </li>
            )}
            {(shouldShowMenuItem("mywallet") ||
              shouldShowMenuItem("payments")) && (
              <li>
                <Link to="/#" className="has-arrow ">
                  <i className="bx bx-wallet"></i>
                  <span>{props.t("Payments")}</span>
                </Link>
                <ul className="sub-menu" aria-expanded="false">
                  {shouldShowMenuItem("mywallet") && (
                    <li>
                      <Link to="/mywallet">{props.t("My wallet")}</Link>
                    </li>
                  )}
                  {shouldShowMenuItem("payments") && (
                    <li>
                      <Link to="/payments">{props.t("Payments History")}</Link>
                    </li>
                  )}
                </ul>
              </li>
            )}

            {(shouldShowMenuItem("import-quittance") ||
              shouldShowMenuItem("quittance-list")) && (
              <li>
                <Link to="/#" className="has-arrow ">
                  <i className="bx bx-file"></i>
                  <span>{props.t("Quittance")}</span>
                </Link>
                <ul className="sub-menu" aria-expanded="false">
                  {shouldShowMenuItem("import-quittance") && (
                    <li>
                      <Link to="/import-quittance">
                        {props.t("Smart Quittance")}
                      </Link>
                    </li>
                  )}
                  <li>
                    <Link to="/quittance-list">
                      {props.t("Quittance List")}
                    </Link>
                  </li>

                  <li></li>
                </ul>
              </li>
            )}

            {shouldShowMenuItem("invoices-list") && (
              <li>
                <Link to="/invoices-list">
                  <i className="bx bx-receipt"></i>
                  <span>{props.t("Invoices")}</span>
                </Link>
              </li>
            )}

            {(shouldShowMenuItem("tasks-list") ||
              shouldShowMenuItem("tasks-kanban")) && (
              <li>
                <Link to="/#" className="has-arrow ">
                  <i className="bx bx-task"></i>
                  <span>{props.t("Tasks")}</span>
                </Link>
                <ul className="sub-menu" aria-expanded="false">
                  {shouldShowMenuItem("tasks-list") && (
                    <li>
                      <Link to="/tasks-list">{props.t("Task List")}</Link>
                    </li>
                  )}
                  {shouldShowMenuItem("tasks-kanban") && (
                    <li>
                      <Link to="/tasks-kanban">{props.t("Tasks Kanban")}</Link>
                    </li>
                  )}
                </ul>
              </li>
            )}
            {shouldShowMenuItem("about") && (
              <li>
                <Link to="/about">
                  <i className="bx bx-info-circle"></i>
                  <span>{props.t("About")}</span>
                </Link>
              </li>
            )}
          </ul>
        </div>
      </SimpleBar>
    </React.Fragment>
  );
};

SidebarContent.propTypes = {
  location: PropTypes.object,
  t: PropTypes.any,
};

export default withRouter(withTranslation()(SidebarContent));
