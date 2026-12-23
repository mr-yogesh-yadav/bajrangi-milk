import {
  FaPhone,
  FaMapMarkerAlt,
  FaArrowLeft,
  FaTint,
  FaRupeeSign,
  FaHistory,
  FaEdit,
  FaTrash,
} from "react-icons/fa";
import "./CustomerDetails.css";
import { money, formatDate } from "./customerApi";

function CustomerDetails({
  customer,
  busy,
  onBack,
  onEdit,
  onDelete,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onAddPayment,
  onEditPayment,
  onDeletePayment,
}) {
  const stats = [
    { label: "Total Litres", value: `${customer.totalLitres} L`, icon: <FaTint /> },
    { label: "Total Bill", value: money(customer.totalBill), icon: <FaRupeeSign /> },
    { label: "Total Paid", value: money(customer.paid), icon: <FaRupeeSign /> },
    { label: "Due Amount", value: money(customer.due), icon: <FaRupeeSign />, due: true },
    { label: "Advance", value: money(customer.advance), icon: <FaRupeeSign /> },
  ];

  return (
    <>
      <button className="cm-back" disabled={busy} onClick={onBack}>
        <FaArrowLeft /> Back to Customers
      </button>

      <div className="cm-header">
        <div>
          <span className="cm-eyebrow">CUSTOMER PROFILE</span>
          <h2>{customer.name}</h2>
          <p><FaPhone /> {customer.phone}</p>
          <p><FaMapMarkerAlt /> {customer.address || "—"}</p>
          <p>Cow Rate: {customer.cowPrice == null
            ? "Default" : money(customer.cowPrice)} / L</p>
          <p>Buffalo Rate: {customer.buffaloPrice == null
            ? "Default" : money(customer.buffaloPrice)} / L</p>
        </div>

        <div className="cm-actions">
          <button className="cm-primary" disabled={busy} onClick={onAddEntry}>
            <FaTint /> Add Milk Entry
          </button>
          <button className="cm-secondary" disabled={busy} onClick={onAddPayment}>
            <FaRupeeSign /> Add Payment
          </button>
          <button className="cm-secondary" disabled={busy} onClick={onEdit}>
            <FaEdit /> Edit Customer
          </button>
          <button className="cm-delete" disabled={busy} onClick={onDelete}>
            <FaTrash /> Delete Customer
          </button>
        </div>
      </div>

      <div className="cm-stats">
        {stats.map((stat) => (
          <div className={`cm-stat${stat.due ? " cm-due" : ""}`} key={stat.label}>
            {stat.icon}
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </div>
        ))}
      </div>

      <div className="cm-panel">
        <div className="cm-list-heading">
          <h3><FaTint /> Milk Entry History</h3>
        </div>

        {customer.entries.length === 0 ? (
          <p className="cm-empty">No milk entries yet.</p>
        ) : (
          <div className="cm-table-wrap">
            <table className="cm-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Milk Type</th>
                  <th>Quantity</th>
                  <th>Rate / L</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customer.entries.map((entry) => (
                  <tr key={entry._id}>
                    <td>{formatDate(entry.date)}</td>
                    <td>{entry.milkType}</td>
                    <td>{entry.quantity} L</td>
                    <td>{money(entry.pricePerLitre)}</td>
                    <td>{money(entry.totalAmount)}</td>
                    <td>
                      <div className="cm-actions">
                        <button className="cm-secondary" disabled={busy}
                          onClick={() => onEditEntry(entry)}>
                          <FaEdit /> Edit
                        </button>
                        <button className="cm-delete" disabled={busy}
                          onClick={() => onDeleteEntry(entry)}>
                          <FaTrash /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="cm-panel">
        <div className="cm-list-heading">
          <h3><FaHistory /> Payment History</h3>
        </div>

        {customer.payments.length === 0 ? (
          <p className="cm-empty">No payments recorded yet.</p>
        ) : (
          <div className="cm-table-wrap">
            <table className="cm-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Note</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customer.payments.map((payment) => (
                  <tr key={payment._id}>
                    <td>{formatDate(payment.date)}</td>
                    <td>{money(payment.amount)}</td>
                    <td>{payment.note || "—"}</td>
                    <td>
                      <div className="cm-actions">
                        <button className="cm-secondary" disabled={busy}
                          onClick={() => onEditPayment(payment)}>
                          <FaEdit /> Edit
                        </button>
                        <button className="cm-delete" disabled={busy}
                          onClick={() => onDeletePayment(payment)}>
                          <FaTrash /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default CustomerDetails;