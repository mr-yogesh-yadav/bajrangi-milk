import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTint,
  FaFileInvoice,
  FaWallet,
  FaMoneyBillWave,
  FaSignOutAlt,
  FaUser,
} from "react-icons/fa";

import "./CustomerDashboard.css";

const API_URL =
  "https://bajrangi-milk-backend.onrender.com/api/customer";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN")
    : "—";

function CustomerDashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const logout = () => {
    sessionStorage.removeItem("customerToken");
    navigate("/customer-login", { replace: true });
  };

  const retry = () => {
    setError("");
    setLoading(true);
    setRetryCount((count) => count + 1);
  };

  useEffect(() => {
    const token = sessionStorage.getItem("customerToken");

    if (!token) {
      navigate("/customer-login", { replace: true });
      return;
    }

    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        const response = await fetch(`${API_URL}/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("customerToken");
          navigate("/customer-login", { replace: true });
          return;
        }

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Dashboard load failed."
          );
        }

        if (!controller.signal.aborted) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Dashboard load nahi hua. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => controller.abort();
  }, [navigate, retryCount]);

  if (loading) {
    return (
      <main className="cd-page">
        <div className="cd-container">
          <p>Loading dashboard...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="cd-page">
        <div className="cd-container">
          <p role="alert">{error}</p>

          <button className="cd-logout" onClick={retry}>
            Retry
          </button>

          <button className="cd-logout" onClick={logout}>
            Back to Login
          </button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const stats = [
    {
      label: "Total Milk",
      value: `${data.totalLitres || 0} L`,
      icon: <FaTint />,
    },
    {
      label: "Total Bill",
      value: money(data.totalBill),
      icon: <FaFileInvoice />,
    },
    {
      label: "Total Paid",
      value: money(data.paid),
      icon: <FaMoneyBillWave />,
    },
    {
      label: "Pending Balance",
      value: money(data.due),
      icon: <FaWallet />,
    },
  ];

  return (
    <main className="cd-page">
      <div className="cd-container">
        <header className="cd-header">
          <div>
            <span className="cd-label">BAJRANGI MILK</span>
            <h1>Customer Dashboard</h1>
          </div>

          <button className="cd-logout" onClick={logout}>
            <FaSignOutAlt /> Logout
          </button>
        </header>

        <section className="cd-profile">
          <div className="cd-profile-icon">
            <FaUser />
          </div>

          <div>
            <h2>{data.customer?.name}</h2>
            <p>{data.customer?.phone}</p>
            <p>{data.customer?.address}</p>
          </div>
        </section>

        <section className="cd-stats">
          {stats.map((stat) => (
            <article className="cd-stat" key={stat.label}>
              <div className="cd-stat-icon">{stat.icon}</div>
              <p>{stat.label}</p>
              <h3>{stat.value}</h3>
            </article>
          ))}
        </section>

        {Number(data.advance) > 0 && (
          <p className="cd-advance">
            Advance balance: {money(data.advance)}
          </p>
        )}

        <section className="cd-panel">
          <h2>Milk History</h2>

          {data.entries?.length > 0 ? (
            <div className="cd-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Milk Type</th>
                    <th>Quantity</th>
                    <th>Rate / L</th>
                    <th>Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {data.entries.map((entry) => (
                    <tr key={entry._id}>
                      <td>{formatDate(entry.date)}</td>
                      <td>{entry.milkType}</td>
                      <td>{entry.quantity} L</td>
                      <td>{money(entry.pricePerLitre)}</td>
                      <td>{money(entry.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No milk entries yet.</p>
          )}
        </section>

        <section className="cd-panel">
          <h2>Payment History</h2>

          {data.payments?.length > 0 ? (
            <div className="cd-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Note</th>
                  </tr>
                </thead>

                <tbody>
                  {data.payments.map((payment) => (
                    <tr key={payment._id}>
                      <td>{formatDate(payment.date)}</td>
                      <td>{money(payment.amount)}</td>
                      <td>{payment.note || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No payments yet.</p>
          )}
        </section>
      </div>
    </main>
  );
}

export default CustomerDashboard;