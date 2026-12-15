const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    const err = new Error(data?.message || "Something went wrong. Please try again.");
    err.status = response.status;
    err.errors = data?.errors || {};
    throw err;
  }

  return data;
}

export function fetchOptions() {
  return request("/api/options");
}

export function fetchPatients({ ward = "", department = "", doctor = "", search = "" } = {}) {
  const params = new URLSearchParams();
  if (ward) params.set("ward", ward);
  if (department) params.set("department", department);
  if (doctor) params.set("doctor", doctor);
  if (search.trim()) params.set("search", search.trim());

  const query = params.toString();
  return request(query ? `/api/patients?${query}` : "/api/patients");
}

export function createPatient(payload) {
  return request("/api/patients", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updatePatient(id, payload) {
  return request(`/api/patients/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function dischargePatient(id) {
  return request(`/api/patients/${id}/discharge`, {
    method: "PATCH",
  });
}

export function deletePatient(id) {
  return request(`/api/patients/${id}`, {
    method: "DELETE",
  });
}
