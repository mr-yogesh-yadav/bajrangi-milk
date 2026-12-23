import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import { today, dateInput } from "./customerApi";
import "./PaymentForm.css";
function PaymentForm({ item, busy, onClose, onSave }) {
  const [form, setForm] = useState({
    amount: item?.amount ?? "",
    date: item ? dateInput(item.date) : today(),
    note: item?.note || "",
  });

  const update = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <>
      <div className="cm-modal-header">
        <h2>{item ? "Edit Payment" : "Record Payment"}</h2>
        <button type="button" className="cm-close" onClick={onClose}
          disabled={busy} aria-label="Close">
          <FaTimes />
        </button>
      </div>

      <form className="cm-form" onSubmit={(e) => {
        e.preventDefault();
        onSave({ ...form, amount: Number(form.amount) });
      }}>
        <label>
          Payment Amount (₹)
          <input required type="number" name="amount" min="0.01" step="0.01"
            value={form.amount} placeholder="Enter amount" onChange={update} />
        </label>

        <label>
          Payment Date
          <input required type="date" name="date" value={form.date}
            onChange={update} />
        </label>

        <label>
          Note
          <textarea name="note" value={form.note}
            placeholder="Cash, UPI or other note" onChange={update} />
        </label>

        <button type="submit" className="cm-primary" disabled={busy}>
          {busy ? "Saving..." : "Save Payment"}
        </button>
      </form>
    </>
  );
}

export default PaymentForm;