import {
  BadgePercent,
  CheckCircle2,
  ExternalLink,
  FileJson,
  Loader2,
  LogOut,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  RotateCcw,
  Search,
  Send,
  ShoppingCart,
  Trash2,
  UserRound,
  Wifi
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Scanner from "./components/Scanner.jsx";
import { api } from "./lib/api.js";
import { money } from "./lib/format.js";

const cartPayload = (cart) =>
  cart.map((line) => ({
    itemCode: line.item.itemCode,
    quantity: line.quantity
  }));

const invoiceIdFromResult = (invoiceResult) =>
  invoiceResult?.sqlAccountResponse?.invoiceId ||
  invoiceResult?.sqlAccountResponse?.DocNo ||
  invoiceResult?.payload?.RefNo ||
  "Invoice posted";

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const buildInvoiceHtml = (invoiceResult, { includePayload = false } = {}) => {
  const invoiceId = invoiceIdFromResult(invoiceResult);
  const quote = invoiceResult?.quote;
  const payload = invoiceResult?.payload || {};
  const lines = quote?.lines || [];

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(invoiceId)}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 0; padding: 24px; color: #17201d; }
      .receipt { max-width: 420px; margin: 0 auto; }
      h1 { margin: 0 0 4px; font-size: 24px; }
      .muted { color: #68736e; font-size: 13px; }
      .line { display: flex; justify-content: space-between; gap: 12px; border-bottom: 1px solid #e2e8e4; padding: 10px 0; }
      .line span:first-child { font-weight: 700; }
      .total { font-size: 20px; font-weight: 900; }
      pre { white-space: pre-wrap; overflow-wrap: anywhere; background: #f6f8f7; padding: 12px; border-radius: 8px; }
      @media print { button { display: none; } body { padding: 0; } }
    </style>
  </head>
  <body>
    <main class="receipt">
      <h1>Saniwa POS</h1>
      <div class="muted">${escapeHtml(invoiceId)}</div>
      <div class="muted">${escapeHtml(payload.CustomerName || "Customer")}</div>
      <div class="muted">${escapeHtml(payload.DocDate || new Date().toISOString().slice(0, 10))}</div>
      <hr />
      ${lines
        .map(
          (line) => `<div class="line">
            <span>${escapeHtml(line.description)} x ${escapeHtml(line.quantity)}</span>
            <strong>${escapeHtml(money(line.lineSubtotal))}</strong>
          </div>`
        )
        .join("")}
      <div class="line"><span>Subtotal</span><strong>${escapeHtml(money(quote?.subtotal))}</strong></div>
      <div class="line"><span>Member discount</span><strong>-${escapeHtml(money(quote?.discountAmount))}</strong></div>
      <div class="line total"><span>Total</span><strong>${escapeHtml(money(quote?.total))}</strong></div>
      ${
        includePayload
          ? `<h2>Invoice payload</h2><pre>${escapeHtml(JSON.stringify(payload, null, 2))}</pre>`
          : ""
      }
    </main>
  </body>
</html>`;
};

const openHtmlWindow = (title, html) => {
  const opened = window.open("", "_blank", "width=480,height=720");
  if (!opened) return;
  opened.document.open();
  opened.document.write(html);
  opened.document.close();
  opened.document.title = title;
};

function Login({ onLogin }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await api.login({ username, password });
      onLogin(result.user);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-shell">
      <form className="login-panel" onSubmit={submit}>
        <div>
          <p className="eyebrow">Saniwa POS</p>
          <h1>Showroom checkout</h1>
        </div>
        <label>
          Staff ID
          <input value={username} onChange={(event) => setUsername(event.target.value)} />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error && <p className="inline-error">{error}</p>}
        <button className="primary-action" type="submit" disabled={loading}>
          {loading ? <Loader2 className="spin" size={18} /> : <Wifi size={18} />}
          Sign in
        </button>
      </form>
    </main>
  );
}

function ItemResult({ item, onAdd, loading, error }) {
  return (
    <section className="tool-panel item-result">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Live SQL Account</p>
          <h2>Fetched item</h2>
        </div>
      </div>

      {loading && (
        <div className="empty-state">
          <Loader2 className="spin" size={28} />
          <span>Fetching item</span>
        </div>
      )}

      {error && <p className="inline-error">{error}</p>}

      {!loading && !item && !error && (
        <div className="empty-state">
          <ReceiptText size={28} />
          <span>No item selected</span>
        </div>
      )}

      {item && !loading && (
        <div className="item-card">
          <div>
            <span className="item-code">{item.itemCode}</span>
            <h3>{item.description}</h3>
          </div>
          <div className="price-row">
            <strong>{money(item.price)}</strong>
            <span>{item.stockBalance} {item.uom}</span>
          </div>
          <button className="primary-action" type="button" onClick={() => onAdd(item)}>
            <Plus size={18} />
            Add to cart
          </button>
        </div>
      )}
    </section>
  );
}

function CartPanel({ cart, onQuantity, onRemove }) {
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <section className="tool-panel cart-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Cart</p>
          <h2>{count} item{count === 1 ? "" : "s"}</h2>
        </div>
        <ShoppingCart size={22} />
      </div>

      <div className="cart-list">
        {cart.length === 0 && (
          <div className="empty-state compact">
            <ShoppingCart size={24} />
            <span>Cart is empty</span>
          </div>
        )}

        {cart.map((line) => (
          <article className="cart-line" key={line.item.itemCode}>
            <div className="cart-line-main">
              <span className="item-code">{line.item.itemCode}</span>
              <strong>{line.item.description}</strong>
              <span>{money(line.item.price)}</span>
            </div>
            <div className="qty-controls">
              <button
                className="icon-button"
                type="button"
                title="Decrease quantity"
                onClick={() => onQuantity(line.item.itemCode, line.quantity - 1)}
              >
                <Minus size={18} />
              </button>
              <span>{line.quantity}</span>
              <button
                className="icon-button"
                type="button"
                title="Increase quantity"
                onClick={() => onQuantity(line.item.itemCode, line.quantity + 1)}
              >
                <Plus size={18} />
              </button>
              <button
                className="icon-button danger"
                type="button"
                title="Remove item"
                onClick={() => onRemove(line.item.itemCode)}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function CheckoutPanel({
  cart,
  customer,
  setCustomer,
  quote,
  quoteLoading,
  quoteError,
  onQuote,
  onSubmitInvoice,
  invoiceLoading,
  invoiceResult,
  onPrintReceipt,
  onStartNewSale,
  onOpenSqlInvoice
}) {
  const [query, setQuery] = useState("");
  const [customers, setCustomers] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showPayload, setShowPayload] = useState(false);

  const subtotalPreview = useMemo(
    () => cart.reduce((sum, line) => sum + line.item.price * line.quantity, 0),
    [cart]
  );

  const search = async (event) => {
    event.preventDefault();
    setSearching(true);
    setSearchError("");

    try {
      const result = await api.searchCustomers(query);
      setCustomers(result.customers);
    } catch (error) {
      setSearchError(error.message);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    setShowPayload(false);
  }, [invoiceResult]);

  return (
    <section className="tool-panel checkout-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Checkout</p>
          <h2>Member pricing</h2>
        </div>
        {quote?.membership?.isMember && (
          <span className="member-pill">
            <BadgePercent size={16} />
            Member
          </span>
        )}
      </div>

      <form className="customer-search" onSubmit={search}>
        <Search size={18} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Customer name / phone"
        />
        <button type="submit" disabled={searching}>
          {searching ? "..." : "Search"}
        </button>
      </form>

      {searchError && <p className="inline-error">{searchError}</p>}

      <div className="customer-list">
        {customers.map((candidate) => (
          <button
            className={`customer-row ${customer?.id === candidate.id ? "selected" : ""}`}
            key={candidate.id || candidate.code}
            type="button"
            onClick={() => setCustomer(candidate)}
          >
            <UserRound size={18} />
            <span>
              <strong>{candidate.name}</strong>
              <small>{candidate.code} {candidate.phone}</small>
            </span>
            {candidate.membership?.isMember && <BadgePercent size={18} />}
          </button>
        ))}
      </div>

      <div className="totals">
        <div>
          <span>Subtotal</span>
          <strong>{money(quote?.subtotal ?? subtotalPreview)}</strong>
        </div>
        <div>
          <span>Member discount</span>
          <strong>-{money(quote?.discountAmount ?? 0)}</strong>
        </div>
        <div className="grand-total">
          <span>Total</span>
          <strong>{money(quote?.total ?? subtotalPreview)}</strong>
        </div>
      </div>

      {quoteError && <p className="inline-error">{quoteError}</p>}

      <div className="checkout-actions">
        <button className="secondary-action" type="button" disabled={!cart.length || quoteLoading} onClick={onQuote}>
          {quoteLoading ? <Loader2 className="spin" size={18} /> : <BadgePercent size={18} />}
          Quote
        </button>
        <button
          className="primary-action"
          type="button"
          disabled={!cart.length || !quote || invoiceLoading}
          onClick={onSubmitInvoice}
        >
          {invoiceLoading ? <Loader2 className="spin" size={18} /> : <Send size={18} />}
          Post invoice
        </button>
      </div>

      {invoiceResult && (
        <PostedInvoicePanel
          invoiceResult={invoiceResult}
          showPayload={showPayload}
          onTogglePayload={() => setShowPayload((current) => !current)}
          onPrintReceipt={onPrintReceipt}
          onStartNewSale={onStartNewSale}
          onOpenSqlInvoice={onOpenSqlInvoice}
        />
      )}
    </section>
  );
}

function PostedInvoicePanel({
  invoiceResult,
  showPayload,
  onTogglePayload,
  onPrintReceipt,
  onStartNewSale,
  onOpenSqlInvoice
}) {
  const invoiceId = invoiceIdFromResult(invoiceResult);
  const quote = invoiceResult.quote;
  const payload = invoiceResult.payload;
  const mode = invoiceResult.sqlAccountResponse?.mode || "mock";

  return (
    <div className="posted-panel">
      <div className="posted-heading">
        <CheckCircle2 size={30} />
        <div>
          <p className="eyebrow">Invoice posted</p>
          <h3>{invoiceId}</h3>
          <span>{mode === "live" ? "SQL Account live" : "SQL Account mock"}</span>
        </div>
      </div>

      <div className="receipt-summary">
        {quote.lines.map((line) => (
          <div key={`${invoiceId}-${line.itemCode}`}>
            <span>{line.description} x {line.quantity}</span>
            <strong>{money(line.lineSubtotal)}</strong>
          </div>
        ))}
        <div>
          <span>Subtotal</span>
          <strong>{money(quote.subtotal)}</strong>
        </div>
        <div>
          <span>Member discount</span>
          <strong>-{money(quote.discountAmount)}</strong>
        </div>
        <div className="receipt-total">
          <span>Total</span>
          <strong>{money(quote.total)}</strong>
        </div>
      </div>

      <div className="posted-actions">
        <button className="secondary-action" type="button" onClick={() => onPrintReceipt(invoiceResult)}>
          <Printer size={18} />
          Print receipt
        </button>
        <button className="secondary-action" type="button" onClick={onStartNewSale}>
          <RotateCcw size={18} />
          Start new sale
        </button>
        <button className="secondary-action" type="button" onClick={onTogglePayload}>
          <FileJson size={18} />
          View invoice payload
        </button>
        <button className="primary-action" type="button" onClick={() => onOpenSqlInvoice(invoiceResult)}>
          <ExternalLink size={18} />
          Open SQL Account invoice
        </button>
      </div>

      {showPayload && (
        <div className="payload-viewer">
          <pre>{JSON.stringify(payload, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [item, setItem] = useState(null);
  const [itemLoading, setItemLoading] = useState(false);
  const [itemError, setItemError] = useState("");
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [invoiceResult, setInvoiceResult] = useState(null);

  useEffect(() => {
    api
      .me()
      .then((result) => setUser(result.user))
      .catch(() => setUser(null))
      .finally(() => setBooting(false));
  }, []);

  const fetchItem = async (itemCode) => {
    if (!itemCode) return;
    setItemLoading(true);
    setItemError("");
    setInvoiceResult(null);

    try {
      const result = await api.getItem(itemCode);
      setItem(result.item);
    } catch (error) {
      setItem(null);
      setItemError(error.message);
    } finally {
      setItemLoading(false);
    }
  };

  const addToCart = (selectedItem) => {
    setCart((current) => {
      const existing = current.find((line) => line.item.itemCode === selectedItem.itemCode);
      if (existing) {
        return current.map((line) =>
          line.item.itemCode === selectedItem.itemCode
            ? { ...line, quantity: line.quantity + 1 }
            : line
        );
      }
      return [...current, { item: selectedItem, quantity: 1 }];
    });
    setQuote(null);
    setInvoiceResult(null);
  };

  const updateQuantity = (itemCode, quantity) => {
    setCart((current) =>
      current
        .map((line) => (line.item.itemCode === itemCode ? { ...line, quantity } : line))
        .filter((line) => line.quantity > 0)
    );
    setQuote(null);
    setInvoiceResult(null);
  };

  const removeItem = (itemCode) => {
    setCart((current) => current.filter((line) => line.item.itemCode !== itemCode));
    setQuote(null);
    setInvoiceResult(null);
  };

  const refreshQuote = async () => {
    setQuoteLoading(true);
    setQuoteError("");
    setInvoiceResult(null);

    try {
      const result = await api.quote({
        cartItems: cartPayload(cart),
        customer
      });
      setQuote(result.quote);
    } catch (error) {
      setQuoteError(error.message);
    } finally {
      setQuoteLoading(false);
    }
  };

  const submitInvoice = async () => {
    setInvoiceLoading(true);
    setQuoteError("");

    try {
      const result = await api.createSalesInvoice({
        cartItems: cartPayload(cart),
        customer
      });
      setQuote(result.quote);
      setInvoiceResult(result);
      setCart([]);
    } catch (error) {
      setQuoteError(error.message);
    } finally {
      setInvoiceLoading(false);
    }
  };

  const printReceipt = (result) => {
    const invoiceId = invoiceIdFromResult(result);
    const html = buildInvoiceHtml(result);
    const opened = window.open("", "_blank", "width=420,height=720");
    if (!opened) return;
    opened.document.open();
    opened.document.write(html);
    opened.document.close();
    opened.document.title = invoiceId;
    opened.focus();
    opened.print();
  };

  const openSqlInvoice = (result) => {
    const liveUrl = result?.sqlAccountResponse?.invoiceUrl;
    if (liveUrl) {
      window.open(liveUrl, "_blank", "noopener,noreferrer");
      return;
    }

    openHtmlWindow(
      invoiceIdFromResult(result),
      buildInvoiceHtml(result, { includePayload: true })
    );
  };

  const startNewSale = () => {
    setItem(null);
    setItemError("");
    setCart([]);
    setCustomer(null);
    setQuote(null);
    setQuoteError("");
    setInvoiceResult(null);
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
    setCart([]);
    setQuote(null);
    setInvoiceResult(null);
  };

  if (booting) {
    return (
      <main className="login-shell">
        <div className="empty-state">
          <Loader2 className="spin" size={32} />
          <span>Opening POS</span>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <main className="pos-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Saniwa POS</p>
          <h1>Showroom counter</h1>
        </div>
        <button className="icon-button" type="button" title="Sign out" onClick={logout}>
          <LogOut size={20} />
        </button>
      </header>

      <div className="workspace">
        <div className="left-stack">
          <Scanner onScan={fetchItem} disabled={itemLoading} />
          <ItemResult item={item} loading={itemLoading} error={itemError} onAdd={addToCart} />
        </div>

        <div className="right-stack">
          <CartPanel cart={cart} onQuantity={updateQuantity} onRemove={removeItem} />
          <CheckoutPanel
            cart={cart}
            customer={customer}
            setCustomer={(selectedCustomer) => {
              setCustomer(selectedCustomer);
              setQuote(null);
              setInvoiceResult(null);
            }}
            quote={quote}
            quoteLoading={quoteLoading}
            quoteError={quoteError}
            onQuote={refreshQuote}
            onSubmitInvoice={submitInvoice}
            invoiceLoading={invoiceLoading}
            invoiceResult={invoiceResult}
            onPrintReceipt={printReceipt}
            onStartNewSale={startNewSale}
            onOpenSqlInvoice={openSqlInvoice}
          />
        </div>
      </div>
    </main>
  );
}
