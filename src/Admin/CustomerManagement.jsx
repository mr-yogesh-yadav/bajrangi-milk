
import { useEffect, useState, useMemo, useCallback } from "react";
import "./CustomerManagement.css";

import { createCustomerApi } from "./customer-management/customerApi";
import CustomerList from "./customer-management/CustomerList";
import CustomerDetails from "./customer-management/CustomerDetails";
import CustomerForm from "./customer-management/CustomerForm";
import MilkEntryForm from "./customer-management/MilkEntryForm";
import PaymentForm from "./customer-management/PaymentForm";

function CustomerManagement({ token, onAuthError }) {
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);
  const [prices, setPrices] = useState({});

  // API instance only changes when authentication dependencies change.
  const api = useMemo(
    () => createCustomerApi(token, onAuthError),
    [token, onAuthError]
  );

  const clearNotice = () => {
    setError("");
    setMessage("");
  };

  const loadCustomers = useCallback(async () => {
    setLoading(true);

    try {
      const data = await api.request();
      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [api]);

  // Load customers and milk prices when API authentication changes.
  useEffect(() => {
  if (!token) return;

  let active = true;

  api.request()
    .then((data) => {
      if (active) {
        setCustomers(data.customers || []);
      }
    })
    .catch((err) => {
      if (active) {
        setError(err.message);
      }
    })
    .finally(() => {
      if (active) {
        setLoading(false);
      }
    });

  api.getPrices()
    .then((data) => {
      if (active) {
        setPrices(data);
      }
    })
    .catch(() => {
      // Manual rate enter kar sakte hain.
    });

  return () => {
    active = false;
  };
}, [token, api]);

  const loadCustomer = async (id) => {
    const data = await api.request(`/${id}`);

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
  };

  const openCustomer = async (id) => {
    clearNotice();
    setBusy(true);

    try {
      await loadCustomer(id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const openModal = (type, item = null) => {
    clearNotice();
    setEditing(item);
    setModal(type);
  };

  const closeModal = () => {
    if (busy) return;

    setModal("");
    setEditing(null);
    setError("");
  };

  const saveCustomer = async (form) => {
    clearNotice();
    setBusy(true);

    try {
      await api.request(editing ? `/${editing._id}` : "", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(form),
      });

      setModal("");

      if (selected) {
        await loadCustomer(selected._id);
      }

      await loadCustomers();

      setMessage(
        editing
          ? "Customer updated successfully!"
          : "Customer added successfully!"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteCustomer = async (customer) => {
    const confirmed = window.confirm(
      `Delete ${customer.name}?\n\nAll milk entries and payment history will also be permanently deleted.`
    );

    if (!confirmed) return;

    clearNotice();
    setBusy(true);

    try {
      await api.request(`/${customer._id}`, {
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

  const saveHistory = async (type, form) => {
    clearNotice();
    setBusy(true);

    try {
      const path =
        `/${selected._id}/${type}` +
        (editing ? `/${editing._id}` : "");

      await api.request(path, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(form),
      });

      setModal("");

      await loadCustomer(selected._id);

      setMessage(
        `${type === "entries" ? "Milk entry" : "Payment"} ${
          editing ? "updated" : "saved"
        } successfully!`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteHistory = async (type, item) => {
    const label = type === "entries" ? "milk entry" : "payment";

    if (!window.confirm(`Delete this ${label}?`)) return;

    clearNotice();
    setBusy(true);

    try {
      await api.request(`/${selected._id}/${type}/${item._id}`, {
        method: "DELETE",
      });

      await loadCustomer(selected._id);

      setMessage(`${label} deleted successfully!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const backToList = () => {
    setSelected(null);
    clearNotice();
    loadCustomers();
  };

  const getRate = (type) =>
    type === "Cow"
      ? selected?.cowPrice ?? prices.cowPrice ?? ""
      : selected?.buffaloPrice ?? prices.buffaloPrice ?? "";

  return (
    <section className="cm-section">
      {error && <div className="cm-error">{error}</div>}
      {message && <div className="cm-success">{message}</div>}

      {!selected ? (
        <CustomerList
          customers={customers}
          search={search}
          setSearch={setSearch}
          loading={loading}
          busy={busy}
          onAdd={() => openModal("customer")}
          onOpen={openCustomer}
          onEdit={(customer) => openModal("customer", customer)}
          onDelete={deleteCustomer}
        />
      ) : (
        <CustomerDetails
          customer={selected}
          busy={busy}
          onBack={backToList}
          onEdit={() => openModal("customer", selected)}
          onDelete={() => deleteCustomer(selected)}
          onAddEntry={() => openModal("entry")}
          onEditEntry={(entry) => openModal("entry", entry)}
          onDeleteEntry={(entry) => deleteHistory("entries", entry)}
          onAddPayment={() => openModal("payment")}
          onEditPayment={(payment) => openModal("payment", payment)}
          onDeletePayment={(payment) => deleteHistory("payments", payment)}
        />
      )}

      {modal && (
        <div className="cm-modal-overlay" onClick={closeModal}>
          <div
            className="cm-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            {modal === "customer" && (
              <CustomerForm
                item={editing}
                busy={busy}
                onClose={closeModal}
                onSave={saveCustomer}
              />
            )}

            {modal === "entry" && (
              <MilkEntryForm
                item={editing}
                busy={busy}
                getRate={getRate}
                onClose={closeModal}
                onSave={(form) => saveHistory("entries", form)}
              />
            )}

            {modal === "payment" && (
              <PaymentForm
                item={editing}
                busy={busy}
                onClose={closeModal}
                onSave={(form) => saveHistory("payments", form)}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default CustomerManagement;
