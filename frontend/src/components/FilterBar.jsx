import { Search, X } from "lucide-react";

export default function FilterBar({
  options,
  filters,
  searchInput,
  onFilterChange,
  onSearchChange,
  onClear,
  hasActiveFilters,
  resultCount,
  loading,
}) {
  return (
    <section className="filter-panel" aria-label="Filter and search patients">
      <div className="filter-grid">
        <div className="field-group">
          <label className="field-label" htmlFor="filter-search">
            Search by name
          </label>
          <div className="search-input-wrap">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              id="filter-search"
              type="search"
              className="input-control search-input"
              placeholder="Search patient name..."
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="filter-ward">
            Ward
          </label>
          <select
            id="filter-ward"
            className="select-control"
            value={filters.ward}
            onChange={(e) => onFilterChange("ward", e.target.value)}
          >
            <option value="">All wards</option>
            {options.wards.map((ward) => (
              <option key={ward} value={ward}>
                {ward}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="filter-department">
            Department
          </label>
          <select
            id="filter-department"
            className="select-control"
            value={filters.department}
            onChange={(e) => onFilterChange("department", e.target.value)}
          >
            <option value="">All departments</option>
            {options.departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="filter-doctor">
            Doctor
          </label>
          <select
            id="filter-doctor"
            className="select-control"
            value={filters.doctor}
            onChange={(e) => onFilterChange("doctor", e.target.value)}
          >
            <option value="">All doctors</option>
            {options.doctors.map((doctor) => (
              <option key={doctor} value={doctor}>
                {doctor}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-footer">
        <span className="result-count" aria-live="polite">
          {loading
            ? "Loading patients..."
            : `${resultCount} ${resultCount === 1 ? "patient" : "patients"} shown`}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onClear}
          disabled={!hasActiveFilters}
        >
          <X size={16} aria-hidden="true" />
          <span>Clear filters</span>
        </button>
      </div>
    </section>
  );
}
