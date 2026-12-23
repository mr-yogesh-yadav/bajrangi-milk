import { useEffect, useState } from "react";

import {
  FaUsers,
  FaUserPlus,
  FaPhone,
  FaMapMarkerAlt,
  FaSearch,
  FaTint,
  FaRupeeSign,
  FaHistory,
  FaTimes,
  FaArrowLeft,
  FaEdit,
  FaTrash,
} from "react-icons/fa";

import "./CustomerManagement.css";

const API_URL =
  "https://bajrangi-milk-backend.onrender.com/api/admin/customers";

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—";

const initialCustomer = {
  name: "",
  phone: "",
  address: "",
  cowPrice: "",
  buffaloPrice: "",
};

const initialEntry = {
  date: "",
  milkType: "Cow",
  quantity: "",
  pricePerLitre: "",
};

const initialPayment = {
  amount: "",
  date: "",
  note: "",
};

function CustomerManagement({ token, onAuthError }) {
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [modal, setModal] = useState("");

  const [customerForm, setCustomerForm] =
    useState(initialCustomer);

  const [entryForm, setEntryForm] =
    useState(initialEntry);

  const [paymentForm, setPaymentForm] =
    useState(initialPayment);

  const [editingId, setEditingId] = useState(null);
  const [prices, setPrices] = useState({});

  const request = async (path = "", options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (response.status === 401 || response.status === 403) {
      onAuthError?.();
      throw new Error("Please login again.");
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  };

  const loadCustomers = async () => {
    try {
      setLoading(true);

      const data = await request();

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadCustomers();
  }, [token]);

  useEffect(() => {
    const loadPrices = async () => {
      try {
        const response = await fetch(
          "https://bajrangi-milk-backend.onrender.com/api/admin/settings",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) return;

        const data = await response.json();

        setPrices(data.settings || {});
      } catch {
        // Manual rates can still be entered.
      }
    };

    if (token) loadPrices();
  }, [token]);

  const openCustomer = async (id) => {
    try {
      setBusy(true);
      setError("");
      setMessage("");

      const data = await request(`/${id}`);

      setSelected({
        ...data.customer,
        entries: data.entries || [],
        payments: data.payments || [],
        totalLitres: data.totalLitres || 0,
        totalBill: data.totalBill || 0,
        paid: data.paid || 0,
        due: data.due || 0,
        advance: data.advance || 0,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const getRate = (type) => {
    if (type === "Cow") {
      return selected?.cowPrice ?? prices.cowPrice ?? "";
    }

    return selected?.buffaloPrice ?? prices.buffaloPrice ?? "";
  };

  // Add or edit customer
  const openCustomerForm = (customer = null) => {
    setError("");
    setMessage("");
    setEditingId(customer?._id || null);

    setCustomerForm(
      customer
        ? {
            name: customer.name || "",
            phone: customer.phone || "",
            address: customer.address || "",
            cowPrice: customer.cowPrice ?? "",
            buffaloPrice: customer.buffaloPrice ?? "",
          }
        : { ...initialCustomer }
    );

    setModal("customer");
  };

  const saveCustomer = async (e) => {
    e.preventDefault();

    try {
      setBusy(true);
      setError("");

      await request(editingId ? `/${editingId}` : "", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(customerForm),
      });

      setModal("");

      if (selected) {
        await openCustomer(selected._id);
      }

      await loadCustomers();

      setMessage(
        editingId
          ? "Customer updated successfully!"
          : "Customer added successfully!"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Delete customer and all history
  const deleteCustomer = async (customer) => {
    const confirmed = window.confirm(
      `Delete ${customer.name}?\n\n` +
      "All milk entries and payment history will also be permanently deleted."
    );

    if (!confirmed) return;

    try {
      setBusy(true);
      setError("");
      setMessage("");

      await request(`/${customer._id}`, {
        method: "DELETE",
      });

      setSelected(null);

      await loadCustomers();

      setMessage("Customer and complete history deleted!");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Add or edit milk entry
  const openEntry = (entry = null) => {
    setError("");
    setMessage("");
    setEditingId(entry?._id || null);

    setEntryForm(
      entry
        ? {
            date: entry.date,
            milkType: entry.milkType,
            quantity: entry.quantity,
            pricePerLitre: entry.pricePerLitre,
          }
        : {
            date: today(),
            milkType: "Cow",
            quantity: "",
            pricePerLitre: String(getRate("Cow")),
          }
    );

    setModal("entry");
  };

  const changeMilkType = (type) => {
    setEntryForm((previous) => ({
      ...previous,
      milkType: type,
      pricePerLitre: String(getRate(type)),
    }));
  };

  const saveEntry = async (e) => {
    e.preventDefault();

    try {
      setBusy(true);
      setError("");

      await request(
        `/${selected._id}/entries` +
          (editingId ? `/${editingId}` : ""),
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify({
            ...entryForm,
            quantity: Number(entryForm.quantity),
            pricePerLitre: Number(entryForm.pricePerLitre),
          }),
        }
      );

      setModal("");

      await openCustomer(selected._id);

      setMessage(
        editingId
          ? "Milk entry updated successfully!"
          : "Milk entry saved successfully!"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteEntry = async (entry) => {
    if (!window.confirm("Delete this milk entry?")) return;

    try {
      setBusy(true);
      setError("");

      await request(`/${selected._id}/entries/${entry._id}`, {
        method: "DELETE",
      });

      await openCustomer(selected._id);

      setMessage("Milk entry deleted successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Add or edit payment
  const openPayment = (payment = null) => {
    setError("");
    setMessage("");
    setEditingId(payment?._id || null);

    setPaymentForm(
      payment
        ? {
            amount: payment.amount,
            date: payment.date,
            note: payment.note || "",
          }
        : {
            ...initialPayment,
            date: today(),
          }
    );

    setModal("payment");
  };

  const savePayment = async (e) => {
    e.preventDefault();

    try {
      setBusy(true);
      setError("");

      await request(
        `/${selected._id}/payments` +
          (editingId ? `/${editingId}` : ""),
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify({
            ...paymentForm,
            amount: Number(paymentForm.amount),
          }),
        }
      );

      setModal("");

      await openCustomer(selected._id);

      setMessage(
        editingId
          ? "Payment updated successfully!"
          : "Payment saved successfully!"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deletePayment = async (payment) => {
    if (!window.confirm("Delete this payment?")) return;

    try {
      setBusy(true);
      setError("");

      await request(
        `/${selected._id}/payments/${payment._id}`,
        { method: "DELETE" }
      );

      await openCustomer(selected._id);

      setMessage("Payment deleted successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const query = search.trim().toLowerCase();

    return [customer.name, customer.phone, customer.address]
      .some((value) =>
        String(value || "").toLowerCase().includes(query)
      );
  });

  const closeModal = () => {
    if (busy) return;

    setModal("");
    setError("");
  };

  return (
    <section className="cm-section">

      {error && <div className="cm-error">{error}</div>}
      {message && <div className="cm-success">{message}</div>}

      {!selected ? (
        <>
          <div className="cm-header">
            <div>
              <span className="cm-eyebrow">
                CUSTOMER MANAGEMENT
              </span>

              <h2>Customers</h2>

              <p>
                Manage customers, milk rates and payments.
              </p>
            </div>

            <button
              className="cm-primary"
              onClick={() => openCustomerForm()}
            >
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
            ) : filteredCustomers.length === 0 ? (
              <p className="cm-empty">No customers found.</p>
            ) : (
              <div className="cm-customer-list">
                {filteredCustomers.map((customer) => (
                  <article
                    className="cm-customer-card"
                    key={customer._id}
                  >
                    <div className="cm-avatar">
                      {customer.name?.charAt(0).toUpperCase()}
                    </div>

                    <div className="cm-customer-info">
                      <h3>{customer.name}</h3>

                      <p>
                        <FaPhone /> {customer.phone}
                      </p>

                      <p>
                        <FaMapMarkerAlt />{" "}
                        {customer.address || "—"}
                      </p>

                      <p>
                        Cow:{" "}
                        {customer.cowPrice == null
                          ? "Default"
                          : money(customer.cowPrice)}
                        {" / L"}
                      </p>

                      <p>
                        Buffalo:{" "}
                        {customer.buffaloPrice == null
                          ? "Default"
                          : money(customer.buffaloPrice)}
                        {" / L"}
                      </p>
                    </div>

                    <div className="cm-actions">
                      <button
                        className="cm-secondary"
                        disabled={busy}
                        onClick={() =>
                          openCustomer(customer._id)
                        }
                      >
                        <FaHistory /> Details
                      </button>

                      <button
                        className="cm-secondary"
                        disabled={busy}
                        onClick={() =>
                          openCustomerForm(customer)
                        }
                      >
                        <FaEdit /> Edit
                      </button>

                      <button
                        className="cm-delete"
                        disabled={busy}
                        onClick={() => deleteCustomer(customer)}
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
      ) : (
        <>
          <button
            className="cm-back"
            disabled={busy}
            onClick={() => {
              setSelected(null);
              setMessage("");
              setError("");
              loadCustomers();
            }}
          >
            <FaArrowLeft /> Back to Customers
          </button>

          <div className="cm-header">
            <div>
              <span className="cm-eyebrow">
                CUSTOMER PROFILE
              </span>

              <h2>{selected.name}</h2>

              <p><FaPhone /> {selected.phone}</p>

              <p>
                <FaMapMarkerAlt /> {selected.address || "—"}
              </p>

              <p>
                Cow Rate: {selected.cowPrice == null
                  ? "Default"
                  : money(selected.cowPrice)}
                {" / L"}
              </p>

              <p>
                Buffalo Rate: {selected.buffaloPrice == null
                  ? "Default"
                  : money(selected.buffaloPrice)}
                {" / L"}
              </p>
            </div>

            <div className="cm-actions">
              <button
                className="cm-primary"
                disabled={busy}
                onClick={() => openEntry()}
              >
                <FaTint /> Add Milk Entry
              </button>

              <button
                className="cm-secondary"
                disabled={busy}
                onClick={() => openPayment()}
              >
                <FaRupeeSign /> Add Payment
              </button>

              <button
                className="cm-secondary"
                disabled={busy}
                onClick={() => openCustomerForm(selected)}
              >
                <FaEdit /> Edit Customer
              </button>

              <button
                className="cm-delete"
                disabled={busy}
                onClick={() => deleteCustomer(selected)}
              >
                <FaTrash /> Delete Customer
              </button>
            </div>
          </div>

          <div className="cm-stats">
            <div className="cm-stat">
              <FaTint />
              <span>Total Litres</span>
              <strong>{selected.totalLitres} L</strong>
            </div>

            <div className="cm-stat">
              <FaRupeeSign />
              <span>Total Bill</span>
              <strong>{money(selected.totalBill)}</strong>
            </div>

            <div className="cm-stat">
              <FaRupeeSign />
              <span>Total Paid</span>
              <strong>{money(selected.paid)}</strong>
            </div>

            <div className="cm-stat cm-due">
              <FaRupeeSign />
              <span>Due Amount</span>
              <strong>{money(selected.due)}</strong>
            </div>

            <div className="cm-stat">
              <FaRupeeSign />
              <span>Advance</span>
              <strong>{money(selected.advance)}</strong>
            </div>
          </div>

          <div className="cm-panel">
            <div className="cm-list-heading">
              <h3><FaTint /> Milk Entry History</h3>
            </div>

            {selected.entries.length === 0 ? (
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
                    {selected.entries.map((entry) => (
                      <tr key={entry._id}>
                        <td>{formatDate(entry.date)}</td>
                        <td>{entry.milkType}</td>
                        <td>{entry.quantity} L</td>
                        <td>{money(entry.pricePerLitre)}</td>

                        <td>
                          {money(entry.totalAmount)}
                        </td>

                        <td>
                          <div className="cm-actions">
                            <button
                              className="cm-secondary"
                              disabled={busy}
                              onClick={() => openEntry(entry)}
                            >
                              <FaEdit /> Edit
                            </button>

                            <button
                              className="cm-delete"
                              disabled={busy}
                              onClick={() => deleteEntry(entry)}
                            >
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

            {selected.payments.length === 0 ? (
              <p className="cm-empty">
                No payments recorded yet.
              </p>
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
                    {selected.payments.map((payment) => (
                      <tr key={payment._id}>
                        <td>{formatDate(payment.date)}</td>
                        <td>{money(payment.amount)}</td>
                        <td>{payment.note || "—"}</td>

                        <td>
                          <div className="cm-actions">
                            <button
                              className="cm-secondary"
                              disabled={busy}
                              onClick={() =>
                                openPayment(payment)
                              }
                            >
                              <FaEdit /> Edit
                            </button>

                            <button
                              className="cm-delete"
                              disabled={busy}
                              onClick={() =>
                                deletePayment(payment)
                              }
                            >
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
      )}

      {modal && (
        <div
          className="cm-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="cm-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cm-modal-header">
              <h2>
                {modal === "customer" &&
                  (editingId ? "Edit Customer" : "Add Customer")}

                {modal === "entry" &&
                  (editingId ? "Edit Milk Entry" : "Add Milk Entry")}

                {modal === "payment" &&
                  (editingId ? "Edit Payment" : "Record Payment")}
              </h2>

              <button
                type="button"
                className="cm-close"
                onClick={closeModal}
                disabled={busy}
                aria-label="Close"
              >
                <FaTimes />
              </button>
            </div>

            {modal === "customer" && (
              <form className="cm-form" onSubmit={saveCustomer}>
                <label>
                  Customer Name
                  <input
                    required
                    value={customerForm.name}
                    placeholder="Enter customer name"
                    onChange={(e) => setCustomerForm({
                      ...customerForm,
                      name: e.target.value,
                    })}
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={customerForm.phone}
                    placeholder="Enter 10-digit phone"
                    onChange={(e) => setCustomerForm({
                      ...customerForm,
                      phone: e.target.value,
                    })}
                  />
                </label>

                <label>
                  Address
                  <textarea
                    value={customerForm.address}
                    placeholder="Delivery address"
                    onChange={(e) => setCustomerForm({
                      ...customerForm,
                      address: e.target.value,
                    })}
                  />
                </label>

                <label>
                  Cow Milk Rate / L (₹)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={customerForm.cowPrice}
                    placeholder="Example: 55"
                    onChange={(e) => setCustomerForm({
                      ...customerForm,
                      cowPrice: e.target.value,
                    })}
                  />
                </label>

                <label>
                  Buffalo Milk Rate / L (₹)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={customerForm.buffaloPrice}
                    placeholder="Example: 80"
                    onChange={(e) => setCustomerForm({
                      ...customerForm,
                      buffaloPrice: e.target.value,
                    })}
                  />
                </label>

                <p>
                  Rate blank chhodne par default settings
                  ka rate use hoga.
                </p>

                <button className="cm-primary" disabled={busy}>
                  {busy ? "Saving..." : "Save Customer"}
                </button>
              </form>
            )}

            {modal === "entry" && (
              <form className="cm-form" onSubmit={saveEntry}>
                <label>
                  Entry Date
                  <input
                    required
                    type="date"
                    value={entryForm.date}
                    onChange={(e) => setEntryForm({
                      ...entryForm,
                      date: e.target.value,
                    })}
                  />
                </label>

                <label>
                  Milk Type
                  <select
                    value={entryForm.milkType}
                    onChange={(e) =>
                      changeMilkType(e.target.value)
                    }
                  >
                    <option value="Cow">Cow Milk</option>
                    <option value="Buffalo">Buffalo Milk</option>
                  </select>
                </label>

                <label>
                  Quantity (Litres)
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={entryForm.quantity}
                    placeholder="Example: 2"
                    onChange={(e) => setEntryForm({
                      ...entryForm,
                      quantity: e.target.value,
                    })}
                  />
                </label>

                <label>
                  Price Per Litre (₹)
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={entryForm.pricePerLitre}
                    placeholder="Enter rate"
                    onChange={(e) => setEntryForm({
                      ...entryForm,
                      pricePerLitre: e.target.value,
                    })}
                  />
                </label>

                <div className="cm-bill-preview">
                  <span>Entry Total</span>

                  <strong>
                    {money(
                      Number(entryForm.quantity || 0) *
                      Number(entryForm.pricePerLitre || 0)
                    )}
                  </strong>
                </div>

                <button className="cm-primary" disabled={busy}>
                  {busy ? "Saving..." : "Save Milk Entry"}
                </button>
              </form>
            )}

            {modal === "payment" && (
              <form className="cm-form" onSubmit={savePayment}>
                <label>
                  Payment Amount (₹)
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={paymentForm.amount}
                    placeholder="Enter amount"
                    onChange={(e) => setPaymentForm({
                      ...paymentForm,
                      amount: e.target.value,
                    })}
                  />
                </label>

                <label>
                  Payment Date
                  <input
                    required
                    type="date"
                    value={paymentForm.date}
                    onChange={(e) => setPaymentForm({
                      ...paymentForm,
                      date: e.target.value,
                    })}
                  />
                </label>

                <label>
                  Note
                  <textarea
                    value={paymentForm.note}
                    placeholder="Cash, UPI or other note"
                    onChange={(e) => setPaymentForm({
                      ...paymentForm,
                      note: e.target.value,
                    })}
                  />
                </label>

                <button className="cm-primary" disabled={busy}>
                  {busy ? "Saving..." : "Save Payment"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default CustomerManagement;