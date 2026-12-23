const BASE_URL = "https://bajrangi-milk-backend.onrender.com/api/admin";

export const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

export const dateInput = (value) => {
  if (!value) return today();
  return String(value).slice(0, 10);
};

export const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN") : "—";

export const createCustomerApi = (token, onAuthError) => {
  const fetchJson = async (url, options = {}) => {
    const response = await fetch(url, {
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

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : null;

    if (!response.ok) {
      throw new Error(data?.message || `Request failed (${response.status}).`);
    }

    if (!data) {
      throw new Error("Backend returned an unexpected response.");
    }

    return data;
  };

  return {
    request: (path = "", options = {}) =>
      fetchJson(`${BASE_URL}/customers${path}`, options),

    getPrices: async () => {
      const data = await fetchJson(`${BASE_URL}/settings`);
      return data.settings || {};
    },
  };
};