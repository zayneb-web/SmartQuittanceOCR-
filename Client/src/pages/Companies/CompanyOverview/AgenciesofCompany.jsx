import PropTypes from "prop-types";
import { Card, CardBody, Badge } from "reactstrap";
import TableContainer from "../../../components/Common/TableContainer";
import { useMemo } from "react";

const AgencyMembers = ({ agencies = [] }) => {
  const columns = useMemo(
    () => [
      {
        header: "Agency Name",
        accessorKey: "name",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return (
            <div className="d-flex align-items-center">
              {/* If you have a logo field, use it here, otherwise remove */}
              {/* {cellProps.row.original.logo ? (
                <img
                  src={cellProps.row.original.logo}
                  alt=""
                  className="rounded-circle avatar-sm me-2"
                />
              ) : ( */}
              <div className="avatar-sm me-2">
                <span className="avatar-title rounded-circle bg-info text-white">
                  {cellProps.row.original.name?.charAt(0)}
                </span>
              </div>
              {/* )} */}
              <div>{cellProps.row.original.name}</div>
            </div>
          );
        },
      },
      {
        header: "Email",
        accessorKey: "contact.email",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => cellProps.row.original.contact?.email || "",
      },
      {
        header: "Phone",
        accessorKey: "contact.phone",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => cellProps.row.original.contact?.phone || "",
      },
      {
        header: "Status",
        accessorKey: "status",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return (
            <Badge
              className={
                "font-size-11 badge-soft-" +
                (cellProps.row.original.status === "ACTIVE"
                  ? "success"
                  : cellProps.row.original.status === "SUSPENDED"
                  ? "warning"
                  : "danger")
              }
            >
              {cellProps.row.original.status}
            </Badge>
          );
        },
      },
      {
        header: "Created At",
        accessorKey: "createdAt",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const date = cellProps.row.original.createdAt;
          if (!date) return "";
          const d = new Date(date);
          return d.toLocaleDateString("fr-FR"); // DD/MM/YYYY
        },
      },
    ],
    []
  );

  return (
    <Card>
      <CardBody>
        <div className="mb-4 h4 card-title">Agencies</div>
        {agencies.length > 0 ? (
          <TableContainer
            columns={columns}
            data={agencies}
            isGlobalFilter={false}
            tableClass="align-middle table-nowrap mb-0"
            theadClass="table-light"
          />
        ) : (
          <p className="text-muted">No agencies assigned</p>
        )}
      </CardBody>
    </Card>
  );
};

AgencyMembers.propTypes = {
  agencies: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      contact: PropTypes.shape({
        email: PropTypes.string,
        phone: PropTypes.string,
      }),
      status: PropTypes.string,
      createdAt: PropTypes.string,
    })
  ),
};

export default AgencyMembers;
