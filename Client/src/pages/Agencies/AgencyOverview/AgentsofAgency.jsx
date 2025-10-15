import PropTypes from "prop-types";
import { CardBody, Table, Badge } from "reactstrap";

const AgentsofAgency = ({ agents }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case "ACTIVE":
        return <Badge color="success">Active</Badge>;
      case "INACTIVE":
        return <Badge color="danger">Inactive</Badge>;
      default:
        return <Badge color="warning">Pending</Badge>;
    }
  };

  return (
    <CardBody>
      <h4 className="card-title mb-4">Agents</h4>
      {agents && agents.length > 0 ? (
        <div className="table-responsive">
          <Table className="table align-middle table-nowrap mb-0">
            <thead className="table-light">
              <tr>
                <th className="text-center">Agent</th>
                <th className="text-center">Email</th>
                <th className="text-center">Phone</th>
                <th className="text-center">Status</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((agent, index) => (
                <tr key={agent._id || index}>
                  <td className="text-center">
                    <div className="d-flex align-items-center justify-content-center">
                      <div className="avatar-sm me-2">
                        <div className="avatar-title bg-info rounded-circle">
                          <i className="mdi mdi-account text-white"></i>
                        </div>
                      </div>
                      <div>
                        <h6 className="mb-0">
                          {agent.name || agent.fullName || "N/A"}
                        </h6>
                      </div>
                    </div>
                  </td>
                  <td className="text-center">
                    <span className="text-muted">{agent.email || "N/A"}</span>
                  </td>
                  <td className="text-center">
                    <span className="text-muted">{agent.phone || "N/A"}</span>
                  </td>
                  <td className="text-center">
                    {getStatusBadge(agent.status)}
                  </td>
                  <td className="text-center">
                    <button className="btn btn-sm btn-outline-primary">
                      <i className="mdi mdi-eye"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-4">
          <i
            className="mdi mdi-account-multiple-outline text-muted"
            style={{ fontSize: "3rem" }}
          ></i>
          <p className="text-muted mt-2">No agents found for this agency</p>
        </div>
      )}
    </CardBody>
  );
};

AgentsofAgency.propTypes = {
  agents: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      fullName: PropTypes.string,
      email: PropTypes.string,
      phone: PropTypes.string,
      status: PropTypes.string,
    })
  ),
};

export default AgentsofAgency;
