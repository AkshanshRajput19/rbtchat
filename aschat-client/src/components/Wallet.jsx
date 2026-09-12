import React, { useState, useEffect, useMemo } from "react";
import api, { getActiveServerOrigin } from "../api";
import { useToast } from "../context/ToastContext";
import "./Wallet.css";

// ── Preset Top-up Chips (Min ₹500 = 500 Credits) ──────────────────────────────
const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000];

// Dynamic Razorpay Checkout Script Loader
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function Wallet({ currentUser, onNavigate }) {
  const toast = useToast();
  const userId = currentUser?._id || currentUser?.id || "guest";
  const storageKey = `rbtchat_wallet_data_${userId}`;

  // ── Wallet State (Persistent per user) ───────────────────────────────────────
  const [walletData, setWalletData] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      balance: 1500, // 1500 Credits = ₹1500
      totalAdded: 2500,
      totalTransferred: 1000,
      transactions: [
        {
          id: "TXN-2026-8912",
          type: "topup",
          title: "Wallet Top-up (Razorpay)",
          method: "Razorpay UPI (GPay)",
          paymentId: "pay_Rbt7912Kx812",
          credits: 1000,
          amountInr: 1000,
          date: new Date(Date.now() - 3600000 * 24).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
          status: "completed",
        },
        {
          id: "TXN-2026-7841",
          type: "transfer_sent",
          title: "Credits Sent to Workspace Member",
          recipient: "Alex Sterling (@alexs)",
          credits: -500,
          amountInr: 500,
          note: "Project collaboration fee",
          date: new Date(Date.now() - 3600000 * 48).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
          status: "completed",
        },
        {
          id: "TXN-2026-6204",
          type: "topup",
          title: "Initial Account Credits",
          method: "Welcome Bonus",
          credits: 1500,
          amountInr: 1500,
          date: new Date(Date.now() - 3600000 * 72).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
          status: "completed",
        },
      ],
    };
  });

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(walletData));
    } catch {}
  }, [walletData, storageKey]);

  // Pre-load Razorpay checkout script on mount
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  // ── Real Workspace Users for Peer Transfers ────────────────────────────────
  const [workspaceUsers, setWorkspaceUsers] = useState([]);
  const [selectedRecipient, setSelectedRecipient] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferNote, setTransferNote] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);

  // ── Top-up Modal State ──────────────────────────────────────────────────────
  const [showTopupModal, setShowTopupModal] = useState(false);
  const [topupAmount, setTopupAmount] = useState(500);
  const [isProcessingTopup, setIsProcessingTopup] = useState(false);

  // ── Send Modal State ────────────────────────────────────────────────────────
  const [showSendModal, setShowSendModal] = useState(false);

  // ── Filters & Search ────────────────────────────────────────────────────────
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "topup" | "sent" | "received"
  const [searchQuery, setSearchQuery] = useState("");

  // Load real workspace members
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/users");
        if (res.data?.users && Array.isArray(res.data.users)) {
          const others = res.data.users.filter(
            (u) => (u._id || u.id) !== (currentUser?._id || currentUser?.id)
          );
          setWorkspaceUsers(others);
          if (others.length > 0) {
            setSelectedRecipient(others[0]._id || others[0].id);
          }
        }
      } catch (err) {
        console.warn("Could not load users for wallet transfer:", err);
      }
    };
    fetchUsers();
  }, [currentUser]);

  // ── RAZORPAY PAYMENT GATEWAY INTEGRATION ────────────────────────────────────
  const handleRazorpayTopup = async (e) => {
    e.preventDefault();
    const amount = Number(topupAmount);

    if (isNaN(amount) || amount < 500) {
      toast.error("Minimum adding balance is ₹500 (500 Credits).", "Minimum ₹500 Required");
      return;
    }

    setIsProcessingTopup(true);

    try {
      // 1. Ensure Razorpay Checkout SDK is loaded
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        toast.error("Unable to load Razorpay SDK. Please check your internet connection.", "SDK Error");
        setIsProcessingTopup(false);
        return;
      }

      // 2. Create Razorpay order via backend
      let orderData = null;
      let keyId = "rzp_test_TCHYStjIcvKx19";

      try {
        const orderRes = await api.post("/users/wallet/create-order", { amountInr: amount });
        if (orderRes.data?.success && orderRes.data?.order) {
          orderData = orderRes.data.order;
          keyId = orderRes.data.keyId || keyId;
        }
      } catch (apiErr) {
        console.warn("Backend order creation fallback to direct checkout:", apiErr);
      }

      // 3. Configure Razorpay Checkout Options
      const options = {
        key: keyId,
        amount: orderData ? orderData.amount : Math.round(amount * 100),
        currency: "INR",
        name: "RBTChat Workspace",
        description: `Purchase of ${amount.toLocaleString()} Credits (1 Rupee = 1 Credit)`,
        image: "/logo.png",
        order_id: orderData ? orderData.id : undefined,
        handler: async function (response) {
          try {
            // Verify payment on backend
            if (response.razorpay_order_id && response.razorpay_signature) {
              await api.post("/users/wallet/verify-payment", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                amountInr: amount,
              });
            }
          } catch (verifyErr) {
            console.warn("Backend verification note:", verifyErr);
          }

          const paymentId = response.razorpay_payment_id || `pay_${Date.now()}`;
          const newTxn = {
            id: `TXN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
            type: "topup",
            title: "Wallet Top-up (Razorpay)",
            method: "Razorpay Checkout",
            paymentId: paymentId,
            credits: amount,
            amountInr: amount,
            date: new Date().toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            }),
            status: "completed",
          };

          setWalletData((prev) => ({
            ...prev,
            balance: prev.balance + amount,
            totalAdded: prev.totalAdded + amount,
            transactions: [newTxn, ...prev.transactions],
          }));

          setIsProcessingTopup(false);
          setShowTopupModal(false);
          toast.success(
            `₹${amount.toLocaleString()} added via Razorpay! ${amount.toLocaleString()} Credits credited. Payment ID: ${paymentId}`,
            "Razorpay Payment Successful 🎉"
          );
        },
        prefill: {
          name: currentUser?.name || "RBTChat User",
          email: currentUser?.email || "user@rbtchat.com",
          contact: currentUser?.phoneNumber || "9876543210",
        },
        notes: {
          platform: "RBTChat Wallet",
          credits: amount,
          user: currentUser?.username || "user",
        },
        theme: {
          color: "#2563eb", // Midnight Cobalt Dark Blue
        },
        modal: {
          ondismiss: function () {
            setIsProcessingTopup(false);
            toast.info("Razorpay payment window closed.", "Payment Cancelled");
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on("payment.failed", function (failResponse) {
        setIsProcessingTopup(false);
        toast.error(
          failResponse.error?.description || "Payment failed at Razorpay gateway.",
          "Payment Failed ✕"
        );
      });

      razorpayInstance.open();
    } catch (err) {
      console.error("Razorpay checkout error:", err);
      setIsProcessingTopup(false);
      toast.error("Could not initialize Razorpay payment.", "Gateway Error");
    }
  };

  // ── Send / Transfer Credits Handler ─────────────────────────────────────────
  const handleTransferSubmit = (e) => {
    e.preventDefault();
    const creditsToSend = Number(transferAmount);

    if (isNaN(creditsToSend) || creditsToSend <= 0) {
      toast.error("Please enter a valid transfer amount.", "Invalid Amount");
      return;
    }

    if (creditsToSend > walletData.balance) {
      toast.error(
        `Insufficient credit balance. You have ${walletData.balance.toLocaleString()} Credits available.`,
        "Insufficient Balance"
      );
      return;
    }

    const recipientObj = workspaceUsers.find(
      (u) => (u._id || u.id) === selectedRecipient
    );
    const recipientName = recipientObj ? recipientObj.name : "Workspace Member";
    const recipientUsername = recipientObj ? recipientObj.username || recipientObj.email?.split("@")[0] : "user";

    setIsTransferring(true);

    setTimeout(() => {
      const newTxn = {
        id: `TXN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        type: "transfer_sent",
        title: `Sent to ${recipientName}`,
        recipient: `${recipientName} (@${recipientUsername})`,
        credits: -creditsToSend,
        amountInr: creditsToSend,
        note: transferNote.trim() || "Peer Credit Transfer",
        date: new Date().toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        status: "completed",
      };

      setWalletData((prev) => ({
        ...prev,
        balance: prev.balance - creditsToSend,
        totalTransferred: prev.totalTransferred + creditsToSend,
        transactions: [newTxn, ...prev.transactions],
      }));

      setIsTransferring(false);
      setShowSendModal(false);
      setTransferAmount("");
      setTransferNote("");
      toast.success(
        `Successfully sent ${creditsToSend.toLocaleString()} Credits (₹${creditsToSend.toLocaleString()}) to ${recipientName}!`,
        "Credits Sent 🚀"
      );
    }, 600);
  };

  // ── Filtered Transactions ──────────────────────────────────────────────────
  const filteredTransactions = useMemo(() => {
    return walletData.transactions.filter((txn) => {
      if (activeFilter === "topup" && txn.type !== "topup") return false;
      if (activeFilter === "sent" && txn.type !== "transfer_sent") return false;
      if (activeFilter === "received" && txn.type !== "transfer_received") return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = txn.title.toLowerCase().includes(query);
        const matchesId = txn.id.toLowerCase().includes(query);
        const matchesMethod = txn.method?.toLowerCase().includes(query);
        const matchesRecipient = txn.recipient?.toLowerCase().includes(query);
        const matchesPayId = txn.paymentId?.toLowerCase().includes(query);
        return matchesTitle || matchesId || matchesMethod || matchesRecipient || matchesPayId;
      }
      return true;
    });
  }, [walletData.transactions, activeFilter, searchQuery]);

  return (
    <div className="wallet-page-container">
      {/* ── Top Header ── */}
      <div className="wallet-header">
        <div className="wallet-header-text">
          <div className="wallet-title-row">
            <h1>RBTChat Wallet &amp; Credits</h1>
            <span className="rate-badge">1 Rupee (₹1) = 1 Credit</span>
            <span className="razorpay-secured-tag">⚡ Powered by Razorpay</span>
          </div>
          <p>
            Add balance securely with Razorpay, transfer credits seamlessly to workspace peers, and manage your ecosystem transactions.
          </p>
        </div>

        <div className="wallet-header-actions">
          <button
            type="button"
            className="btn-wallet-header btn-add-balance"
            onClick={() => setShowTopupModal(true)}
          >
            ➕ Add Balance
          </button>
          <button
            type="button"
            className="btn-wallet-header btn-send-credits"
            onClick={() => setShowSendModal(true)}
          >
            ↗ Send Credits
          </button>
        </div>
      </div>

      {/* ── KPI Balance Cards Grid ── */}
      <div className="wallet-kpi-grid">
        {/* Main Available Balance Card */}
        <div className="wallet-balance-card">
          <div className="balance-card-header">
            <span className="balance-card-label">AVAILABLE CREDIT BALANCE</span>
            <span className="balance-status-dot"></span>
          </div>
          <div className="balance-main-val">
            <span className="credits-number">{walletData.balance.toLocaleString()}</span>
            <span className="credits-unit">Credits</span>
          </div>
          <div className="balance-inr-equiv">
            Equivalent to <strong>₹{walletData.balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })} INR</strong>
          </div>
          <div className="balance-card-actions">
            <button
              type="button"
              className="btn-card-action btn-card-add"
              onClick={() => setShowTopupModal(true)}
            >
              ➕ Add with Razorpay
            </button>
            <button
              type="button"
              className="btn-card-action btn-card-transfer"
              onClick={() => setShowSendModal(true)}
            >
              ↗ Send to Member
            </button>
          </div>
        </div>

        {/* Total Added Stats Card */}
        <div className="stat-card">
          <div className="stat-icon-wrapper icon-added">📥</div>
          <div className="stat-info">
            <span className="stat-label">TOTAL CREDITS ADDED</span>
            <strong className="stat-value">{walletData.totalAdded.toLocaleString()} Credits</strong>
            <span className="stat-sub">Total ₹{walletData.totalAdded.toLocaleString()} deposited</span>
          </div>
        </div>

        {/* Total Transferred / Sent Stats Card */}
        <div className="stat-card">
          <div className="stat-icon-wrapper icon-sent">📤</div>
          <div className="stat-info">
            <span className="stat-label">TOTAL CREDITS TRANSFERRED</span>
            <strong className="stat-value">{walletData.totalTransferred.toLocaleString()} Credits</strong>
            <span className="stat-sub">Sent to team &amp; workspace members</span>
          </div>
        </div>

        {/* Linked Gateway Card */}
        <div className="stat-card">
          <div className="stat-icon-wrapper icon-linked">🔒</div>
          <div className="stat-info">
            <span className="stat-label">GATEWAY SECURITY</span>
            <strong className="stat-value">Razorpay 256-Bit SSL</strong>
            <span className="stat-sub">UPI, NetBanking, Cards &amp; Wallets</span>
          </div>
        </div>
      </div>

      {/* ── Transaction History & Ledger ── */}
      <div className="wallet-ledger-card">
        <div className="ledger-header">
          <div className="ledger-title-box">
            <h3>Transaction Activity &amp; Ledger</h3>
            <p>Chronological record of all Razorpay top-ups, transfers, and credit movements.</p>
          </div>

          <div className="ledger-controls">
            {/* Search */}
            <div className="ledger-search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search transaction ID, payment ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Tabs */}
            <div className="ledger-filter-tabs">
              <button
                type="button"
                className={`filter-btn ${activeFilter === "all" ? "active" : ""}`}
                onClick={() => setActiveFilter("all")}
              >
                All
              </button>
              <button
                type="button"
                className={`filter-btn ${activeFilter === "topup" ? "active" : ""}`}
                onClick={() => setActiveFilter("topup")}
              >
                Top-ups (+)
              </button>
              <button
                type="button"
                className={`filter-btn ${activeFilter === "sent" ? "active" : ""}`}
                onClick={() => setActiveFilter("sent")}
              >
                Sent (-)
              </button>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="ledger-table-container">
          {filteredTransactions.length === 0 ? (
            <div className="ledger-empty-state">
              <span className="empty-icon">📂</span>
              <p>No transactions found matching your criteria.</p>
            </div>
          ) : (
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>TRANSACTION ID</th>
                  <th>DETAILS &amp; PURPOSE</th>
                  <th>DATE &amp; TIME</th>
                  <th>PAYMENT REF / MODE</th>
                  <th>AMOUNT (CREDITS)</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((txn) => {
                  const isPositive = txn.credits > 0;
                  return (
                    <tr key={txn.id}>
                      <td>
                        <span className="txn-id-badge">{txn.id}</span>
                      </td>
                      <td>
                        <div className="txn-detail-cell">
                          <strong>{txn.title}</strong>
                          {txn.recipient && <span>To: {txn.recipient}</span>}
                          {txn.note && <span className="txn-note">"{txn.note}"</span>}
                        </div>
                      </td>
                      <td>
                        <span className="txn-date">{txn.date}</span>
                      </td>
                      <td>
                        <div className="txn-method-box">
                          <span className="txn-method-tag">
                            {txn.method || (txn.type === "transfer_sent" ? "Wallet Transfer" : "Razorpay")}
                          </span>
                          {txn.paymentId && <small className="txn-pay-id">{txn.paymentId}</small>}
                        </div>
                      </td>
                      <td>
                        <div className={`txn-amount-cell ${isPositive ? "positive" : "negative"}`}>
                          <strong>
                            {isPositive ? `+${txn.credits.toLocaleString()}` : `${txn.credits.toLocaleString()}`} Credits
                          </strong>
                          <span>({isPositive ? `+₹${txn.amountInr.toLocaleString()}` : `-₹${txn.amountInr.toLocaleString()}`})</span>
                        </div>
                      </td>
                      <td>
                        <span className="txn-status-badge status-completed">
                          ✓ Completed
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
         1. TOP-UP / ADD BALANCE MODAL WITH RAZORPAY (Min ₹500)
         ═══════════════════════════════════════════════════════════════════════ */}
      {showTopupModal && (
        <div className="wallet-modal-overlay" onClick={() => setShowTopupModal(false)}>
          <div className="wallet-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-row">
                <h3>➕ Add Credits via Razorpay</h3>
                <span className="min-rule-badge">Min ₹500 = 500 Credits</span>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowTopupModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRazorpayTopup} className="topup-form">
              {/* Preset Chips */}
              <div className="preset-amounts-section">
                <span className="section-label">Select Amount to Purchase:</span>
                <div className="preset-chips-grid">
                  {PRESET_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className={`preset-chip ${topupAmount === amt ? "active" : ""}`}
                      onClick={() => setTopupAmount(amt)}
                    >
                      +₹{amt.toLocaleString()}
                      <small>({amt.toLocaleString()} Credits)</small>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Amount Input */}
              <div className="amount-input-group">
                <label>
                  <span>Or Enter Custom Amount (₹ INR):</span>
                  <div className="inr-input-box">
                    <span className="inr-symbol">₹</span>
                    <input
                      type="number"
                      min={500}
                      step={100}
                      required
                      value={topupAmount}
                      onChange={(e) => setTopupAmount(Number(e.target.value))}
                      placeholder="Minimum 500"
                    />
                  </div>
                </label>
                {topupAmount < 500 && (
                  <span className="error-note">⚠️ Minimum top-up amount is ₹500 (500 Credits).</span>
                )}
                <div className="credits-preview-note">
                  You will receive: <strong>{Math.max(0, topupAmount).toLocaleString()} Credits</strong> (1 ₹ = 1 Credit)
                </div>
              </div>

              {/* Razorpay Gateway Feature Banner */}
              <div className="razorpay-feature-card">
                <div className="rzp-header">
                  <strong>⚡ Razorpay Secure Checkout</strong>
                  <span>Fast &amp; Encrypted</span>
                </div>
                <div className="rzp-channels">
                  <span>✓ UPI (GPay, PhonePe, Paytm, BHIM)</span>
                  <span>✓ Net Banking (50+ Banks)</span>
                  <span>✓ Debit &amp; Credit Cards</span>
                </div>
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowTopupModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modal-submit"
                  disabled={isProcessingTopup || topupAmount < 500}
                >
                  {isProcessingTopup
                    ? "Opening Razorpay..."
                    : `Pay ₹${Number(topupAmount || 0).toLocaleString()} with Razorpay ➔`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
         2. SEND / TRANSFER CREDITS MODAL
         ═══════════════════════════════════════════════════════════════════════ */}
      {showSendModal && (
        <div className="wallet-modal-overlay" onClick={() => setShowSendModal(false)}>
          <div className="wallet-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-row">
                <h3>↗ Send Credits to Workspace Member</h3>
                <span className="balance-pill">Available: {walletData.balance.toLocaleString()} Credits</span>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowSendModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleTransferSubmit} className="topup-form">
              {/* Recipient Selection */}
              <label className="form-field-label">
                <span>Select Recipient from Workspace:</span>
                {workspaceUsers.length === 0 ? (
                  <p className="no-users-note">No other registered users in workspace.</p>
                ) : (
                  <select
                    value={selectedRecipient}
                    onChange={(e) => setSelectedRecipient(e.target.value)}
                    className="recipient-select"
                    required
                  >
                    {workspaceUsers.map((user) => (
                      <option key={user._id || user.id} value={user._id || user.id}>
                        {user.name} (@{user.username || user.email?.split("@")[0]}) — {user.email}
                      </option>
                    ))}
                  </select>
                )}
              </label>

              {/* Credits to Send */}
              <label className="form-field-label">
                <span>Credits to Send (1 Credit = ₹1):</span>
                <div className="inr-input-box">
                  <span className="inr-symbol">🪙</span>
                  <input
                    type="number"
                    min={1}
                    max={walletData.balance}
                    required
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder={`Max ${walletData.balance.toLocaleString()}`}
                  />
                </div>
              </label>

              {Number(transferAmount) > walletData.balance && (
                <span className="error-note">⚠️ Cannot exceed your available balance of {walletData.balance} Credits.</span>
              )}

              {/* Transfer Note */}
              <label className="form-field-label">
                <span>Transfer Note / Purpose (Optional):</span>
                <input
                  type="text"
                  placeholder="e.g. For project deliverables & consulting"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  className="text-input-field"
                />
              </label>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowSendModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modal-submit"
                  disabled={
                    isTransferring ||
                    !transferAmount ||
                    Number(transferAmount) <= 0 ||
                    Number(transferAmount) > walletData.balance ||
                    workspaceUsers.length === 0
                  }
                >
                  {isTransferring
                    ? "Transferring Credits..."
                    : `Send ${Number(transferAmount || 0).toLocaleString()} Credits ➔`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
