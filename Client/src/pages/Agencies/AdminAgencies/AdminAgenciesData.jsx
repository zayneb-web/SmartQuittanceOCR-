import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Card, CardBody, Col, Row, Badge } from "reactstrap";
import { Link } from "react-router-dom";
import Spinners from "../../../components/Common/Spinner";
import Paginations from "../../../components/Common/Pagination";
import DeleteModal from "../../../components/Common/DeleteModal";
import { deleteAdminAgency } from "../../../api/management";
import { toast } from "react-toastify";

const AdminAgenciesData = ({ jobGrid, onAdminDeleted }) => {
  const [isLoading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);

  // pagination
  const [jobGridData, setJobGridData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const perPageData = 8;
  const indexOfLast = currentPage * perPageData;
  const indexOfFirst = indexOfLast - perPageData;
  const currentData = useMemo(
    () => jobGrid?.slice(indexOfFirst, indexOfLast),
    [jobGrid, indexOfFirst, indexOfLast]
  );

  useEffect(() => {
    setJobGridData(currentData);
  }, [currentData]);

  useEffect(() => {
    setLoading(false);
  }, [jobGrid]);

  const onClickDelete = (admin) => {
    setSelectedAdmin(admin);
    setDeleteModal(true);
  };

  const handleDeleteAdmin = () => {
    if (selectedAdmin && selectedAdmin._id) {
      setDeleteModal(false);
      deleteAdminAgency(selectedAdmin._id)
        .then(() => {
          // Show success message
          toast.success("Admin Agency deleted successfully!");

          // Call the callback to refresh the list in the parent component
          if (onAdminDeleted) {
            onAdminDeleted();
          }
        })
        .catch((error) => {
          console.error("Error deleting admin agency:", error);
          toast.error("Error deleting admin agency. Please try again.");
        })
        .finally(() => {
          setSelectedAdmin(null);
        });
    }
  };

  return (
    <React.Fragment>
      <DeleteModal
        show={deleteModal}
        onDeleteClick={handleDeleteAdmin}
        onCloseClick={() => setDeleteModal(false)}
      />
      {isLoading ? (
        <Spinners setLoading={setLoading} />
      ) : jobGrid.length === 0 ? (
        <div className="text-center my-5">No admin agencies found.</div>
      ) : (
        <>
          <Row>
            {(jobGridData || []).map((item, key) => (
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
                    <h5 className="fs-17 mb-2 text-center">{item.fullName}</h5>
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
                        <strong>Agency:</strong>{" "}
                        {item.agencyId ? item.agencyId.name || "N/A" : "N/A"}
                      </li>
                      <li>
                        <strong>Status:</strong>{" "}
                        <Badge
                          className={item.isActive ? "bg-success" : "bg-danger"}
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
                        to={`/adminagency/${item._id}`}
                        className="btn btn-soft-primary w-50"
                      >
                        View Profile
                      </Link>
                      {/* Delete Button */}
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
            ))}
          </Row>
          <Paginations
            perPageData={perPageData}
            data={jobGrid}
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

AdminAgenciesData.propTypes = {
  jobGrid: PropTypes.array,
  onAdminDeleted: PropTypes.func,
};

export default AdminAgenciesData;
