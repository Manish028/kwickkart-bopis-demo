const { useState, useEffect, useRef } = React;

const C = {
  navy: "#1F4E79", blue: "#2E75B6", lblue: "#D6E4F0", green: "#1E7145",
  lgreen: "#D5E8D4", orange: "#C55A11", lorange: "#FCE4D6", purple: "#7030A0",
  lpurple: "#EAD9F3", red: "#C00000", lred: "#F8D7DA", grey: "#595959",
  lgrey: "#F5F5F5", gold: "#C9A227", teal: "#006B6B", white: "#FFFFFF",
};

const products = [
  { id: 1, name: "Samsung 65\" QLED 4K TV", sku: "SAM-Q65-2024", price: 89999, category: "Electronics", stock: { Koramangala: 2, Indiranagar: 0, Whitefield: 3, "HSR Layout": 1 }, image: "📺", rating: 4.7 },
  { id: 2, name: "OnePlus Nord 4 5G", sku: "OP-N4-128", price: 29999, category: "Smartphones", stock: { Koramangala: 5, Indiranagar: 3, Whitefield: 0, "HSR Layout": 2 }, image: "📱", rating: 4.5 },
  { id: 3, name: "LG 1.5T Dual Inverter AC", sku: "LG-15T-DI", price: 45999, category: "Appliances", stock: { Koramangala: 1, Indiranagar: 2, Whitefield: 1, "HSR Layout": 0 }, image: "❄️", rating: 4.6 },
  { id: 4, name: "Sony WH-1000XM5 Headphones", sku: "SONY-WH5", price: 26990, category: "Audio", stock: { Koramangala: 4, Indiranagar: 1, Whitefield: 2, "HSR Layout": 3 }, image: "🎧", rating: 4.8 },
  { id: 5, name: "Dell XPS 15 Laptop", sku: "DELL-XPS15", price: 134999, category: "Laptops", stock: { Koramangala: 0, Indiranagar: 2, Whitefield: 1, "HSR Layout": 0 }, image: "💻", rating: 4.6 },
  { id: 6, name: "Dyson V15 Vacuum Cleaner", sku: "DYSON-V15", price: 54900, category: "Home", stock: { Koramangala: 2, Indiranagar: 0, Whitefield: 2, "HSR Layout": 1 }, image: "🌀", rating: 4.4 },
];

const stores = ["Koramangala", "Indiranagar", "Whitefield", "HSR Layout"];

const chatSuggestions = [
  "Is the Samsung TV available today?",
  "Show me laptops I can pick up in Whitefield",
  "What's the OOS rate for appliances?",
  "Which store has OnePlus Nord 4 in stock?",
];

const pickTasks = [
  { id: "KK-88741", product: "Samsung 65\" QLED TV", sku: "SAM-Q65-2024", bin: "B3-R4-S12", sla: 14, weight: 32, store: "Koramangala", status: "urgent", checks: ["Check HDMI ports", "Verify remote & stand screws", "Photograph before packing"] },
  { id: "KK-88602", product: "OnePlus Nord 4 5G", sku: "OP-N4-128", bin: "A1-R2-S07", sla: 47, weight: 0.2, store: "Koramangala", status: "ok", checks: ["Check seal is intact", "Verify IMEI sticker", "Include charger in box"] },
  { id: "KK-88589", product: "Sony WH-1000XM5", sku: "SONY-WH5", bin: "A2-R1-S03", sla: 62, weight: 0.25, store: "Koramangala", status: "ok", checks: ["Check ear cushions for defects", "Verify USB-C cable included", "Test power on"] },
  { id: "KK-88510", product: "LG 1.5T Dual Inverter AC", sku: "LG-15T-DI", bin: "C1-R3-S01", sla: 8, weight: 14, store: "Koramangala", status: "critical", checks: ["Check compressor unit", "Verify installation kit", "Photograph serial number"] },
];

