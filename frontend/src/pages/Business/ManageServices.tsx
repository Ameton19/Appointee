
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, Pencil, Trash2, Clock, X } from "lucide-react";
import api from "../../services/api";

interface Service {
  _id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  isActive: boolean;
}

interface ServiceForm {
  name: string;
  description: string;
  price: string;
  duration: string;
}

const ManageServices = () => {
  const { businessId } = useParams();
  const navigate = useNavigate();

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState<ServiceForm>({
    name: "",
    description: "",
    price: "",
    duration: "30",
  });

  const fetchServices = async () => {
    try {
      const response = await api.get(
        `/services/business/${businessId}`
      );
      setServices(response.data.services);
    } catch {
      setError("Unable to load services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (businessId) {
      fetchServices();
    }
  }, [businessId]);

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      price: "",
      duration: "30",
    });
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const serviceData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        duration: Number(form.duration),
      };

      if (
        !serviceData.name ||
        !Number.isFinite(serviceData.price) ||
        serviceData.price < 0 ||
        !Number.isInteger(serviceData.duration) ||
        serviceData.duration <= 0
      ) {
        setError("Enter a valid name, price and duration.");
        return;
      }

      if (editingId) {
        await api.put(`/services/${editingId}`, serviceData);
      } else {
        await api.post("/services", {
          ...serviceData,
          businessId,
        });
      }

      resetForm();
      await fetchServices();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to save service."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (service: Service) => {
    setEditingId(service._id);
    setForm({
      name: service.name,
      description: service.description || "",
      price: String(service.price),
      duration: String(service.duration),
    });
    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/services/${id}`);
      await fetchServices();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to delete service."
      );
    }
  };

  const toggleStatus = async (service: Service) => {
    try {
      await api.put(`/services/${service._id}`, {
        isActive: !service.isActive,
      });
      await fetchServices();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to update service."
      );
    }
  };

  if (loading) {
    return <div className="p-10 text-center">Loading services...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => navigate("/business/dashboard")}
          className="text-purple-600 font-medium mb-6"
        >
          ← Back to Dashboard
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Manage Services
            </h1>
            <p className="text-gray-500 mt-2">
              Add and manage the services your business offers.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="bg-purple-600 text-white px-5 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-purple-700"
          >
            <Plus size={19} />
            Add Service
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {showForm && (
          <div className="bg-white border rounded-xl p-6 mb-8 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">
                {editingId ? "Edit Service" : "Add New Service"}
              </h2>

              <button onClick={resetForm}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Service Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="e.g. Haircut"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  rows={3}
                  placeholder="Describe this service..."
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Price (₦)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="w-full border rounded-lg p-3"
                    placeholder="15000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Duration (minutes)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                    className="w-full border rounded-lg p-3"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  disabled={saving}
                  type="submit"
                  className="bg-purple-600 text-white px-6 py-3 rounded-lg disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Service"
                    : "Save Service"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="border px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {services.length === 0 ? (
          <div className="bg-white border rounded-xl p-12 text-center">
            <h2 className="text-xl font-semibold">
              No services yet
            </h2>
            <p className="text-gray-500 mt-2">
              Start by adding your first service.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {services.map((service) => (
              <div
                key={service._id}
                className="bg-white border rounded-xl p-6 shadow-sm"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {service.name}
                    </h3>
                    <p className="text-gray-500 text-sm mt-2">
                      {service.description || "No description provided."}
                    </p>
                  </div>

                  <span
                    className={`text-xs px-3 py-1 rounded-full h-fit ${
                      service.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {service.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex justify-between mt-6 text-sm">
                  <strong className="text-purple-700">
                    ₦{Number(service.price).toLocaleString("en-NG")}
                  </strong>

                  <span className="flex items-center gap-1 text-gray-500">
                    <Clock size={15} />
                    {service.duration} mins
                  </span>
                </div>

                <div className="flex gap-3 mt-6 pt-4 border-t">
                  <button
                    onClick={() => handleEdit(service)}
                    className="flex items-center gap-2 text-purple-600 text-sm"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    onClick={() => toggleStatus(service)}
                    className="text-sm text-gray-600"
                  >
                    {service.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    onClick={() => handleDelete(service._id)}
                    className="flex items-center gap-2 text-red-600 text-sm ml-auto"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageServices;
