import { useEffect, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";

import { getMyEndpoints } from "../../../services/endpointApi";
import { getLatestResult } from "../../../services/monitoringApi";

import AddEndpointModal from "../components/AddEndpointModal";
import UpdateEndpointModal from "../components/UpdateEndpointModal";
import DeleteEndpointModal from "../components/DeleteEndpointModal";
import EndpointActions from "../components/EndpointActions";

function EndpointsPage() {

  const outletContext = useOutletContext();
  const searchQuery = outletContext?.searchQuery || "";
  const [localSearch, setLocalSearch] = useState("");

  const [endpoints, setEndpoints] = useState([]);
  const [endpointStatuses, setEndpointStatuses] = useState({});
  const [filter, setFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [endpointToUpdate, setEndpointToUpdate] = useState(null);
  const [endpointToDelete, setEndpointToDelete] = useState(null);

  const fetchEndpoints = async () => {
    try {
      setError("");

      const response = await getMyEndpoints();
      const data = response.data;

      setEndpoints(data);

      const results = await Promise.allSettled(
        data.map((endpoint) => getLatestResult(endpoint.id))
      );

      const statuses = {};

      results.forEach((result, index) => {
        statuses[data[index].id] =
          result.status === "fulfilled"
            ? result.value.data
            : null;
      });

      setEndpointStatuses(statuses);
    } catch (err) {
      setError("Impossible de charger les endpoints.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEndpoints();
  }, []);

  const handleAddSuccess = (newEndpoint) => {
    setEndpoints((prev) => [...prev, newEndpoint]);
    setShowAddModal(false);
  };

  const handleUpdateSuccess = (updatedEndpoint) => {
    setEndpoints((prev) =>
      prev.map((endpoint) =>
        endpoint.id === updatedEndpoint.id
          ? updatedEndpoint
          : endpoint
      )
    );

    setEndpointToUpdate(null);
  };

  const handleDeleteSuccess = () => {
    const deletedId = endpointToDelete.id;

    setEndpoints((prev) =>
      prev.filter((endpoint) => endpoint.id !== deletedId)
    );

    setEndpointStatuses((prev) => {
      const updated = { ...prev };
      delete updated[deletedId];
      return updated;
    });

    setEndpointToDelete(null);
  };

  const getStatus = (endpoint) => {
    const result = endpointStatuses[endpoint.id];

    if (result === null || result === undefined) {
      return "NOT_CHECKED";
    }

    return result.success ? "UP" : "DOWN";
  };

  const filteredEndpoints = endpoints.filter((endpoint) => {
    const matchesSearch =
        endpoint.name?.toLowerCase().includes(localSearch.toLowerCase()) ||
        endpoint.url?.toLowerCase().includes(localSearch.toLowerCase());

    const status = getStatus(endpoint);
    const matchesFilter = filter === "ALL" || status === filter;

    return matchesSearch && matchesFilter;
  });

  const statusStyle = {
    UP: "bg-green-100 text-green-700",
    DOWN: "bg-red-100 text-red-700",
    NOT_CHECKED: "bg-slate-100 text-slate-600",
  };

  const statusLabel = {
    UP: "UP",
    DOWN: "DOWN",
    NOT_CHECKED: "Not checked",
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Endpoints
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor all your endpoints.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
        >
          + Add Endpoint
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex-1">
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search endpoints..."
            className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["ALL", "UP", "DOWN", "NOT_CHECKED"].map((value) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                filter === value
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {value === "ALL"
                ? "All"
                : value === "NOT_CHECKED"
                  ? "Not checked"
                  : value}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Endpoints table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">URL</th>
                <th className="px-6 py-4 font-medium">Created At</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-500">
                    Loading endpoints...
                  </td>
                </tr>
              ) : filteredEndpoints.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-500">
                    No endpoints found.
                  </td>
                </tr>
              ) : (
                filteredEndpoints.map((endpoint) => {
                  const status = getStatus(endpoint);

                  return (
                    <tr key={endpoint.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {endpoint.name}
                      </td>

                      <td className="max-w-xs truncate px-6 py-4 text-slate-500">
                        {endpoint.url}
                      </td>

                      <td className="px-6 py-4 text-slate-500">
                        {endpoint.createdAt
                          ? new Date(endpoint.createdAt).toLocaleDateString()
                          : "-"}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle[status]}`}>
                          {statusLabel[status]}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <EndpointActions
                          endpointId={endpoint.id}
                          onUpdate={(id) =>
                            setEndpointToUpdate(
                              endpoints.find((item) => item.id === id)
                            )
                          }
                          onDelete={(id) =>
                            setEndpointToDelete(
                              endpoints.find((item) => item.id === id)
                            )
                          }
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
          {filteredEndpoints.length} endpoint(s)
        </div>
      </div>

      {/* Modals */}
      {showAddModal && (
        <AddEndpointModal
          onClose={() => setShowAddModal(false)}
          onSuccess={handleAddSuccess}
        />
      )}

      {endpointToUpdate && (
        <UpdateEndpointModal
          endpoint={endpointToUpdate}
          onClose={() => setEndpointToUpdate(null)}
          onSuccess={handleUpdateSuccess}
        />
      )}

      {endpointToDelete && (
        <DeleteEndpointModal
          endpoint={endpointToDelete}
          onClose={() => setEndpointToDelete(null)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}

export default EndpointsPage;
