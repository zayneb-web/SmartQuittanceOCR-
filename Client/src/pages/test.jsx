import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getAdminAgencyById } from "../api/management"; // Adjust the path as needed

const AdminAgencyProfile = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (id) {
      getAdminAgencyById(id)
        .then((res) => setData(res.data))
        .catch((err) => console.error(err));
    }
  }, [id]);

  return (
    <div>
      <h2>Admin Agency Profile</h2>
      {data ? <pre>{JSON.stringify(data, null, 2)}</pre> : "Loading..."}
    </div>
  );
};

export default AdminAgencyProfile;