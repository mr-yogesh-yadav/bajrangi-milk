import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import "./CustomerForm.css";
function CustomerForm({ item, busy, onClose, onSave }) {
  const [form, setForm] = useState({
    name: item?.name || "",
    phone: item?.phone || "",
    address: item?.address || "",
    cowPrice: item?.cowPrice ?? "",
    buffaloPrice: item?.buffaloPrice ?? "",
  });

  const update = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <>
      <div className="cm-modal-header">
        <h2>{item ? "Edit Customer" : "Add Customer"}</h2>
        <button type="button" className="cm-close" onClick={onClose}
          disabled={busy} aria-label="Close">
          <FaTimes />
        </button>
      </div>

      <form className="cm-form" onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}>
        <label>
          Customer Name
          <input required name="name" value={form.name}
            placeholder="Enter customer name" onChange={update} />
        </label>

        <label>
          Phone Number
          <input required type="tel" name="phone" pattern="[0-9]{10}"
            maxLength={10} value={form.phone}
            placeholder="Enter 10-digit phone" onChange={update} />
        </label>

        <label>
          Address
          <textarea name="address" value={form.address}
            placeholder="Delivery address" onChange={update} />
        </label>

        <label>
          Cow Milk Rate / L (₹)
          <input type="number" name="cowPrice" min="0.01" step="0.01"
            value={form.cowPrice} placeholder="Example: 55" onChange={update} />
        </label>

        <label>
          Buffalo Milk Rate / L (₹)
          <input type="number" name="buffaloPrice" min="0.01" step="0.01"
            value={form.buffaloPrice} placeholder="Example: 80" onChange={update} />
        </label>

        <p>Rate blank chhodne par default settings ka rate use hoga.</p>

        <button type="submit" className="cm-primary" disabled={busy}>
          {busy ? "Saving..." : "Save Customer"}
        </button>
      </form>
    </>
  );
}

export default CustomerForm;