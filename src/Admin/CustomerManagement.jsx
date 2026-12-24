
import { useEffect, useState } from "react";
import {
  FaUsers,
  FaSearch,
  FaPhone,
  FaMapMarkerAlt,
  FaTint,
  FaMoneyBillWave,
  FaWallet,
  FaCoins,
} from "react-icons/fa";

import "./CustomerManagement.css";

const API_URL =
  "https://bajrangi-milk-backend.onrender.com/api/admin/customers";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

function CustomerManagement({ token, onAuthError }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        if (response.status === 401 || response.status === 403) {
          onAuthError();
          return;
        }

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load customers."
          );
        }

        if (!controller.signal.aborted) {
          setCustomers(
            Array.isArray(result.customers)
              ? result.customers
              : []
          );
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load customers.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (token) {
      fetchCustomers();
    }

    return () => controller.abort();
  }, [token, onAuthError]);

  const filteredCustomers = customers.filter((customer) => {
    const query = search.toLowerCase().trim();

    return [
      customer.name,
      customer.phone,
      customer.address,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <div className="cm-loading">Loading customers...</div>;
  }

  if (error) {
    return <div className="cm-error">{error}</div>;
  }

  return (
    <section className="cm-container">
      <div className="cm-heading">
        <div>
          <span className="cm-eyebrow">CUSTOMER MANAGEMENT</span>
          <h2>All Customers</h2>
          <p>Manage your registered milk customers.</p>
        </div>

        <div className="cm-total">
          <FaUsers />
          <span>{customers.length} Customers</span>
        </div>
      </div>

      <div className="cm-search">
        <FaSearch />
        <input
          type="search"
          placeholder="Search by name, phone or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="cm-empty">
          <FaUsers />
          <h3>No customers found</h3>
          <p>Try another search.</p>
        </div>
      ) : (
        <div className="cm-grid">
          {filteredCustomers.map((customer) => (
            <article className="cm-card" key={customer._id}>
              <div className="cm-card-header">
                <div className="cm-avatar">
                  <FaUsers />
                </div>

                <div>
                  <h3>{customer.name}</h3>
                  <span>Customer</span>
                </div>
              </div>

              <div className="cm-details">
                <p>
                  <FaPhone />
                  {customer.phone || "—"}
                </p>

                <p>
                  <FaMapMarkerAlt />
                  {customer.address || "Address not available"}
                </p>
              </div>

              <div className="cm-stats">
                <div>
                  <FaTint />
                  <span>Total Milk</span>
                  <strong>{customer.totalLitres || 0} L</strong>
                </div>

                <div>
                  <FaMoneyBillWave />
                  <span>Total Bill</span>
                  <strong>{money(customer.totalBill)}</strong>
                </div>

                <div>
                  <FaWallet />
                  <span>Pending</span>
                  <strong>{money(customer.due)}</strong>
                </div>

                <div>
                  <FaCoins />
                  <span>Advance</span>
                  <strong>{money(customer.advance)}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default CustomerManagement;
