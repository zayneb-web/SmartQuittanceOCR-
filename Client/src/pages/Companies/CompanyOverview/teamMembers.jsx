import PropTypes from "prop-types";
import { Card, CardBody, UncontrolledTooltip } from "reactstrap";

const TeamMembers = ({ managers = [], financeManagers = [] }) => {
  return (
    <Card>
      <CardBody>
        <h4 className="card-title mb-4">Team Members</h4>

        <div className="mb-4">
          <h5 className="font-size-14">Managers</h5>
          {managers.length > 0 ? (
            <div className="d-flex flex-wrap gap-2">
              {managers.map((manager, index) => (
                <div className="avatar-group-item" key={index}>
                  <UncontrolledTooltip
                    placement="bottom"
                    target={`manager-tooltip-${manager._id}`}
                  >
                    {manager.fullName}
                  </UncontrolledTooltip>
                  {manager.avatar ? (
                    <img
                      src={manager.avatar}
                      alt=""
                      className="rounded-circle avatar-sm"
                      id={`manager-tooltip-${manager._id}`}
                    />
                  ) : (
                    <div
                      className="avatar-sm"
                      id={`manager-tooltip-${manager._id}`}
                    >
                      <span className="avatar-title rounded-circle bg-primary text-white">
                        {manager.fullName?.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">No managers assigned</p>
          )}
        </div>

        <div>
          <h5 className="font-size-14">Finance Managers</h5>
          {financeManagers.length > 0 ? (
            <div className="d-flex flex-wrap gap-2">
              {financeManagers.map((manager, index) => (
                <div className="avatar-group-item" key={index}>
                  <UncontrolledTooltip
                    placement="bottom"
                    color="white"
                    target={`finance-tooltip-${manager._id}`}
                  >
                    {manager.fullName}
                  </UncontrolledTooltip>
                  {manager.avatar ? (
                    <img
                      src={manager.avatar}
                      alt=""
                      className="rounded-circle avatar-sm"
                      id={`finance-tooltip-${manager._id}`}
                    />
                  ) : (
                    <div
                      className="avatar-sm"
                      id={`finance-tooltip-${manager._id}`}
                    >
                      <span className="avatar-title rounded-circle bg-success text-white">
                        {manager.fullName?.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">No finance managers assigned</p>
          )}
        </div>
      </CardBody>
    </Card>
  );
};

TeamMembers.propTypes = {
  managers: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string,
      fullName: PropTypes.string,
      avatar: PropTypes.string,
    })
  ),
  financeManagers: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string,
      fullName: PropTypes.string,
      avatar: PropTypes.string,
    })
  ),
};

export default TeamMembers;
