import { useCallback, useEffect, useMemo, useState } from "react";

import { FaTimes, FaExclamationTriangle } from "react-icons/fa";

import CustomerList from "./customer-management/CustomerList";
import CustomerDetails from "./customer-management/CustomerDetails";
import CustomerForm from "./customer-management/CustomerForm";
import MilkEntryForm from "./customer-management/MilkEntryForm";
import PaymentForm from "./customer-management/PaymentForm";

import { createCustomerApi } from "./customer-management/customerApi";

import "./CustomerManagement.css";

function CustomerManagement({ token, onAuthError }) {
  const [customers, setCustomers] = useState([]);
  const [customer, setCustomer] = useState(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modal, setModal] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  const [prices, setPrices] = useState({
    cowPrice: 60,
    buffaloPrice: 80,
  });

  const api = useMemo(
    () => createCustomerApi(token, onAuthError),
    [token, onAuthError]
  );

  // ==============================
  // FETCH ALL CUSTOMERS
  // ==============================

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.request();

      setCustomers(
        Array.isArray(data.customers)
          ? data.customers
          : []
      );
    } catch (err) {
      setError(err.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  }, [api]);

  // ==============================
  // FETCH DEFAULT MILK PRICES
  // ==============================

  const loadPrices = useCallback(async () => {
    try {
      const settings = await api.getPrices();

      setPrices({
        cowPrice: settings.cowPrice ?? 60,
        buffaloPrice: settings.buffaloPrice ?? 80,
      });
    } catch (err) {
      console.error("Price loading error:", err);
    }
  }, [api]);

  useEffect(() => {
    if (!token) return;

    loadCustomers();
    loadPrices();
  }, [token, loadCustomers, loadPrices]);

  // ==============================
  // AUTO HIDE SUCCESS MESSAGE
  // ==============================

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  // ==============================
  // OPEN CUSTOMER DETAILS
  // ==============================

  const openCustomer = async (id) => {
    try {
      setBusy(true);
      setError("");

      const data = await api.request(`/${id}`);

      setCustomer(data.customer || data);
    } catch (err) {
      setError(err.message || "Unable to load customer.");
    } finally {
      setBusy(false);
    }
  };

  // ==============================
  // CLOSE MODAL
  // ==============================

  const closeModal = () => {
    if (busy) return;

    setModal("");
    setSelectedItem(null);
  };

  // ==============================
  // GET MILK RATE
  // ==============================

  const getRate = (milkType) => {
    if (milkType === "Cow") {
      return Number(
        customer?.cowPrice ?? prices.cowPrice
      );
    }

    return Number(
      customer?.buffaloPrice ?? prices.buffaloPrice
    );
  };

  // ==============================
  // ADD / EDIT CUSTOMER
  // ==============================

  const saveCustomer = async (formData) => {
    try {
      setBusy(true);
      setError("");

      const isEdit = Boolean(selectedItem?._id);

      const path = isEdit
        ? `/${selectedItem._id}`
        : "";

      const payload = {
        ...formData,
        cowPrice:
          formData.cowPrice === ""
            ? null
            : Number(formData.cowPrice),

        buffaloPrice:
          formData.buffaloPrice === ""
            ? null
            : Number(formData.buffaloPrice),
      };

      await api.request(path, {
        method: isEdit ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setModal("");
      setSelectedItem(null);

      setSuccess(
        isEdit
          ? "Customer updated successfully."
          : "Customer added successfully."
      );

      await loadCustomers();

      if (customer?._id && isEdit) {
        await openCustomer(customer._id);
      }
    } catch (err) {
      setError(err.message || "Unable to save customer.");
    } finally {
      setBusy(false);
    }
  };

  // ==============================
  // DELETE CUSTOMER
  // ==============================

  const deleteCustomer = async (item) => {
    const confirmed = window.confirm(
      `Delete customer "${item.name}"?`
    );

    if (!confirmed) return;

    try {
      setBusy(true);
      setError("");

      await api.request(`/${item._id}`, {
        method: "DELETE",
      });

      if (customer?._id === item._id) {
        setCustomer(null);
      }

      setSuccess("Customer deleted successfully.");

      await loadCustomers();
    } catch (err) {
      setError(err.message || "Unable to delete customer.");
    } finally {
      setBusy(false);
    }
  };

  // ==============================
  // ADD / EDIT MILK ENTRY
  // ==============================

  const saveMilkEntry = async (formData) => {
    if (!customer?._id) return;

    try {
      setBusy(true);
      setError("");

      const isEdit = Boolean(selectedItem?._id);

      const path = isEdit
        ? `/${customer._id}/entries/${selectedItem._id}`
        : `/${customer._id}/entries`;

      await api.request(path, {
        method: isEdit ? "PUT" : "POST",
        body: JSON.stringify(formData),
      });

      setModal("");
      setSelectedItem(null);

      setSuccess(
        isEdit
          ? "Milk entry updated successfully."
          : "Milk entry added successfully."
      );

      await openCustomer(customer._id);
      await loadCustomers();
    } catch (err) {
      setError(err.message || "Unable to save milk entry.");
    } finally {
      setBusy(false);
    }
  };

  // ==============================
  // DELETE MILK ENTRY
  // ==============================

  const deleteMilkEntry = async (entry) => {
    if (!customer?._id) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this milk entry?"
    );

    if (!confirmed) return;

    try {
      setBusy(true);
      setError("");

      await api.request(
        `/${customer._id}/entries/${entry._id}`,
        {
          method: "DELETE",
        }
      );

      setSuccess("Milk entry deleted successfully.");

      await openCustomer(customer._id);
      await loadCustomers();
    } catch (err) {
      setError(err.message || "Unable to delete milk entry.");
    } finally {
      setBusy(false);
    }
  };

  // ==============================
  // ADD / EDIT PAYMENT
  // ==============================

  const savePayment = async (formData) => {
    if (!customer?._id) return;

    try {
      setBusy(true);
      setError("");

      const isEdit = Boolean(selectedItem?._id);

      const path = isEdit
        ? `/${customer._id}/payments/${selectedItem._id}`
        : `/${customer._id}/payments`;

      await api.request(path, {
        method: isEdit ? "PUT" : "POST",
        body: JSON.stringify(formData),
      });

      setModal("");
      setSelectedItem(null);

      setSuccess(
        isEdit
          ? "Payment updated successfully."
          : "Payment added successfully."
      );

      await openCustomer(customer._id);
      await loadCustomers();
    } catch (err) {
      setError(err.message || "Unable to save payment.");
    } finally {
      setBusy(false);
    }
  };

  // ==============================
  // DELETE PAYMENT
  // ==============================

  const deletePayment = async (payment) => {
    if (!customer?._id) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this payment?"
    );

    if (!confirmed) return;

    try {
      setBusy(true);
      setError("");

      await api.request(
        `/${customer._id}/payments/${payment._id}`,
        {
          method: "DELETE",
        }
      );

      setSuccess("Payment deleted successfully.");

      await openCustomer(customer._id);
      await loadCustomers();
    } catch (err) {
      setError(err.message || "Unable to delete payment.");
    } finally {
      setBusy(false);
    }
  };

  // ==============================
  // MODAL OPEN FUNCTIONS
  // ==============================

  const openModal = (type, item = null) => {
    setError("");
    setSuccess("");
    setSelectedItem(item);
    setModal(type);
  };

  // ==============================
  // MAIN UI
  // ==============================

  return (
    <section className="cm-container">

      {error && (
        <div className="cm-error" role="alert">
          <FaExclamationTriangle />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {success && (
        <div className="cm-success" role="status">
          {success}
        </div>
      )}

      {/* CUSTOMER LIST */}

      {!customer ? (
        <CustomerList
          customers={customers}
          search={search}
          setSearch={setSearch}
          loading={loading}
          busy={busy}
          onAdd={() => openModal("customer")}
          onOpen={openCustomer}
          onEdit={(item) =>
            openModal("customer", item)
          }
          onDelete={deleteCustomer}
        />
      ) : (

        /* CUSTOMER DETAILS */

        <CustomerDetails
          customer={{
            ...customer,
            entries: customer.entries || [],
            payments: customer.payments || [],
          }}
          busy={busy}

          onBack={() => {
            setCustomer(null);
            setError("");
            loadCustomers();
          }}

          onEdit={() =>
            openModal("customer", customer)
          }

          onDelete={() =>
            deleteCustomer(customer)
          }

          onAddEntry={() =>
            openModal("entry")
          }

          onEditEntry={(entry) =>
            openModal("entry", entry)
          }

          onDeleteEntry={deleteMilkEntry}

          onAddPayment={() =>
            openModal("payment")
          }

          onEditPayment={(payment) =>
            openModal("payment", payment)
          }

          onDeletePayment={deletePayment}
        />
      )}

      {/* MODAL */}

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

            {error && (
              <div className="cm-error" role="alert">
                {error}
              </div>
            )}

            {/* ADD / EDIT CUSTOMER */}

            {modal === "customer" && (
              <CustomerForm
                item={selectedItem}
                busy={busy}
                onClose={closeModal}
                onSave={saveCustomer}
              />
            )}

            {/* ADD / EDIT MILK ENTRY */}

            {modal === "entry" && (
              <MilkEntryForm
                item={selectedItem}
                busy={busy}
                getRate={getRate}
                onClose={closeModal}
                onSave={saveMilkEntry}
              />
            )}

            {/* ADD / EDIT PAYMENT */}

            {modal === "payment" && (
              <PaymentForm
                item={selectedItem}
                busy={busy}
                onClose={closeModal}
                onSave={savePayment}
              />
            )}

          </div>
        </div>
      )}

    </section>
  );
}

export default CustomerManagement;