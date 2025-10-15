import PropTypes from "prop-types";
import React from "react";

import { Routes, Route } from "react-router-dom";
import { connect } from "react-redux";

import { useSelector } from "react-redux";
import { createSelector } from "reselect";

// Import Routes all
import { authProtectedRoutes, publicRoutes } from "./routes/index";

// Import all middleware
import Authmiddleware from "./routes/route";
import ProtectedRoute from "./components/ProtectedRoute";
import Pages404 from "./pages/Utility/pages-404";

// layouts Format
import VerticalLayout from "./components/VerticalLayout/";
import HorizontalLayout from "./components/HorizontalLayout/";
import NonAuthLayout from "./components/NonAuthLayout";

// Import Notification Provider
import { NotificationProvider } from "./contexts/NotificationContext";

// Import scss
import "./assets/scss/theme.scss";

// Import Firebase Configuration file
import { initFirebaseBackend } from "./helpers/firebase_helper";

import fakeBackend from "./helpers/AuthType/fakeBackend";
// Activating fake backend
fakeBackend();

// Only initialize Firebase if environment variables are available
const firebaseConfig = {
  apiKey: import.meta.env.VITE_APP_APIKEY || "",
  authDomain: import.meta.env.VITE_APP_AUTHDOMAIN || "",
  databaseURL: import.meta.env.VITE_APP_DATABASEURL || "",
  projectId: import.meta.env.VITE_APP_PROJECTID || "",
  storageBucket: import.meta.env.VITE_APP_STORAGEBUCKET || "",
  messagingSenderId: import.meta.env.VITE_APP_MESSAGINGSENDERID || "",
  appId: import.meta.env.VITE_APP_APPID || "",
  measurementId: import.meta.env.VITE_APP_MEASUREMENTID || "",
};

// Only init firebase backend if we have valid config
if (firebaseConfig.apiKey && firebaseConfig.projectId) {
  initFirebaseBackend(firebaseConfig);
} else {
  console.log("Firebase not initialized - using fake backend only");
}

const App = () => {
  const LayoutProperties = createSelector(
    (state) => state.Layout,
    (layout) => ({
      layoutType: layout.layoutType,
    })
  );

  const { layoutType } = useSelector(LayoutProperties);

  function getLayout(layoutType) {
    let layoutCls = VerticalLayout;
    switch (layoutType) {
      case "horizontal":
        layoutCls = HorizontalLayout;
        break;
      default:
        layoutCls = VerticalLayout;
        break;
    }
    return layoutCls;
  }

  const Layout = getLayout(layoutType);

  return (
    <NotificationProvider>
      <React.Fragment>
        <Routes>
          {publicRoutes.map((route, idx) => (
            <Route
              path={route.path}
              element={<NonAuthLayout>{route.component}</NonAuthLayout>}
              key={idx}
              exact={true}
            />
          ))}

          {authProtectedRoutes.map((route, idx) => (
            <Route
              path={route.path}
              element={
                <Authmiddleware>
                  <ProtectedRoute>
                    <Layout>{route.component}</Layout>
                  </ProtectedRoute>
                </Authmiddleware>
              }
              key={idx}
              exact={true}
            />
          ))}
          <Route
            path="*"
            element={
              <Authmiddleware>
                <Pages404 />
              </Authmiddleware>
            }
          />
        </Routes>
      </React.Fragment>
    </NotificationProvider>
  );
};

App.propTypes = {
  layout: PropTypes.any,
};

const mapStateToProps = (state) => {
  return {
    layout: state.Layout,
  };
};

export default connect(mapStateToProps, null)(App);
