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

const TransactionModal = (props) => {
  const { isOpen, toggle, transaction } = props;

  const getStatusBadgeClass = (status) => {
    if (status === "succeeded" || status === "paid") return "success";
    if (status === "pending" || status === "pending_verification")
      return "warning";
    if (status === "failed") return "danger";
    if (status === "refunded") return "info";
    return "secondary";
  };

  const getStatusDisplayText = (status) => {
    switch (status) {
      case "succeeded":
        return "Paid";
      case "paid":
        return "Paid";
      case "pending":
        return "Pending";
      case "pending_verification":
        return "Pending Verification";
      case "failed":
        return "Failed";
      case "refunded":
        return "Refunded";
      default:
        return status;
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case "paypal":
        return "fab fa-cc-paypal";
      case "bank_transfer":
        return "fas fa-university";
      case "credit_card":
        return "fab fa-cc-mastercard";
      case "stripe":
        return "fab fa-cc-stripe";
      default:
        return "fas fa-credit-card";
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
        <ModalHeader toggle={toggle}>Payment Details</ModalHeader>
        <ModalBody>
          <div className="table-responsive">
            <Table className="table align-middle table-nowrap">
              <tbody>
                <tr>
                  <td>
                    <strong>Payment ID:</strong>
                  </td>
                  <td>{transaction?.stripe_payment_intent_id || "N/A"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>License ID:</strong>
                  </td>
                  <td>{transaction?.licence_id || "N/A"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>Amount:</strong>
                  </td>
                  <td className="fw-bold text-success">
                    $
                    {transaction?.amount
                      ? parseFloat(transaction.amount).toFixed(2)
                      : "N/A"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Currency:</strong>
                  </td>
                  <td>{transaction?.currency || "N/A"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>Payment Date:</strong>
                  </td>
                  <td>
                    {transaction?.payment_date
                      ? moment(transaction.payment_date).format(
                          "MMM DD, YYYY HH:mm"
                        )
                      : "N/A"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Payment Status:</strong>
                  </td>
                  <td>
                    <Badge
                      className={`badge-soft-${getStatusBadgeClass(
                        transaction?.status
                      )}`}
                    >
                      {getStatusDisplayText(transaction?.status)}
                    </Badge>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Payment Method:</strong>
                  </td>
                  <td>
                    <span>
                      <i
                        className={`${getPaymentMethodIcon(
                          transaction?.payment_method
                        )} me-1`}
                      ></i>
                      {transaction?.payment_method || "N/A"}
                    </span>
                  </td>
                </tr>
                {transaction?.stripe_payment_intent_id && (
                  <tr>
                    <td>
                      <strong>Stripe Payment Intent:</strong>
                    </td>
                    <td>
                      <span className="text-muted font-size-12">
                        {transaction.stripe_payment_intent_id}
                      </span>
                    </td>
                  </tr>
                )}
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

TransactionModal.propTypes = {
  toggle: PropTypes.func,
  isOpen: PropTypes.bool,
  transaction: PropTypes.object,
};

export default TransactionModal;
