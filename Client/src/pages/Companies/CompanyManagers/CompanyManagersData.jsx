import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Card, CardBody, Col, Row, Badge } from "reactstrap";
import { Link } from "react-router-dom";
import Paginations from "../../../components/Common/Pagination";
import DeleteModal from "../../../components/Common/DeleteModal";
import { deleteCompanyManager } from "../../../api/management";

const CompanyManagersData = ({ companyManagers = [], onManagerDeleted }) => {
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedManager, setSelectedManager] = useState(null);

  const [companyManagersData, setCompanyManagersData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const perPageData = 8;
  const indexOfLast = currentPage * perPageData;
  const indexOfFirst = indexOfLast - perPageData;

  const currentData = useMemo(
    () =>
      Array.isArray(companyManagers)
        ? companyManagers.slice(indexOfFirst, indexOfLast)
        : [],
    [companyManagers, indexOfFirst, indexOfLast]
  );

  useEffect(() => {
    setCompanyManagersData(currentData);
  }, [currentData]);

  // Company managers data received

  const onClickDelete = (manager) => {
    setSelectedManager(manager);
    setDeleteModal(true);
  };

  const handleDeleteManager = () => {
    if (selectedManager && selectedManager._id) {
      setDeleteModal(false);
      deleteCompanyManager(selectedManager._id)
        .then(() => {
          // Call the callback to refresh the list in the parent component
          if (onManagerDeleted) {
            onManagerDeleted();
          }
        })
        .catch((error) => {
          console.error("Error deleting company manager:", error);
        })
        .finally(() => {
          setSelectedManager(null);
        });
    }
  };

  return (
    <React.Fragment>
      <DeleteModal
        show={deleteModal}
        onDeleteClick={handleDeleteManager}
        onCloseClick={() => setDeleteModal(false)}
      />
      {companyManagers.length === 0 ? (
        <div className="text-center my-5">No company managers found.</div>
      ) : (
        <>
          <Row>
            {(companyManagersData || []).map((item, key) => {
              return (
                <Col xl={3} md={6} key={key}>
                  <Card>
                    <CardBody>
                      <div className="favorite-icon">
                        {/* You might want to add a favorite icon here if needed */}
                      </div>
                      <img
                        src={item.photo || "/user-placeholder.png"}
                        alt="profile"
                        height="50"
                        className="mb-3 d-block mx-auto"
                        style={{ objectFit: "cover", borderRadius: "50%" }}
                      />
                      <h5 className="fs-17 mb-2 text-center">
                        {item.fullName}
                      </h5>
                      <small className="text-muted fw-normal d-block text-center">
                        ({item.role})
                      </small>
                      <ul className="list-unstyled mb-2 text-center">
                        <li>
                          <strong>Email:</strong> {item.email}
                        </li>
                        <li>
                          <strong>Phone:</strong> {item.phoneNumber}
                        </li>
                        <li>
                          <strong>Company:</strong>{" "}
                          {item.company ? item.company.nom || "N/A" : "N/A"}
                        </li>
                        <li>
                          <strong>Status:</strong>{" "}
                          <Badge
                            className={
                              item.isActive ? "bg-success" : "bg-danger"
                            }
                          >
                            {item.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </li>
                        <li>
                          <strong>Created At:</strong>{" "}
                          {new Date(item.createdAt).toLocaleDateString()}
                        </li>
                      </ul>
                      <div className="mt-4 d-flex justify-content-center gap-2">
                        <Link
                          to={`/companymanager/${item._id}`}
                          className="btn btn-soft-primary w-50"
                        >
                          View Profile
                        </Link>

                        <Link
                          to="#"
                          className="btn btn-soft-danger w-25"
                          onClick={() => onClickDelete(item)}
                        >
                          <i className="mdi mdi-trash-can-outline" />
                        </Link>
                      </div>
                    </CardBody>
                  </Card>
                </Col>
              );
            })}
          </Row>
          <Paginations
            perPageData={perPageData}
            data={companyManagers}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            isShowingPageLength={true}
            paginationDiv="col-sm-12 col-md-7"
            paginationClass="pagination justify-content-end pagination-rounded"
          />
        </>
      )}
    </React.Fragment>
  );
};

CompanyManagersData.propTypes = {
  companyManagers: PropTypes.array,
  onManagerDeleted: PropTypes.func,
};

export default CompanyManagersData;
