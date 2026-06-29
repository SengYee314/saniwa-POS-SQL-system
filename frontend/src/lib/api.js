const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data;
};

export const api = {
  login: (credentials) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    }),
  logout: () =>
    request("/api/auth/logout", {
      method: "POST"
    }),
  me: () => request("/api/auth/me"),
  getItem: (itemCode) => request(`/api/items/${encodeURIComponent(itemCode)}`),
  searchCustomers: (query) => request(`/api/customers/search?q=${encodeURIComponent(query)}`),
  quote: ({ cartItems, customer }) =>
    request("/api/cart/quote", {
      method: "POST",
      body: JSON.stringify({ cartItems, customer })
    }),
  createSalesInvoice: ({ cartItems, customer }) =>
    request("/api/sales-invoices", {
      method: "POST",
      body: JSON.stringify({ cartItems, customer })
    })
};
