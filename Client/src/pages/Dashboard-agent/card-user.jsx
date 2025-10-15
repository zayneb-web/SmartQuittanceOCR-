import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  Row,
  Col,
  Card,
  CardBody,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from "reactstrap";

//Import Images
import avatar1 from "../../assets/images/users/avatar-1.jpg";

const CardUser = () => {
  const [settingsMenu, setSettingsMenu] = useState(false);

  // Get user data from Redux store
  let user = useSelector((state) => state.auth && state.auth.user);
  if (!user) {
    const stored = localStorage.getItem("authUser");
    if (stored) user = JSON.parse(stored);
  }

  if (!user) {
    return <div>Loading user...</div>;
  }

  return (
    <React.Fragment>
      <Row className="mb-4">
        <Col lg="12">
          <Card className="border-0 shadow-sm">
            <CardBody className="py-3">
              <Row className="align-items-center">
                <Col lg="8">
                  <div className="d-flex align-items-center">
                    <div className="flex-shrink-0 me-3">
                      <img
                        src={user.photo || avatar1}
                        alt=""
                        className="avatar-lg rounded-circle img-thumbnail"
                        onError={(e) => {
                          e.target.src = avatar1;
                        }}
                      />
                    </div>
                    <div className="flex-grow-1">
                      <h4 className="mb-1 text-primary">
                        Welcome back, {user.fullName || "Admin"}!
                      </h4>
                      <p className="text-muted mb-0">Agency Admin Dashboard</p>
                      <small className="text-muted">
                        Role: {user.role || "Agency Admin"}
                      </small>
                    </div>
                  </div>
                </Col>

                <Col lg="4" className="text-end">
                  <Dropdown
                    isOpen={settingsMenu}
                    toggle={() => {
                      setSettingsMenu(!settingsMenu);
                    }}
                  >
                    <DropdownToggle
                      tag="button"
                      className="btn btn-primary btn-sm"
                    >
                      <i className="bx bxs-cog align-middle me-1" /> Settings
                    </DropdownToggle>
                    <DropdownMenu className="dropdown-menu-end">
                      <DropdownItem href="#">Profile Settings</DropdownItem>
                      <DropdownItem href="#">Agency Settings</DropdownItem>
                      <DropdownItem href="#">Preferences</DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                </Col>
              </Row>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default CardUser;
