import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import { today, dateInput, money } from "./customerApi";
import "./MilkEntryForm.css";
function MilkEntryForm({ item, busy, getRate, onClose, onSave }) {
  const [form, setForm] = useState({
    date: item ? dateInput(item.date) : today(),
    milkType: item?.milkType || "Cow",
    quantity: item?.quantity ?? "",
    pricePerLitre: item?.pricePerLitre ?? String(getRate("Cow")),
  });

  const update = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "milkType" ? { pricePerLitre: String(getRate(value)) } : {}),
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      quantity: Number(form.quantity),
      pricePerLitre: Number(form.pricePerLitre),
    });
  };

  return (
    <>
      <div className="cm-modal-header">
        <h2>{item ? "Edit Milk Entry" : "Add Milk Entry"}</h2>
        <button type="button" className="cm-close" onClick={onClose}
          disabled={busy} aria-label="Close">
          <FaTimes />
        </button>
      </div>

      <form className="cm-form" onSubmit={submit}>
        <label>
          Entry Date
          <input required type="date" name="date" value={form.date}
            onChange={update} />
        </label>

        <label>
          Milk Type
          <select name="milkType" value={form.milkType} onChange={update}>
            <option value="Cow">Cow Milk</option>
            <option value="Buffalo">Buffalo Milk</option>
          </select>
        </label>

        <label>
          Quantity (Litres)
          <input required type="number" name="quantity" min="0.01" step="0.01"
            value={form.quantity} placeholder="Example: 2" onChange={update} />
        </label>

        <label>
          Price Per Litre (₹)
          <input required type="number" name="pricePerLitre" min="0.01" step="0.01"
            value={form.pricePerLitre} placeholder="Enter rate" onChange={update} />
        </label>

        <div className="cm-bill-preview">
          <span>Entry Total</span>
          <strong>{money(Number(form.quantity || 0) * Number(form.pricePerLitre || 0))}</strong>
        </div>

        <button type="submit" className="cm-primary" disabled={busy}>
          {busy ? "Saving..." : "Save Milk Entry"}
        </button>
      </form>
    </>
  );
}

export default MilkEntryForm;