import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from "reactstrap";

//i18n
import { withTranslation } from "react-i18next";

// Redux
import { connect, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import withRouter from "../../Common/withRouter";
import { logoutUser } from "../../../store/actions";

// users

const ProfileMenu = (props) => {
  const [menu, setMenu] = useState(false);
  const dispatch = useDispatch();

  // Always use localStorage for consistency
  const storedUser = localStorage.getItem("authUser")
    ? JSON.parse(localStorage.getItem("authUser"))
    : null;
  const user = storedUser;

  // Get the correct user ID
  const getUserId = () => {
    if (!user) return null;

    // Try different possible ID fields
    return user._id || user.id || user.uid || null;
  };

  const userId = getUserId();

  useEffect(() => {
    if (localStorage.getItem("authUser")) {
      if (import.meta.env.VITE_APP_DEFAULTAUTH === "firebase") {
        // const obj = JSON.parse(localStorage.getItem("authUser"));
      } else if (
        import.meta.env.VITE_APP_DEFAULTAUTH === "fake" ||
        import.meta.env.VITE_APP_DEFAULTAUTH === "jwt"
      ) {
        // const obj = JSON.parse(localStorage.getItem("authUser"));
      }
    }
  }, [props.success, user]);

  return (
    <React.Fragment>
      <Dropdown
        isOpen={menu}
        toggle={() => setMenu(!menu)}
        className="d-inline-block"
      >
        <DropdownToggle
          className="btn header-item d-flex align-items-center"
          id="page-header-user-dropdown"
          tag="button"
        >
          <div className="avatar-md profile-user-wid mt-4">
            {user && user.photo ? (
              <img
                src={user.photo}
                alt="User Profile"
                className="img-thumbnail rounded-circle"
                style={{
                  height: "36px",
                  width: "36px",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                className="img-thumbnail rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  height: "36px",
                  width: "36px",
                  backgroundColor: "#6c757d",
                  color: "white",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
              >
                {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
          </div>
          <span className="d-none d-xl-inline-block ms-2 me-1">
            {user?.fullName || "User"}
          </span>
          <i className="mdi mdi-chevron-down d-none d-xl-inline-block" />
        </DropdownToggle>
        <DropdownMenu className="dropdown-menu-end">
          {userId ? (
            <DropdownItem tag={Link} to={`/super-admin-abshore/${userId}`}>
              {" "}
              <i className="bx bx-user font-size-16 align-middle me-1" />
              {props.t("Profile")}{" "}
            </DropdownItem>
          ) : (
            <DropdownItem tag={Link} to="/user-profile">
              {" "}
              <i className="bx bx-user font-size-16 align-middle me-1" />
              {props.t("Profile")}{" "}
            </DropdownItem>
          )}
          <DropdownItem tag={Link} to="/mywallet">
            <i className="bx bx-wallet font-size-16 align-middle me-1" />
            {props.t("My Wallet")}
          </DropdownItem>
          <DropdownItem tag="a" href="#">
            <span className="badge bg-success float-end">11</span>
            <i className="bx bx-wrench font-size-16 align-middle me-1" />
            {props.t("Settings")}
          </DropdownItem>
          <DropdownItem tag={Link} to="/auth-lock-screenn">
            <i className="bx bx-lock-open font-size-16 align-middle me-1" />
            {props.t("Lock screen")}
          </DropdownItem>
          <div className="dropdown-divider" />
          <Link to="/logout" className="dropdown-item">
            <i className="bx bx-power-off font-size-16 align-middle me-1 text-danger" />
            <span>{props.t("Logout")}</span>
          </Link>
        </DropdownMenu>
      </Dropdown>
    </React.Fragment>
  );
};

ProfileMenu.propTypes = {
  success: PropTypes.any,
  t: PropTypes.any,
};

const mapStatetoProps = (state) => {
  const { error, success } = state.Profile;
  return { error, success };
};

export default withRouter(
  connect(mapStatetoProps, {})(withTranslation()(ProfileMenu))
);
