import { Plus } from "lucide-react";

export default function Header({ onAddClick }) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="brand-group">
          <span className="brand-eyebrow">Ward Desk</span>
          <h1 className="brand-title">Patient Admissions</h1>
        </div>
        <button type="button" className="btn btn-primary" onClick={onAddClick}>
          <Plus size={18} aria-hidden="true" />
          <span>Add Patient</span>
        </button>
      </div>
    </header>
  );
}
