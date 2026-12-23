import {
  FaUsers,
  FaUserPlus,
  FaPhone,
  FaMapMarkerAlt,
  FaSearch,
  FaHistory,
  FaEdit,
  FaTrash,
} from "react-icons/fa";
import "./CustomerList.css";
import { money } from "./customerApi";

function CustomerList({
  customers,
  search,
  setSearch,
  loading,
  busy,
  onAdd,
  onOpen,
  onEdit,
  onDelete,
}) {
  const query = search.trim().toLowerCase();

  const filtered = customers.filter((customer) =>
    [customer.name, customer.phone, customer.address].some((value) =>
      String(value || "").toLowerCase().includes(query)
    )
  );

  return (
    <>
      <div className="cm-header">
        <div>
          <span className="cm-eyebrow">CUSTOMER MANAGEMENT</span>
          <h2>Customers</h2>
          <p>Manage customers, milk rates and payments.</p>
        </div>

        <button className="cm-primary" disabled={busy} onClick={onAdd}>
          <FaUserPlus /> Add Customer
        </button>
      </div>

      <div className="cm-panel">
        <div className="cm-list-heading">
          <h3><FaUsers /> Customer List</h3>

          <div className="cm-search">
            <FaSearch />
            <input
              type="search"
              placeholder="Search name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="cm-empty">Loading customers...</p>
        ) : filtered.length === 0 ? (
          <p className="cm-empty">No customers found.</p>
        ) : (
          <div className="cm-customer-list">
            {filtered.map((customer) => (
              <article className="cm-customer-card" key={customer._id}>
                <div className="cm-avatar">
                  {customer.name?.charAt(0).toUpperCase()}
                </div>

                <div className="cm-customer-info">
                  <h3>{customer.name}</h3>
                  <p><FaPhone /> {customer.phone}</p>
                  <p><FaMapMarkerAlt /> {customer.address || "—"}</p>
                  <p>
                    Cow: {customer.cowPrice == null
                      ? "Default" : money(customer.cowPrice)} / L
                  </p>
                  <p>
                    Buffalo: {customer.buffaloPrice == null
                      ? "Default" : money(customer.buffaloPrice)} / L
                  </p>
                </div>

                <div className="cm-actions">
                  <button
                    className="cm-secondary"
                    disabled={busy}
                    onClick={() => onOpen(customer._id)}
                  >
                    <FaHistory /> Details
                  </button>
                  <button
                    className="cm-secondary"
                    disabled={busy}
                    onClick={() => onEdit(customer)}
                  >
                    <FaEdit /> Edit
                  </button>
                  <button
                    className="cm-delete"
                    disabled={busy}
                    onClick={() => onDelete(customer)}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default CustomerList;