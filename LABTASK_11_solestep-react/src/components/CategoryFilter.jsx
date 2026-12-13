import { CATEGORIES } from "../utils/format.js";

export default function CategoryFilter({ value, onChange }) {
  return (
    <div className="row justify-content-center mb-4">
      <div className="col-md-4 col-lg-3">
        <label htmlFor="category-filter" className="form-label">Filter by category</label>
        <select id="category-filter" className="form-select" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
    </div>
  );
}
