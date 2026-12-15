import { useEffect, useState } from "react";
import {
  createPatient,
  deletePatient,
  dischargePatient,
  fetchOptions,
  fetchPatients,
  updatePatient,
} from "./api";
import DeleteDialog from "./components/DeleteDialog";
import FilterBar from "./components/FilterBar";
import Header from "./components/Header";
import PatientFormModal from "./components/PatientFormModal";
import PatientList from "./components/PatientList";
import Toast from "./components/Toast";

const EMPTY_OPTIONS = {
  genders: [],
  wards: [],
  departments: [],
  doctors: [],
  statuses: ["Admitted", "Discharged"],
};

const EMPTY_FILTERS = {
  ward: "",
  department: "",
  doctor: "",
};

export default function App() {
  const [options, setOptions] = useState(EMPTY_OPTIONS);
  const [patients, setPatients] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deletingPatient, setDeletingPatient] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (options.wards.length > 0) return;
    let active = true;
    fetchOptions()
      .then((data) => {
        if (active) setOptions(data);
      })
      .catch(() => {
        if (active) {
          setToast({ type: "error", message: "Could not load ward and doctor lists." });
        }
      });
    return () => {
      active = false;
    };
  }, [reloadTick, options.wards.length]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    fetchPatients({
      ...filters,
      search: debouncedSearch,
    })
      .then((data) => {
        if (active) {
          setPatients(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err.message || "Unable to reach the hospital server.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters, debouncedSearch, reloadTick]);

  const hasActiveFilters = Boolean(
    filters.ward || filters.department || filters.doctor || searchInput.trim()
  );

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS);
    setSearchInput("");
    setDebouncedSearch("");
  }

  function handleOpenAdd() {
    setEditingPatient(null);
    setFormOpen(true);
  }

  function handleOpenEdit(patient) {
    setEditingPatient(patient);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSaving(true);
    try {
      if (editingPatient) {
        await updatePatient(editingPatient.id, payload);
        setToast({ type: "success", message: `${payload.name} updated.` });
      } else {
        await createPatient(payload);
        setToast({ type: "success", message: `${payload.name} admitted.` });
      }
      setFormOpen(false);
      setEditingPatient(null);
      setReloadTick((tick) => tick + 1);
    } catch (err) {
      if (err.status !== 422) {
        setToast({ type: "error", message: err.message || "Failed to save patient." });
      }
      throw err;
    } finally {
      setSaving(false);
    }
  }

  async function handleDischarge(patient) {
    setBusyId(patient.id);
    try {
      await dischargePatient(patient.id);
      setToast({ type: "success", message: `${patient.name} marked as Discharged.` });
      setReloadTick((tick) => tick + 1);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Failed to discharge patient." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingPatient) return;
    setDeleting(true);
    try {
      await deletePatient(deletingPatient.id);
      setToast({ type: "success", message: `${deletingPatient.name} removed.` });
      setDeletingPatient(null);
      setReloadTick((tick) => tick + 1);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Failed to delete patient." });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="app-shell">
      <Header onAddClick={handleOpenAdd} />

      <main className="main-content">
        <FilterBar
          options={options}
          filters={filters}
          searchInput={searchInput}
          onFilterChange={handleFilterChange}
          onSearchChange={setSearchInput}
          onClear={handleClearFilters}
          hasActiveFilters={hasActiveFilters}
          resultCount={patients.length}
          loading={loading}
        />

        <PatientList
          patients={patients}
          loading={loading}
          error={loadError}
          hasActiveFilters={hasActiveFilters}
          busyId={busyId}
          onRetry={() => setReloadTick((tick) => tick + 1)}
          onClearFilters={handleClearFilters}
          onAddClick={handleOpenAdd}
          onEdit={handleOpenEdit}
          onDischarge={handleDischarge}
          onDelete={setDeletingPatient}
        />
      </main>

      <PatientFormModal
        isOpen={formOpen}
        patient={editingPatient}
        options={options}
        saving={saving}
        onClose={() => {
          setFormOpen(false);
          setEditingPatient(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <DeleteDialog
        patient={deletingPatient}
        deleting={deleting}
        onCancel={() => setDeletingPatient(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
