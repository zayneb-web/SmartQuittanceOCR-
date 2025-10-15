import PropTypes from "prop-types";
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Table,
  Badge,
} from "reactstrap";
import moment from "moment";

const LicenseModal = (props) => {
  const { isOpen, toggle, transaction } = props;

  const getTypeLabel = (type) => {
    switch (type) {
      case "basic":
        return "Basic";
      case "professional":
        return "Professional";
      case "enterprise":
        return "Enterprise";
      default:
        return "Unknown";
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "pending":
        return "warning";
      case "paid":
        return "success";
      case "expired":
        return "danger";
      case "cancelled":
        return "secondary";
      case "pending_verification":
        return "info";
      default:
        return "info";
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      role="dialog"
      autoFocus={true}
      centered={true}
      className="exampleModal"
      tabIndex="-1"
      toggle={toggle}
    >
      <div className="modal-content">
        <ModalHeader toggle={toggle}>License Details</ModalHeader>
        <ModalBody>
          <div className="table-responsive">
            <Table className="table align-middle table-nowrap">
              <tbody>
                <tr>
                  <td>
                    <strong>License Key:</strong>
                  </td>
                  <td>{transaction?.license_key || "N/A"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>Company Email:</strong>
                  </td>
                  <td>{transaction?.company_email || "N/A"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>License Type:</strong>
                  </td>
                  <td>
                    <Badge
                      className={`badge-soft-${getStatusBadgeClass(
                        transaction?.type
                      )}`}
                    >
                      {getTypeLabel(transaction?.type)}
                    </Badge>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Status:</strong>
                  </td>
                  <td>
                    <Badge
                      className={`badge-soft-${getStatusBadgeClass(
                        transaction?.status
                      )}`}
                    >
                      {transaction?.status || "N/A"}
                    </Badge>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Price:</strong>
                  </td>
                  <td>$ {transaction?.price || "N/A"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>Start Date:</strong>
                  </td>
                  <td>
                    {transaction?.start_date
                      ? moment(transaction.start_date).format("DD MMM, YYYY")
                      : "N/A"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>End Date:</strong>
                  </td>
                  <td>
                    {transaction?.end_date
                      ? moment(transaction.end_date).format("DD MMM, YYYY")
                      : "N/A"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Description:</strong>
                  </td>
                  <td>{transaction?.description || "N/A"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>Verification Code:</strong>
                  </td>
                  <td>{transaction?.verification_code || "N/A"}</td>
                </tr>
                
                <tr>
                  <td>
                    <strong>Stripe Checkout ID:</strong>
                  </td>
                  <td>{transaction?.stripe_checkout_id || "N/A"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>Stripe Payment Intent ID:</strong>
                  </td>
                  <td>{transaction?.stripe_payment_intent_id || "N/A"}</td>
                </tr>
              </tbody>
            </Table>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button type="button" color="secondary" onClick={toggle}>
            Close
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
};

LicenseModal.propTypes = {
  toggle: PropTypes.func,
  isOpen: PropTypes.bool,
  transaction: PropTypes.object,
};

export default LicenseModal;
