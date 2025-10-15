import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Card, CardBody, Col, Row, Badge } from "reactstrap";
import { Link } from "react-router-dom";
import Spinners from "../../../components/Common/Spinner";
import Paginations from "../../../components/Common/Pagination";
import DeleteModal from "../../../components/Common/DeleteModal";
import { deleteAgent } from "../../../api/management";

const AgentsData = ({ agentsGrid, onAgentDeleted }) => {
  const [isLoading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);

  // pagination
  const [agentsGridData, setAgentsGridData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const perPageData = 8;
  const indexOfLast = currentPage * perPageData;
  const indexOfFirst = indexOfLast - perPageData;
  const currentData = useMemo(
    () => agentsGrid?.slice(indexOfFirst, indexOfLast),
    [agentsGrid, indexOfFirst, indexOfLast]
  );

  useEffect(() => {
    setAgentsGridData(currentData);
  }, [currentData]);

  useEffect(() => {
    setLoading(false);
  }, [agentsGrid]);

  const onClickDelete = (agent) => {
    setSelectedAgent(agent);
    setDeleteModal(true);
  };

  const handleDeleteAgent = () => {
    if (selectedAgent && selectedAgent._id) {
      setDeleteModal(false);
      deleteAgent(selectedAgent._id)
        .then(() => {
          // Call the callback to refresh the list in the parent component
          if (onAgentDeleted) {
            onAgentDeleted();
          }
        })
        .catch((error) => {
          console.error("Error deleting agent:", error);
        })
        .finally(() => {
          setSelectedAgent(null);
        });
    }
  };

  return (
    <React.Fragment>
      <DeleteModal
        show={deleteModal}
        onDeleteClick={handleDeleteAgent}
        onCloseClick={() => setDeleteModal(false)}
      />
      {isLoading ? (
        <Spinners setLoading={setLoading} />
      ) : agentsGrid.length === 0 ? (
        <div className="text-center my-5">No agents found.</div>
      ) : (
        <>
          <Row>
            {(agentsGridData || []).map((item, key) => (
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
                        {item.agency ? item.agency.name || "N/A" : "N/A"}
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
                        to={`/agent/${item._id}`}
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
            data={agentsGrid}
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

AgentsData.propTypes = {
  agentsGrid: PropTypes.array,
  onAgentDeleted: PropTypes.func,
};

export default AgentsData;
