const NAME_PATTERN = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
const INT_PATTERN = /^-?\d+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isValidCalendarDate(dateStr) {
  if (!DATE_PATTERN.test(dateStr)) return false;
  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

export function validateField(field, value, options, isEdit = false) {
  if (field === "name") {
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (!trimmed) return "Name is required";
    if (trimmed.length > 100) return "Name must be 100 characters or fewer";
    if (!NAME_PATTERN.test(trimmed)) return "Name can only contain letters and spaces";
    return "";
  }

  if (field === "age") {
    const raw = String(value ?? "").trim();
    if (!raw) return "Age is required";
    if (!INT_PATTERN.test(raw)) return "Age must be a whole number";
    const parsed = Number(raw);
    if (parsed < 0 || parsed > 120) return "Age must be between 0 and 120";
    return "";
  }

  if (field === "gender") {
    if (!value) return "Gender is required";
    if (options.genders.length && !options.genders.includes(value)) {
      return "Select a valid gender";
    }
    return "";
  }

  if (field === "ward") {
    if (!value) return "Ward is required";
    if (options.wards.length && !options.wards.includes(value)) {
      return "Select a valid ward";
    }
    return "";
  }

  if (field === "department") {
    if (!value) return "Department is required";
    if (options.departments.length && !options.departments.includes(value)) {
      return "Select a valid department";
    }
    return "";
  }

  if (field === "doctor") {
    if (!value) return "Doctor is required";
    if (options.doctors.length && !options.doctors.includes(value)) {
      return "Select a valid doctor";
    }
    return "";
  }

  if (field === "admission_date") {
    const raw = String(value ?? "").trim();
    if (!raw) return "Admission date is required";
    if (!isValidCalendarDate(raw)) return "Enter a valid date in YYYY-MM-DD format";
    if (raw > getTodayIST()) return "Admission date cannot be in the future";
    return "";
  }

  if (field === "status" && isEdit) {
    if (!options.statuses.includes(value)) {
      return "Status must be Admitted or Discharged";
    }
    return "";
  }

  return "";
}

export function validateForm(values, options, isEdit = false) {
  const fields = ["name", "age", "gender", "ward", "department", "doctor", "admission_date"];
  if (isEdit) {
    fields.push("status");
  }

  const errors = {};
  for (const field of fields) {
    const message = validateField(field, values[field], options, isEdit);
    if (message) {
      errors[field] = message;
    }
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