const kpiData = [
  { label: "Avg Pickup Wait", before: "35 min", after: "17 min", improvement: "−51%", color: C.green },
  { label: "OOS Cancellations", before: "12%", after: "4%", improvement: "−67%", color: C.blue },
  { label: "CSAT Score", before: "3.1/5", after: "4.3/5", improvement: "+38%", color: C.purple },
  { label: "SLA Breach Rate", before: "18%", after: "5%", improvement: "−72%", color: C.orange },
  { label: "Fraud Rate", before: "3%", after: "0.4%", improvement: "−87%", color: C.red },
  { label: "Cross-sell/Visit", before: "₹0", after: "₹180", improvement: "New stream", color: C.gold },
];

function Badge({ color, text, bg }) {
  return (
    <span style={{ background: bg || color + "22", color, border: `1px solid ${color}`, borderRadius: 4, padding: "1px 7px", fontSize: 11, fontWeight: 700 }}>
      {text}
    </span>
  );
}

function StockBadge({ qty }) {
  if (qty === 0) return <Badge color={C.red} text="Out of Stock" />;
  if (qty === 1) return <Badge color={C.orange} text={`Low Stock (${qty})`} />;
  return <Badge color={C.green} text={`In Stock (${qty})`} />;
}

function ConfidenceBadge({ qty }) {
  if (qty === 0) return <Badge color={C.red} text="Low Confidence" />;
  if (qty <= 1) return <Badge color={C.orange} text="Medium Confidence" />;
  return <Badge color={C.green} text="High Confidence" />;
}

