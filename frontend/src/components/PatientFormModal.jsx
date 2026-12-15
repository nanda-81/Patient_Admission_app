import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { getTodayIST, validateField, validateForm } from "../validation";

function createInitialValues(patient) {
  if (patient) {
    return {
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      ward: patient.ward,
      department: patient.department,
      doctor: patient.doctor,
      admission_date: patient.admission_date,
      status: patient.status,
    };
  }
  return {
    name: "",
    age: "",
    gender: "",
    ward: "",
    department: "",
    doctor: "",
    admission_date: getTodayIST(),
    status: "Admitted",
  };
}

export default function PatientFormModal({
  isOpen,
  patient,
  options,
  saving,
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(patient);
  const [values, setValues] = useState(() => createInitialValues(patient));
  const [errors, setErrors] = useState({});
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setValues(createInitialValues(patient));
    setErrors({});
  }, [isOpen, patient]);

  useEffect(() => {
    if (!isOpen) return;
    nameInputRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const todayIST = getTodayIST();

  function handleChange(field, nextValue) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      const nextMessage = validateField(field, nextValue, options, isEdit);
      setErrors((prev) => ({ ...prev, [field]: nextMessage }));
    }
  }

  function handleBlur(field) {
    const message = validateField(field, values[field], options, isEdit);
    setErrors((prev) => ({ ...prev, [field]: message }));
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    const result = validateForm(values, options, isEdit);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    const payload = {
      name: values.name.trim(),
      age: Number(values.age.trim()),
      gender: values.gender,
      ward: values.ward,
      department: values.department,
      doctor: values.doctor,
      admission_date: values.admission_date,
      status: isEdit ? values.status : "Admitted",
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      if (err.status === 422 && err.errors) {
        setErrors(err.errors);
      }
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="patient-modal-title"
      >
        <div className="modal-header">
          <h2 id="patient-modal-title" className="modal-title">
            {isEdit ? "Edit Patient" : "Add Patient"}
          </h2>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate>
          <div className="modal-body">
            <div className="form-grid">
              <div className="field-group form-span-full">
                <label className="field-label" htmlFor="patient-name">
                  Patient Name
                </label>
                <input
                  ref={nameInputRef}
                  id="patient-name"
                  name="name"
                  type="text"
                  maxLength={100}
                  className={`input-control ${errors.name ? "has-error" : ""}`}
                  placeholder="Full name (letters only)"
                  value={values.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  onBlur={() => handleBlur("name")}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="patient-age">
                  Age
                </label>
                <input
                  id="patient-age"
                  name="age"
                  type="text"
                  inputMode="numeric"
                  className={`input-control ${errors.age ? "has-error" : ""}`}
                  placeholder="0 to 120"
                  value={values.age}
                  onChange={(e) => handleChange("age", e.target.value)}
                  onBlur={() => handleBlur("age")}
                  aria-invalid={Boolean(errors.age)}
                />
                {errors.age && <span className="field-error">{errors.age}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="patient-gender">
                  Gender
                </label>
                <select
                  id="patient-gender"
                  name="gender"
                  className={`select-control ${errors.gender ? "has-error" : ""}`}
                  value={values.gender}
                  onChange={(e) => handleChange("gender", e.target.value)}
                  onBlur={() => handleBlur("gender")}
                  aria-invalid={Boolean(errors.gender)}
                >
                  <option value="">Select gender</option>
                  {options.genders.map((gender) => (
                    <option key={gender} value={gender}>
                      {gender}
                    </option>
                  ))}
                </select>
                {errors.gender && <span className="field-error">{errors.gender}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="patient-ward">
                  Ward
                </label>
                <select
                  id="patient-ward"
                  name="ward"
                  className={`select-control ${errors.ward ? "has-error" : ""}`}
                  value={values.ward}
                  onChange={(e) => handleChange("ward", e.target.value)}
                  onBlur={() => handleBlur("ward")}
                  aria-invalid={Boolean(errors.ward)}
                >
                  <option value="">Select ward</option>
                  {options.wards.map((ward) => (
                    <option key={ward} value={ward}>
                      {ward}
                    </option>
                  ))}
                </select>
                {errors.ward && <span className="field-error">{errors.ward}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="patient-department">
                  Department
                </label>
                <select
                  id="patient-department"
                  name="department"
                  className={`select-control ${errors.department ? "has-error" : ""}`}
                  value={values.department}
                  onChange={(e) => handleChange("department", e.target.value)}
                  onBlur={() => handleBlur("department")}
                  aria-invalid={Boolean(errors.department)}
                >
                  <option value="">Select department</option>
                  {options.departments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <span className="field-error">{errors.department}</span>
                )}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="patient-doctor">
                  Doctor
                </label>
                <select
                  id="patient-doctor"
                  name="doctor"
                  className={`select-control ${errors.doctor ? "has-error" : ""}`}
                  value={values.doctor}
                  onChange={(e) => handleChange("doctor", e.target.value)}
                  onBlur={() => handleBlur("doctor")}
                  aria-invalid={Boolean(errors.doctor)}
                >
                  <option value="">Select doctor</option>
                  {options.doctors.map((doctor) => (
                    <option key={doctor} value={doctor}>
                      {doctor}
                    </option>
                  ))}
                </select>
                {errors.doctor && <span className="field-error">{errors.doctor}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="patient-admission-date">
                  Admission Date
                </label>
                <input
                  id="patient-admission-date"
                  name="admission_date"
                  type="date"
                  max={todayIST}
                  className={`input-control ${errors.admission_date ? "has-error" : ""}`}
                  value={values.admission_date}
                  onChange={(e) => handleChange("admission_date", e.target.value)}
                  onBlur={() => handleBlur("admission_date")}
                  aria-invalid={Boolean(errors.admission_date)}
                />
                {errors.admission_date && (
                  <span className="field-error">{errors.admission_date}</span>
                )}
              </div>

              {isEdit && (
                <div className="field-group form-span-full">
                  <label className="field-label" htmlFor="patient-status">
                    Status
                  </label>
                  <select
                    id="patient-status"
                    name="status"
                    className={`select-control ${errors.status ? "has-error" : ""}`}
                    value={values.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    onBlur={() => handleBlur("status")}
                    aria-invalid={Boolean(errors.status)}
                  >
                    {options.statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  {errors.status && <span className="field-error">{errors.status}</span>}
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Admit Patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
