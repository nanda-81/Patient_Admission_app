import { CheckCircle2, Pencil, Trash2 } from "lucide-react";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dateObj);
}

export default function PatientList({
  patients,
  loading,
  error,
  hasActiveFilters,
  busyId,
  onRetry,
  onClearFilters,
  onAddClick,
  onEdit,
  onDischarge,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="skeleton-list" aria-busy="true" aria-label="Loading patients">
        <div className="skeleton-row" />
        <div className="skeleton-row" />
        <div className="skeleton-row" />
        <div className="skeleton-row" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-panel" role="alert">
        <h2 className="state-title">Could not load patient records</h2>
        <p className="state-copy">{error}</p>
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (patients.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="state-panel">
          <h2 className="state-title">No patients match these filters</h2>
          <p className="state-copy">
            Try clearing a ward, department, or doctor filter, or check the spelling in search.
          </p>
          <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
            Clear filters
          </button>
        </div>
      );
    }

    return (
      <div className="state-panel">
        <h2 className="state-title">No patients admitted yet</h2>
        <p className="state-copy">
          Add the first patient record to start tracking ward assignments and discharges.
        </p>
        <button type="button" className="btn btn-primary" onClick={onAddClick}>
          Add Patient
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="list-surface">
        <table className="patient-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Ward</th>
              <th>Department</th>
              <th>Doctor</th>
              <th>Admitted</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => {
              const isBusy = busyId === patient.id;
              const isAdmitted = patient.status === "Admitted";
              return (
                <tr key={patient.id}>
                  <td>
                    <div className="patient-primary-cell">
                      <span className="patient-name">{patient.name}</span>
                      <span className="patient-demographics">
                        {patient.age} yrs, {patient.gender}
                      </span>
                    </div>
                  </td>
                  <td>{patient.ward}</td>
                  <td>{patient.department}</td>
                  <td>{patient.doctor}</td>
                  <td>{formatDate(patient.admission_date)}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        isAdmitted ? "status-admitted" : "status-discharged"
                      }`}
                    >
                      {patient.status}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEdit(patient)}
                        disabled={isBusy}
                        aria-label={`Edit ${patient.name}`}
                      >
                        <Pencil size={15} aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      {isAdmitted && (
                        <button
                          type="button"
                          className="btn btn-accent btn-sm"
                          onClick={() => onDischarge(patient)}
                          disabled={isBusy}
                          aria-label={`Discharge ${patient.name}`}
                        >
                          <CheckCircle2 size={15} aria-hidden="true" />
                          <span>Discharge</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => onDelete(patient)}
                        disabled={isBusy}
                        aria-label={`Delete ${patient.name}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mobile-cards">
        {patients.map((patient) => {
          const isBusy = busyId === patient.id;
          const isAdmitted = patient.status === "Admitted";
          return (
            <article key={patient.id} className="patient-card">
              <div className="patient-card-top">
                <div className="patient-primary-cell">
                  <span className="patient-name">{patient.name}</span>
                  <span className="patient-demographics">
                    {patient.age} yrs, {patient.gender}
                  </span>
                </div>
                <span
                  className={`status-badge ${
                    isAdmitted ? "status-admitted" : "status-discharged"
                  }`}
                >
                  {patient.status}
                </span>
              </div>

              <div className="patient-card-details">
                <div className="detail-item">
                  <span className="detail-label">Ward</span>
                  <span>{patient.ward}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Department</span>
                  <span>{patient.department}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Doctor</span>
                  <span>{patient.doctor}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Admitted</span>
                  <span>{formatDate(patient.admission_date)}</span>
                </div>
              </div>

              <div className="patient-card-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onEdit(patient)}
                  disabled={isBusy}
                >
                  <Pencil size={15} aria-hidden="true" />
                  <span>Edit</span>
                </button>
                {isAdmitted && (
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() => onDischarge(patient)}
                    disabled={isBusy}
                  >
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Discharge</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => onDelete(patient)}
                  disabled={isBusy}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