// ── PROTOTYPE 1: BOPIS Shopping Assistant ────────────────────────────────────
function ShoppingAssistant({ onSelectProduct }) {
  const [query, setQuery] = useState("");
  const [selectedStore, setSelectedStore] = useState("Koramangala");
  const [chat, setChat] = useState([
    { role: "assistant", text: "Hi! I'm KwickKart's BOPIS assistant. Ask me about product availability, pickup times, or store info — I check live inventory before answering! 🛒" }
  ]);
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [chat]);

  const getAIResponse = (q) => {
    const ql = q.toLowerCase();
    const matchedProduct = products.find(p =>
      p.name.toLowerCase().includes(ql.split(" ").find(w => w.length > 4) || "") ||
      p.category.toLowerCase().includes(ql)
    );

    if (ql.includes("available") || ql.includes("stock") || ql.includes("pickup")) {
      if (matchedProduct) {
        const qty = matchedProduct.stock[selectedStore];
        if (qty > 0) {
          return {
            text: `✅ Great news! **${matchedProduct.name}** is available at **${selectedStore}** — ${qty} unit${qty > 1 ? "s" : ""} in stock. Ready for pickup in ~90 minutes (store open until 9 PM). Would you like to add it to your BOPIS cart?`,
            product: matchedProduct, action: "add_cart"
          };
        } else {
          const altStore = stores.find(s => s !== selectedStore && matchedProduct.stock[s] > 0);
          return {
            text: `⚠️ **${matchedProduct.name}** is currently out of stock at ${selectedStore}. ${altStore ? `However, it's available at our **${altStore}** store (${matchedProduct.stock[altStore]} units). Would you like to switch stores?` : "We can notify you when stock is replenished. Want to set up an alert?"}`,
            product: matchedProduct, action: altStore ? "switch_store" : "alert"
          };
        }
      }
    }

    if (ql.includes("laptop")) {
      const laptops = products.filter(p => p.category === "Laptops");
      return { text: `Here are laptops available at ${selectedStore}: ${laptops.map(l => `**${l.name}** (${l.stock[selectedStore] > 0 ? `${l.stock[selectedStore]} in stock` : "OOS"})`).join(", ")}. Want to pick up any of them today?`, products: laptops };
    }

    if (ql.includes("wait") || ql.includes("time")) {
      return { text: "Current estimated pickup wait at **Koramangala**: ~17 minutes ⚡ (AI-optimised BDC queue active). Your order will be ready by the time you arrive if you order now!" };
    }

    if (ql.includes("otp") || ql.includes("collect")) {
      return { text: "When your order is ready, you'll receive an OTP via WhatsApp 📱 Show it at the BOPIS counter — the associate will scan it and hand over your item. No paperwork, no wait queue. The OTP is valid for 3 days." };
    }

    return { text: `I checked our live inventory for "${q}". For the best results, try asking about specific products or saying "Is [product] available at [store]?" — I have real-time stock data for all 200 KwickKart stores.` };
  };

  const sendMessage = (msg) => {
    const m = msg || query;
    if (!m.trim()) return;
    setChat(prev => [...prev, { role: "user", text: m }]);
    setQuery("");
    setLoading(true);
    setTimeout(() => {
      const resp = getAIResponse(m);
      setChat(prev => [...prev, { role: "assistant", ...resp }]);
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{ display: "flex", gap: 16, height: "100%" }}>
      {/* Product Grid */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>Store:</span>
          <select value={selectedStore} onChange={e => setSelectedStore(e.target.value)}
            style={{ border: `1px solid ${C.blue}`, borderRadius: 6, padding: "4px 10px", fontSize: 13, color: C.navy, fontWeight: 600 }}>
            {stores.map(s => <option key={s}>{s}</option>)}
          </select>
          <Badge color={C.green} text="● Live Inventory" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {products.map(p => {
            const qty = p.stock[selectedStore];
            const inCart = cart.find(c => c.id === p.id);
            return (
              <div key={p.id} style={{ background: qty === 0 ? "#fafafa" : C.white, border: `1.5px solid ${qty === 0 ? "#ddd" : C.lblue}`, borderRadius: 10, padding: 12, cursor: "pointer", opacity: qty === 0 ? 0.7 : 1 }}
                onClick={() => qty > 0 && onSelectProduct(p, selectedStore)}>
                <div style={{ fontSize: 28, textAlign: "center", marginBottom: 4 }}>{p.image}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 3, lineHeight: 1.3 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: C.grey, marginBottom: 6 }}>{p.category}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, color: C.navy, fontSize: 13 }}>₹{p.price.toLocaleString()}</span>
                  <span style={{ fontSize: 10, color: C.gold }}>★ {p.rating}</span>
                </div>
                <div style={{ marginBottom: 6 }}><StockBadge qty={qty} /></div>
                <div style={{ marginBottom: 8 }}><ConfidenceBadge qty={qty} /></div>
                {qty > 0 && (
                  <div style={{ fontSize: 10, color: C.teal, fontWeight: 600 }}>⏱ Ready in ~90 min · No delivery fee</div>
                )}
                {qty > 0 && (
                  <button onClick={e => { e.stopPropagation(); setCart(prev => inCart ? prev : [...prev, p]); }}
                    style={{ marginTop: 8, width: "100%", background: inCart ? C.lgreen : C.blue, color: inCart ? C.green : C.white, border: "none", borderRadius: 6, padding: "6px 0", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                    {inCart ? "✓ Added to BOPIS Cart" : "+ BOPIS Pickup"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {cart.length > 0 && (
          <div style={{ marginTop: 12, background: C.lgreen, border: `1.5px solid ${C.green}`, borderRadius: 10, padding: 12 }}>
            <div style={{ fontWeight: 700, color: C.green, marginBottom: 6, fontSize: 13 }}>🛒 BOPIS Cart ({cart.length} item{cart.length > 1 ? "s" : ""})</div>
            {cart.map(item => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                <span>{item.image} {item.name}</span>
                <span style={{ fontWeight: 600 }}>₹{item.price.toLocaleString()}</span>
              </div>
            ))}
            <div style={{ borderTop: `1px solid ${C.green}`, paddingTop: 6, marginTop: 6, display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
              <span>Total</span>
              <span>₹{cart.reduce((a, b) => a + b.price, 0).toLocaleString()}</span>
            </div>
            <div style={{ fontSize: 11, color: C.green, marginTop: 4, fontWeight: 600 }}>✓ Zero delivery fee · OTP pickup at {selectedStore}</div>
          </div>
        )}
      </div>

      {/* Chat Panel */}
      <div style={{ width: 320, display: "flex", flexDirection: "column", border: `1.5px solid ${C.lblue}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ background: C.navy, padding: "10px 14px", color: C.white }}>
          <div style={{ fontWeight: 700, fontSize: 13 }}>🤖 BOPIS AI Assistant</div>
          <div style={{ fontSize: 10, opacity: 0.8 }}>Powered by Claude 3.5 Sonnet + RAG</div>
        </div>
        <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8, background: C.lgrey, minHeight: 200 }}>
          {chat.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{
                background: m.role === "user" ? C.blue : C.white,
                color: m.role === "user" ? C.white : C.navy,
                borderRadius: m.role === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                padding: "8px 12px", maxWidth: "85%", fontSize: 12, lineHeight: 1.5,
                boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
              }}>
                {m.text.split("**").map((t, ti) => ti % 2 === 1 ? <strong key={ti}>{t}</strong> : t)}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ background: C.white, borderRadius: 10, padding: "6px 12px", fontSize: 12, color: C.grey }}>
                ⏳ Checking live inventory...
              </div>
            </div>
          )}
        </div>
        <div style={{ padding: 8, background: C.white, borderTop: `1px solid ${C.lblue}` }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
            {chatSuggestions.map(s => (
              <button key={s} onClick={() => sendMessage(s)}
                style={{ background: C.lblue, color: C.navy, border: "none", borderRadius: 10, padding: "2px 8px", fontSize: 10, cursor: "pointer" }}>
                {s}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <input value={query} onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
              placeholder="Ask about availability..."
              style={{ flex: 1, border: `1px solid ${C.lblue}`, borderRadius: 8, padding: "6px 10px", fontSize: 12 }} />
            <button onClick={() => sendMessage()}
              style={{ background: C.blue, color: C.white, border: "none", borderRadius: 8, padding: "6px 12px", fontWeight: 700, cursor: "pointer" }}>
              ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── PROTOTYPE 2: BDC AI Dashboard ────────────────────────────────────────────
function BDCDashboard() {
  const [tasks, setTasks] = useState(pickTasks.map(t => ({ ...t, elapsed: 0 })));
  const [selected, setSelected] = useState(pickTasks[0]);
  const [exception, setException] = useState(null);
  const [notifSent, setNotifSent] = useState({});
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTasks(prev => prev.map(t => ({ ...t, sla: Math.max(0, t.sla - 1) })));
      setTick(t => t + 1);
    }, 30000); // 30s real = 1 min sim
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (sla, status) => {
    if (status === "critical" || sla <= 10) return C.red;
    if (status === "urgent" || sla <= 20) return C.orange;
    return C.green;
  };

  const markReady = (taskId) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: "done" } : t));
    if (selected.id === taskId) setSelected(prev => ({ ...prev, status: "done" }));
  };

  const logException = (type) => {
    const msgs = {
      OOS: `Hi [Customer Name], we're sorry — your order ${selected.id} is temporarily out of stock. We're arranging a transfer from a nearby store and will update you within 2 hours. Full refund also available — reply REFUND.`,
      Damaged: `Hi [Customer Name], we noticed an issue with your ${selected.product} during our quality check. We're arranging a replacement. No action needed — we'll notify you once it's ready.`,
      "Wrong Item": `Hi [Customer Name], there was a pick error on order ${selected.id}. Our team is locating the correct item now. ETA: 20 minutes. We apologise for the inconvenience.`,
      "Missing Accessory": `Hi [Customer Name], your ${selected.product} is ready but we're confirming the accessory bundle. We'll have it complete within 15 minutes — no need to wait at the counter yet!`
    };
    setException({ type, msg: msgs[type] });
  };

  const sendNotif = (taskId) => {
    setNotifSent(prev => ({ ...prev, [taskId]: true }));
    setException(null);
  };

  const sortedTasks = [...tasks].sort((a, b) => a.sla - b.sla);

  return (
    <div style={{ display: "flex", gap: 14, height: "100%" }}>
      {/* Task Queue */}
      <div style={{ width: 240 }}>
        <div style={{ background: C.navy, borderRadius: 8, padding: "8px 12px", marginBottom: 10, color: C.white }}>
          <div style={{ fontWeight: 700, fontSize: 13 }}>Koramangala Store</div>
          <div style={{ fontSize: 11, opacity: 0.8 }}>{tasks.filter(t => t.status !== "done").length} active · {tasks.filter(t => t.sla <= 20 && t.status !== "done").length} urgent</div>
        </div>
        {sortedTasks.map(task => {
          const sc = getStatusColor(task.sla, task.status);
          const isSelected = selected.id === task.id;
          return (
            <div key={task.id} onClick={() => setSelected(task)}
              style={{ border: `2px solid ${isSelected ? sc : "#ddd"}`, borderRadius: 8, padding: "8px 10px", marginBottom: 8, cursor: "pointer", background: task.status === "done" ? "#f0fff4" : isSelected ? sc + "11" : C.white }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: C.navy }}>{task.id}</span>
                {task.status === "done"
                  ? <Badge color={C.green} text="✓ READY" />
                  : <span style={{ background: sc, color: C.white, borderRadius: 4, padding: "1px 6px", fontSize: 10, fontWeight: 700 }}>
                      {task.sla} min {task.sla <= 10 ? "⚠️" : ""}
                    </span>}
              </div>
              <div style={{ fontSize: 11, color: C.grey, lineHeight: 1.3 }}>{task.product.substring(0, 30)}{task.product.length > 30 ? "…" : ""}</div>
              {notifSent[task.id] && <div style={{ fontSize: 10, color: C.blue, marginTop: 3 }}>📱 Notified</div>}
            </div>
          );
        })}
      </div>

      {/* AI Pick Brief */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {selected && (
          <>
            <div style={{ background: getStatusColor(selected.sla, selected.status), borderRadius: 10, padding: "12px 16px", marginBottom: 12, color: C.white }}>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 2 }}>{selected.id} — {selected.product}</div>
              <div style={{ fontSize: 12, opacity: 0.9 }}>SKU: {selected.sku} · Weight: {selected.weight}kg · SLA: {selected.sla} min remaining</div>
            </div>

            <div style={{ background: C.white, border: `1.5px solid ${C.lblue}`, borderRadius: 10, padding: 14, marginBottom: 12 }}>
              <div style={{ fontWeight: 700, color: C.navy, fontSize: 13, marginBottom: 10 }}>🤖 AI Pick Brief</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <div style={{ background: C.navy, color: C.white, borderRadius: 8, padding: "10px 14px", textAlign: "center", minWidth: 80 }}>
                  <div style={{ fontSize: 10, opacity: 0.8 }}>Location</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{selected.bin}</div>
                </div>
                <div style={{ background: C.lorange, borderRadius: 8, padding: "10px 14px", flex: 1 }}>
                  <div style={{ fontSize: 11, color: C.orange, fontWeight: 700, marginBottom: 4 }}>Navigation</div>
                  <div style={{ fontSize: 12, color: C.grey }}>Bay {selected.bin.split("-")[0]} → Row {selected.bin.split("-")[1]} → Shelf {selected.bin.split("-")[2]}</div>
                  {selected.weight >= 10 && <div style={{ fontSize: 11, color: C.red, fontWeight: 700, marginTop: 4 }}>⚠ Use trolley ({selected.weight}kg)</div>}
                </div>
              </div>

              <div style={{ fontWeight: 700, fontSize: 12, color: C.navy, marginBottom: 6 }}>Quality Checklist:</div>
              {selected.checks.map((check, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <input type="checkbox" style={{ accentColor: C.green, width: 14, height: 14 }} />
                  <span style={{ fontSize: 12, color: C.grey }}>{check}</span>
                </div>
              ))}

              <div style={{ marginTop: 10, background: C.lgrey, borderRadius: 8, padding: 10, fontSize: 11, color: C.grey }}>
                📸 <strong>Always photograph before packing.</strong> Submit to exception log if any defect found.
              </div>
            </div>

            {selected.status !== "done" && (
              <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                <button onClick={() => markReady(selected.id)}
                  style={{ flex: 1, minWidth: 140, background: C.green, color: C.white, border: "none", borderRadius: 8, padding: "10px 0", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                  ✓ Mark Ready
                </button>
                {["OOS", "Damaged", "Wrong Item", "Missing Accessory"].map(type => (
                  <button key={type} onClick={() => logException(type)}
                    style={{ background: C.lred, color: C.red, border: `1px solid ${C.red}`, borderRadius: 8, padding: "8px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                    ⚠ {type}
                  </button>
                ))}
              </div>
            )}

            {selected.status === "done" && (
              <div style={{ background: C.lgreen, border: `2px solid ${C.green}`, borderRadius: 10, padding: 14, textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>✅</div>
                <div style={{ fontWeight: 700, color: C.green, fontSize: 14 }}>Order Ready for Customer Pickup</div>
                <div style={{ fontSize: 12, color: C.grey, marginTop: 4 }}>OTP dispatched via WhatsApp · Customer notified</div>
              </div>
            )}

            {exception && (
              <div style={{ background: C.lred, border: `1.5px solid ${C.red}`, borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700, color: C.red, marginBottom: 8, fontSize: 13 }}>🤖 AI Exception Resolution — {exception.type}</div>
                <div style={{ background: C.white, borderRadius: 8, padding: 10, fontSize: 12, color: C.grey, lineHeight: 1.6, marginBottom: 10 }}>
                  <strong>Suggested customer message:</strong><br />{exception.msg}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => sendNotif(selected.id)}
                    style={{ flex: 1, background: C.blue, color: C.white, border: "none", borderRadius: 8, padding: "8px 0", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
                    📱 Send via WhatsApp
                  </button>
                  <button onClick={() => setException(null)}
                    style={{ background: C.lgrey, color: C.grey, border: "none", borderRadius: 8, padding: "8px 12px", cursor: "pointer" }}>
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── KPI DASHBOARD ─────────────────────────────────────────────────────────────
function KPIDashboard() {
  const [view, setView] = useState("before");

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["before", "after", "compare"].map(v => (
          <button key={v} onClick={() => setView(v)}
            style={{ flex: 1, background: view === v ? C.navy : C.lgrey, color: view === v ? C.white : C.grey, border: "none", borderRadius: 8, padding: "8px 0", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
            {v === "before" ? "Before AI" : v === "after" ? "After AI" : "Compare"}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {kpiData.map(kpi => (
          <div key={kpi.label} style={{ background: C.white, border: `1.5px solid ${kpi.color}22`, borderRadius: 12, padding: 14, textAlign: "center" }}>
            <div style={{ fontSize: 11, color: C.grey, marginBottom: 8, fontWeight: 600 }}>{kpi.label}</div>
            {view === "before" && <div style={{ fontSize: 24, fontWeight: 700, color: C.red }}>{kpi.before}</div>}
            {view === "after" && <div style={{ fontSize: 24, fontWeight: 700, color: kpi.color }}>{kpi.after}</div>}
            {view === "compare" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-around", marginBottom: 6 }}>
                  <span style={{ fontSize: 14, color: C.red, fontWeight: 700 }}>{kpi.before}</span>
                  <span style={{ fontSize: 18 }}>→</span>
                  <span style={{ fontSize: 14, color: kpi.color, fontWeight: 700 }}>{kpi.after}</span>
                </div>
                <Badge color={kpi.color} text={kpi.improvement} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 16, background: C.lblue, border: `1.5px solid ${C.blue}`, borderRadius: 12, padding: 14 }}>
        <div style={{ fontWeight: 700, color: C.navy, fontSize: 13, marginBottom: 8 }}>💰 Year 1 Financial Impact</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
          {[["AI Investment", "₹5.8 Cr", C.orange], ["Net Benefit", "₹18.7 Cr", C.green], ["ROI", "222%", C.purple], ["Break-even", "Month 5", C.blue]].map(([l, v, col]) => (
            <div key={l} style={{ background: C.white, borderRadius: 8, padding: 10, textAlign: "center" }}>
              <div style={{ fontSize: 10, color: C.grey, marginBottom: 4 }}>{l}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: col }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── PRODUCT DETAIL MODAL ──────────────────────────────────────────────────────
function ProductModal({ product, store, onClose }) {
  const [otp] = useState(Math.floor(100000 + Math.random() * 900000).toString());
  const [step, setStep] = useState(0);
  const steps = ["Availability Check", "Order Confirmed", "Pickup Ready", "OTP Sent"];

  useEffect(() => {
    if (step < 3) {
      const t = setTimeout(() => setStep(s => s + 1), 1200);
      return () => clearTimeout(t);
    }
  }, [step]);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div style={{ background: C.white, borderRadius: 16, padding: 24, width: 380, maxWidth: "90vw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 28 }}>{product.image}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.navy, marginTop: 4 }}>{product.name}</div>
            <div style={{ fontSize: 13, color: C.grey }}>{store} · ₹{product.price.toLocaleString()}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: C.grey }}>✕</button>
        </div>

        <div style={{ marginBottom: 16 }}>
          {steps.map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700,
                background: i <= step ? C.green : C.lgrey, color: i <= step ? C.white : C.grey }}>
                {i < step ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: 13, color: i <= step ? C.navy : C.grey, fontWeight: i <= step ? 600 : 400 }}>{s}</span>
              {i === step && step < 3 && <span style={{ fontSize: 11, color: C.blue }}>⏳ processing…</span>}
            </div>
          ))}
        </div>

        {step >= 3 && (
          <div style={{ background: C.lgreen, border: `1.5px solid ${C.green}`, borderRadius: 10, padding: 14, textAlign: "center" }}>
            <div style={{ fontSize: 11, color: C.grey, marginBottom: 4 }}>Your pickup OTP</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: C.navy, letterSpacing: 6, marginBottom: 4 }}>{otp}</div>
            <div style={{ fontSize: 11, color: C.green, fontWeight: 600 }}>Valid 3 days · Show at BOPIS counter · {store}, 10AM–9PM</div>
            <div style={{ marginTop: 10, fontSize: 12, color: C.grey }}>📱 Also sent via WhatsApp · ✉️ Email confirmation sent</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
function App() {
  const [tab, setTab] = useState("assistant");
  const [modal, setModal] = useState(null);

  const tabs = [
    { id: "assistant", label: "🛒 Shopping Assistant", desc: "Prototype 1" },
    { id: "bdc", label: "📦 BDC Dashboard", desc: "Prototype 2" },
    { id: "kpi", label: "📊 KPI Dashboard", desc: "Analytics" },
  ];

  return (
    <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", background: "#f0f4f8", minHeight: "100vh", padding: 12 }}>
      {/* Header */}
      <div style={{ background: C.navy, borderRadius: 12, padding: "14px 20px", marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ color: C.white, fontSize: 18, fontWeight: 700 }}>KwickKart BOPIS AI</div>
          <div style={{ color: "#90CAF9", fontSize: 11, marginTop: 2 }}>Interactive Prototype Demo · Claude 3.5 Sonnet + RAG + Agentic AI</div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <Badge color={C.gold} text="● Live Sim" bg={C.gold + "33"} />
          <Badge color={C.green} text="222% ROI" bg={C.green + "33"} />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ flex: 1, background: tab === t.id ? C.white : "transparent", border: tab === t.id ? `2px solid ${C.blue}` : "2px solid transparent",
              borderRadius: 10, padding: "10px 0", cursor: "pointer", textAlign: "center" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: tab === t.id ? C.navy : C.grey }}>{t.label}</div>
            <div style={{ fontSize: 10, color: C.blue }}>{t.desc}</div>
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ background: C.white, borderRadius: 12, padding: 16, minHeight: 500 }}>
        {tab === "assistant" && (
          <ShoppingAssistant onSelectProduct={(p, store) => setModal({ product: p, store })} />
        )}
        {tab === "bdc" && <BDCDashboard />}
        {tab === "kpi" && <KPIDashboard />}
      </div>

      {modal && <ProductModal product={modal.product} store={modal.store} onClose={() => setModal(null)} />}

      <div style={{ textAlign: "center", marginTop: 10, fontSize: 10, color: C.grey }}>
        KwickKart BOPIS AI Demo · Part I — Prototyping & Validation · Prepared by Manish Kumar Dewangan
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
