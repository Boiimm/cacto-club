"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  category: string;
  subType?: string;
  material: string;
  price: number;
  images: string;
  description: string;
}

interface Order {
  orderId: string;
  date: string;
  customerName: string;
  phone: string;
  address: string;
  items: string;
  total: number;
  status: string;
}

interface AdminUser {
  username: string;
  password: string;
}

const SESSION_KEY = "cacto_admin_session_v1";

const splitMediaSources = (raw: string): string[] => {
  if (!raw) return [];
  return raw
    .split(/,(?=\s*(?:https?:|data:image\/))/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case "Delivered":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "Shipped":
      return "border-blue-200 bg-blue-50 text-blue-800";
    case "Cancelled":
      return "border-red-200 bg-red-50 text-red-700";
    default:
      return "border-amber-200 bg-amber-50 text-amber-800";
  }
};

export default function AdminDashboardPage() {
  const sheetUrl = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_URL || "";

  // Auth state
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Navigation & Data state
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "orders" | "admins">("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState("");
  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const prevOrdersCountRef = useRef<number | null>(null);

  // Search & Filter state
  const [productSearch, setProductSearch] = useState("");
  const [productCatFilter, setProductCatFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [showPasswords, setShowPasswords] = useState(false);

  // Product Form Modal
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState("Mugs");
  const [pSubType, setPSubType] = useState("");
  const [pMaterial, setPMaterial] = useState("Ceramic");
  const [pPrice, setPPrice] = useState("");
  const [pImages, setPImages] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);

  // New Admin Form
  const [newAdminUser, setNewAdminUser] = useState("");
  const [newAdminPass, setNewAdminPass] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const playOrderChime = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch {
      // Ignore audio autoplay blocks
    }
  };

  const parseNum = (val: unknown) => {
    if (typeof val === "number") return isNaN(val) ? 0 : val;
    const num = parseFloat(String(val || "0").replace(/[^0-9.]/g, ""));
    return isNaN(num) ? 0 : num;
  };

  const fetchAllFromSheets = useCallback(async () => {
    if (!sheetUrl) return;
    setSyncing(true);
    try {
      const res = await fetch(`${sheetUrl}?action=getAll&t=${Date.now()}`, {
        cache: "no-store",
      });
      const data = await res.json();

      const rawProducts = Array.isArray(data.products) ? data.products : [];
      setProducts(
        rawProducts.map((p: Record<string, unknown>, i: number) => ({
          id: String(p.id || p.ID || `PROD-${i + 1}`),
          name: String(p.name || p.Name || ""),
          category: String(p.category || p.Category || "Mugs"),
          subType: String(p.subType || p.subtype || ""),
          material: String(p.material || p.Material || ""),
          price: parseNum(p.price ?? p.Price),
          images: String(p.images || p.Images || p.image || p.Image || ""),
          description: String(p.description || p.Description || ""),
        }))
      );

      const rawOrders = Array.isArray(data.orders) ? data.orders : [];
      const mappedOrders: Order[] = rawOrders.map((o: Record<string, unknown>, i: number) => ({
        orderId: String(o.orderID || o.orderId || o["Order ID"] || o.id || `ORD-${i + 1}`),
        date: String(o.Date || o.date || ""),
        customerName: String(
          o.CustomerName || o.customerName || o["Customer Name"] || o.name || "-"
        ),
        phone: String(o.Phone || o.phone || "-"),
        address: String(o.Address || o.address || "-"),
        items: String(o.Item || o.items || o.Items || "-"),
        total: parseNum(o.Total ?? o.total),
        status: String(o.Status || o.status || "Processing"),
      }));

      if (
        prevOrdersCountRef.current !== null &&
        mappedOrders.length > prevOrdersCountRef.current
      ) {
        setNewOrderAlert(true);
        playOrderChime();
        notify(`New order received! Total orders: ${mappedOrders.length}`);
      }
      prevOrdersCountRef.current = mappedOrders.length;
      setOrders(mappedOrders);

      const rawAdmins = Array.isArray(data.admins) ? data.admins : [];
      setAdmins(
        rawAdmins.map((a: Record<string, unknown>) => ({
          username: String(a.username || a.Username || ""),
          password: String(a.password || a.Password || ""),
        }))
      );
    } catch {
      notify("Failed to sync with Google Sheets");
    } finally {
      setSyncing(false);
    }
  }, [sheetUrl]);

  useEffect(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    if (saved) setCurrentUser(saved);
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    fetchAllFromSheets();
    const interval = setInterval(fetchAllFromSheets, 20000);
    return () => clearInterval(interval);
  }, [currentUser, fetchAllFromSheets]);

  const postToSheet = async (payload: Record<string, unknown>) => {
    if (!sheetUrl) return;
    await fetch(sheetUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);

    try {
      const res = await fetch(`${sheetUrl}?action=getAdmins&t=${Date.now()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      const sheetAdmins: AdminUser[] = Array.isArray(data)
        ? data.map((a: Record<string, unknown>) => ({
            username: String(a.username || a.Username || "").trim(),
            password: String(a.password || a.Password || "").trim(),
          }))
        : [];

      const validFromSheet = sheetAdmins.find(
        (a) =>
          a.username.toLowerCase() === loginUser.trim().toLowerCase() &&
          a.password === loginPass.trim()
      );

      const validFallback =
        sheetAdmins.length === 0 &&
        loginUser.trim().toLowerCase() === "admin" &&
        loginPass.trim() === "cacto2026";

      if (validFromSheet || validFallback) {
        const userLabel = validFromSheet ? validFromSheet.username : "admin";
        localStorage.setItem(SESSION_KEY, userLabel);
        setCurrentUser(userLabel);
      } else {
        setLoginError("Invalid username or password.");
      }
    } catch {
      if (loginUser.trim().toLowerCase() === "admin" && loginPass.trim() === "cacto2026") {
        localStorage.setItem(SESSION_KEY, "admin");
        setCurrentUser("admin");
      } else {
        setLoginError("Could not verify credentials. Check Sheets connection.");
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setCurrentUser(null);
    setLoginUser("");
    setLoginPass("");
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    setPName("");
    setPCategory("Mugs");
    setPSubType("");
    setPMaterial("Ceramic");
    setPPrice("");
    setPImages("");
    setPDesc("");
    setShowProductForm(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategory(prod.category);
    setPSubType(prod.subType || "");
    setPMaterial(prod.material);
    setPPrice(String(prod.price));
    setPImages(prod.images);
    setPDesc(prod.description);
    setShowProductForm(true);
  };

  const compressImageToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxSide = 700;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxSide) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else if (height > maxSide) {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return reject("Canvas error");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.72));
        };
        img.onerror = reject;
        img.src = String(event.target?.result || "");
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleLocalFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImages(true);
    try {
      const compressedList: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const dataUrl = await compressImageToDataUrl(files[i]);
        compressedList.push(dataUrl);
      }

      setPImages((prev) => {
        const existing = prev.trim();
        const joined = compressedList.join(", ");
        return existing ? `${existing}, ${joined}` : joined;
      });
      notify(`${compressedList.length} image(s) ready to save`);
    } catch {
      notify("Failed to process selected image(s)");
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const productObj: Product = {
      id: editingProduct ? editingProduct.id : `PROD-${Date.now()}`,
      name: pName.trim(),
      category: pCategory,
      subType: pSubType.trim(),
      material: pMaterial.trim(),
      price: parseNum(pPrice),
      images: pImages.trim(),
      description: pDesc.trim(),
    };

    if (editingProduct) {
      setProducts((prev) => prev.map((p) => (p.id === productObj.id ? productObj : p)));
      await postToSheet({ action: "updateProduct", product: productObj });
      notify("Product updated in Google Sheets");
    } else {
      setProducts((prev) => [...prev, productObj]);
      await postToSheet({ action: "addProduct", product: productObj });
      notify("Product added to Google Sheets");
    }

    setShowProductForm(false);
    setTimeout(fetchAllFromSheets, 1500);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete this product permanently from Google Sheets?")) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    await postToSheet({ action: "deleteProduct", id });
    notify("Product deleted from Sheets");
    setTimeout(fetchAllFromSheets, 1500);
  };

  const handleOrderStatusChange = async (orderId: string, newStatus: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: newStatus } : o))
    );
    await postToSheet({
      action: "updateOrderStatus",
      orderID: orderId,
      Status: newStatus,
      orderId,
      status: newStatus,
    });
    notify(`Order ${orderId} updated to ${newStatus}`);
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = newAdminUser.trim();
    const p = newAdminPass.trim();
    if (!u || !p) return;

    if (admins.some((a) => a.username.toLowerCase() === u.toLowerCase())) {
      notify("Username already exists");
      return;
    }

    setAdmins((prev) => [...prev, { username: u, password: p }]);
    setNewAdminUser("");
    setNewAdminPass("");
    await postToSheet({ action: "addAdmin", username: u, password: p });
    notify(`Admin "${u}" added to Google Sheets`);
    setTimeout(fetchAllFromSheets, 1500);
  };

  const handleDeleteAdmin = async (username: string) => {
    if (admins.length <= 1) {
      notify("Cannot delete the last remaining admin");
      return;
    }
    if (!confirm(`Remove admin "${username}"?`)) return;
    setAdmins((prev) => prev.filter((a) => a.username !== username));
    await postToSheet({ action: "deleteAdmin", username });
    notify(`Admin "${username}" removed`);
    setTimeout(fetchAllFromSheets, 1500);
  };

  const formatDate = (raw: string) => {
    if (!raw) return "-";
    const d = new Date(raw);
    if (isNaN(d.getTime())) return raw;
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (!authChecked) return null;

  if (!currentUser) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f0e8] px-4 text-[#2c2520]">
        <div className="w-full max-w-md rounded-2xl border border-[#e2d9cd] bg-white p-8 shadow-sm">
          <h1 className="mb-1 text-center font-serif text-2xl">Cacto Club Admin</h1>
          <p className="mb-6 text-center text-xs text-[#6b5e54]">
            Sign in with your admin username and password
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Username</label>
              <input
                type="text"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="Enter username"
                className="w-full rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3.5 py-2.5 text-sm outline-none focus:border-[#231f1d]"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Password</label>
              <div className="relative">
                <input
                  type={showLoginPass ? "text" : "password"}
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3.5 py-2.5 pr-14 text-sm outline-none focus:border-[#231f1d]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#6b5e54] hover:text-[#231f1d]"
                >
                  {showLoginPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-lg bg-[#231f1d] py-2.5 text-sm font-medium text-white transition hover:bg-[#3a3330] disabled:opacity-60"
            >
              {loggingIn ? "Verifying..." : "Sign In"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrdersCount = orders.filter((o) => o.status === "Processing").length;
  const previewSources = splitMediaSources(pImages);

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(productSearch.trim().toLowerCase()) ||
      p.material.toLowerCase().includes(productSearch.trim().toLowerCase());
    const matchCat =
      productCatFilter === "All" ||
      p.category.toLowerCase() === productCatFilter.toLowerCase();
    return matchSearch && matchCat;
  });

  const filteredOrders = orders.filter((o) => {
    const q = orderSearch.trim().toLowerCase();
    const matchSearch =
      o.orderId.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q);
    const matchStatus = orderStatusFilter === "All" || o.status === orderStatusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <main className="min-h-screen bg-[#f5f0e8] px-3 py-6 text-[#2c2520] md:px-6 md:py-8">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg bg-[#231f1d] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl border border-[#e2d9cd] bg-white shadow-sm">
        {/* Top Admin Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6ddd1] bg-[#faf7f2] px-5 py-4">
          <div>
            <h1 className="font-serif text-xl font-medium">Cacto Club Admin</h1>
            <p className="text-xs text-[#7a6d62]">Signed in as {currentUser}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="rounded-lg border border-[#d6cbc0] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f5f0e8]"
            >
              ← View Store
            </Link>
            <button
              onClick={fetchAllFromSheets}
              disabled={syncing}
              className="rounded-lg border border-[#d6cbc0] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f5f0e8]"
            >
              {syncing ? "Syncing..." : "↻ Sync Sheets"}
            </button>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="flex flex-col md:flex-row">
          {/* Sidebar */}
          <aside className="w-full shrink-0 border-b border-[#e6ddd1] bg-[#faf7f2] p-4 md:w-56 md:border-b-0 md:border-r">
            <nav className="space-y-1 text-sm">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                  activeTab === "dashboard" ? "bg-[#231f1d] text-white font-medium" : "hover:bg-[#efe8de]"
                }`}
              >
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab("products")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                  activeTab === "products" ? "bg-[#231f1d] text-white font-medium" : "hover:bg-[#efe8de]"
                }`}
              >
                <span>Products</span>
                <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px]">
                  {products.length}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("orders");
                  setNewOrderAlert(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                  activeTab === "orders" ? "bg-[#231f1d] text-white font-medium" : "hover:bg-[#efe8de]"
                }`}
              >
                <span>Orders</span>
                <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px]">
                  {orders.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("admins")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                  activeTab === "admins" ? "bg-[#231f1d] text-white font-medium" : "hover:bg-[#efe8de]"
                }`}
              >
                <span>Admins</span>
                <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px]">
                  {admins.length}
                </span>
              </button>

              <div className="my-3 border-t border-[#e6ddd1] pt-3">
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#7a6d62]">
                  Management
                </p>
                <Link
                  href="/admin/inventory"
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-[#efe8de]"
                >
                  Inventory
                </Link>
                <Link
                  href="/admin/messages"
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-[#efe8de]"
                >
                  Messages
                </Link>
                <Link
                  href="/admin/analytics"
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-[#efe8de]"
                >
                  Analytics
                </Link>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <section className="flex-1 p-5 md:p-6">
            {newOrderAlert && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                <span>
                  <strong>New Order Alert:</strong> A new order arrived in Google Sheets.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActiveTab("orders");
                      setNewOrderAlert(false);
                    }}
                    className="rounded-md bg-emerald-800 px-3 py-1 font-medium text-white"
                  >
                    View Orders
                  </button>
                  <button
                    onClick={() => setNewOrderAlert(false)}
                    className="text-emerald-800 hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {activeTab === "dashboard" && (
              <div>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl">Dashboard Overview</h2>
                  <button
                    onClick={openAddProduct}
                    className="rounded-lg bg-[#231f1d] px-4 py-2 text-xs font-medium text-white hover:bg-[#3a3330]"
                  >
                    + Add New Product
                  </button>
                </div>

                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-[#e2d9cd] bg-[#faf7f2] p-4">
                    <p className="text-xs text-[#7a6d62]">Total Revenue</p>
                    <p className="mt-1 text-xl font-semibold">{totalSales.toFixed(2)} EGP</p>
                  </div>
                  <div className="rounded-xl border border-[#e2d9cd] bg-[#faf7f2] p-4">
                    <p className="text-xs text-[#7a6d62]">Total Orders</p>
                    <p className="mt-1 text-xl font-semibold">{orders.length}</p>
                  </div>
                  <div className="rounded-xl border border-[#e2d9cd] bg-[#faf7f2] p-4">
                    <p className="text-xs text-[#7a6d62]">Pending Orders</p>
                    <p className="mt-1 text-xl font-semibold text-amber-700">{pendingOrdersCount}</p>
                  </div>
                  <div className="rounded-xl border border-[#e2d9cd] bg-[#faf7f2] p-4">
                    <p className="text-xs text-[#7a6d62]">Active Products</p>
                    <p className="mt-1 text-xl font-semibold">{products.length}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#e2d9cd] p-4">
                  <h3 className="mb-3 font-serif text-lg">Recent Orders</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#efe8de] text-[#7a6d62]">
                          <th className="py-2.5 pr-3">Order ID</th>
                          <th className="py-2.5 pr-3">Customer</th>
                          <th className="py-2.5 pr-3">Phone</th>
                          <th className="py-2.5 pr-3">Total</th>
                          <th className="py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f3ede4]">
                        {orders.slice(0, 5).map((o) => (
                          <tr key={o.orderId}>
                            <td className="py-3 pr-3 font-medium">{o.orderId}</td>
                            <td className="py-3 pr-3">{o.customerName}</td>
                            <td className="py-3 pr-3">{o.phone}</td>
                            <td className="py-3 pr-3 font-medium">{o.total.toFixed(2)} EGP</td>
                            <td className="py-3">
                              <select
                                value={o.status}
                                onChange={(e) => handleOrderStatusChange(o.orderId, e.target.value)}
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium outline-none ${getStatusBadgeClass(o.status)}`}
                              >
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "products" && (
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl">Manage Products</h2>
                  <button
                    onClick={openAddProduct}
                    className="rounded-lg bg-[#231f1d] px-4 py-2 text-xs font-medium text-white hover:bg-[#3a3330]"
                  >
                    + Add Product
                  </button>
                </div>

                {/* Search & Filter */}
                <div className="mb-4 flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search by product name or material..."
                    className="min-w-[200px] flex-1 rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3 py-2 text-xs outline-none focus:border-[#231f1d]"
                  />
                  <select
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    className="rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3 py-2 text-xs outline-none"
                  >
                    <option value="All">All Categories</option>
                    <option value="Mugs">Mugs</option>
                    <option value="Mini Mugs">Mini Mugs</option>
                    <option value="Hand Chain">Hand Chain</option>
                    <option value="Bracelets">Bracelets</option>
                    <option value="Bangles">Bangles</option>
                    <option value="Earrings">Earrings</option>
                    <option value="Rings">Rings</option>
                    <option value="Necklaces">Necklaces</option>
                  </select>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#e2d9cd]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#faf7f2]">
                      <tr className="border-b border-[#efe8de] text-[#7a6d62]">
                        <th className="px-4 py-3">Product</th>
                        <th className="px-3 py-3">Category</th>
                        <th className="px-3 py-3">Material</th>
                        <th className="px-3 py-3">Price</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f3ede4]">
                      {filteredProducts.map((p) => {
                        const thumb = splitMediaSources(p.images)[0];
                        return (
                          <tr key={p.id} className="hover:bg-[#faf7f2]/60">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md border border-[#e2d9cd] bg-[#eae5DC]">
                                  {thumb && (
                                    <img
                                      src={thumb}
                                      alt={p.name}
                                      className="h-full w-full object-cover"
                                    />
                                  )}
                                </div>
                                <span className="font-medium">{p.name}</span>
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <span className="rounded-full bg-[#efe8de] px-2.5 py-0.5 text-[11px]">
                                {p.category}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-[#6b5e54]">{p.material || "-"}</td>
                            <td className="px-3 py-3 font-medium">{p.price.toFixed(2)} EGP</td>
                            <td className="space-x-2 px-4 py-3 text-right">
                              <button
                                onClick={() => openEditProduct(p)}
                                className="rounded border border-[#d6cbc0] px-2.5 py-1 hover:bg-[#f5f0e8]"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-red-700 hover:bg-red-100"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div>
                <h2 className="mb-4 font-serif text-2xl">All Orders</h2>

                {/* Search & Filter */}
                <div className="mb-4 flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search by Order ID, customer name, or phone..."
                    className="min-w-[200px] flex-1 rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3 py-2 text-xs outline-none focus:border-[#231f1d]"
                  />
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3 py-2 text-xs outline-none"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#e2d9cd]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#faf7f2]">
                      <tr className="border-b border-[#efe8de] text-[#7a6d62]">
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-3 py-3">Customer</th>
                        <th className="px-3 py-3">Phone</th>
                        <th className="px-3 py-3">Date</th>
                        <th className="px-3 py-3">Items</th>
                        <th className="px-3 py-3">Total</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f3ede4]">
                      {filteredOrders.map((o) => {
                        const cleanPhone = o.phone.replace(/[^0-9]/g, "");
                        const waPhone = cleanPhone.startsWith("0")
                          ? `2${cleanPhone}`
                          : cleanPhone;
                        return (
                          <tr key={o.orderId} className="hover:bg-[#faf7f2]/60">
                            <td className="px-4 py-3 font-medium">{o.orderId}</td>
                            <td className="px-3 py-3">{o.customerName}</td>
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-1.5">
                                <span>{o.phone}</span>
                                {waPhone.length >= 10 && (
                                  <a
                                    href={`https://wa.me/${waPhone}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 hover:bg-emerald-100"
                                  >
                                    WA
                                  </a>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-3 text-[#6b5e54]">{formatDate(o.date)}</td>
                            <td className="max-w-[200px] truncate px-3 py-3" title={o.items}>
                              {o.items}
                            </td>
                            <td className="px-3 py-3 font-medium">{o.total.toFixed(2)} EGP</td>
                            <td className="px-4 py-3">
                              <select
                                value={o.status}
                                onChange={(e) => handleOrderStatusChange(o.orderId, e.target.value)}
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium outline-none ${getStatusBadgeClass(o.status)}`}
                              >
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "admins" && (
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-2xl">Admin Accounts</h2>
                    <p className="text-xs text-[#6b5e54]">
                      Synced directly with the &ldquo;Admins&rdquo; tab in Google Sheets.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((v) => !v)}
                    className="rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3 py-1.5 text-xs font-medium hover:bg-[#efe8de]"
                  >
                    {showPasswords ? "Hide Passwords" : "Show Passwords"}
                  </button>
                </div>

                <form
                  onSubmit={handleAddAdmin}
                  className="mb-5 flex flex-col gap-3 rounded-xl border border-[#e2d9cd] bg-[#faf7f2] p-4 sm:flex-row"
                >
                  <input
                    type="text"
                    value={newAdminUser}
                    onChange={(e) => setNewAdminUser(e.target.value)}
                    placeholder="New Username"
                    className="flex-1 rounded-lg border border-[#d6cbc0] bg-white px-3 py-2 text-xs outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={newAdminPass}
                    onChange={(e) => setNewAdminPass(e.target.value)}
                    placeholder="New Password"
                    className="flex-1 rounded-lg border border-[#d6cbc0] bg-white px-3 py-2 text-xs outline-none"
                    required
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#231f1d] px-4 py-2 text-xs font-medium text-white"
                  >
                    + Add Admin
                  </button>
                </form>

                <div className="overflow-x-auto rounded-xl border border-[#e2d9cd]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#faf7f2]">
                      <tr className="border-b border-[#efe8de] text-[#7a6d62]">
                        <th className="px-4 py-3">Username</th>
                        <th className="px-3 py-3">Password</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f3ede4]">
                      {admins.map((a) => (
                        <tr key={a.username}>
                          <td className="px-4 py-3 font-medium">{a.username}</td>
                          <td className="px-3 py-3 font-mono text-[#6b5e54]">
                            {showPasswords ? a.password : "••••••••"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleDeleteAdmin(a.username)}
                              className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-red-700 hover:bg-red-100"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Product Modal */}
      {showProductForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-4 font-serif text-xl">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h2>
            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium">Product Name</label>
                <input
                  type="text"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full rounded-lg border border-[#d6cbc0] px-3 py-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full rounded-lg border border-[#d6cbc0] px-3 py-2"
                  >
                    <optgroup label="Pottery & Mugs">
                      <option value="Mugs">Mugs</option>
                      <option value="Mini Mugs">Mini Mugs</option>
                    </optgroup>
                    <optgroup label="Jewellery">
                      <option value="Hand Chain">Hand Chain</option>
                      <option value="Bracelets">Bracelets</option>
                      <option value="Bangles">Bangles</option>
                      <option value="Earrings">Earrings</option>
                      <option value="Rings">Rings</option>
                      <option value="Necklaces">Necklaces</option>
                    </optgroup>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium">Material</label>
                  <input
                    type="text"
                    value={pMaterial}
                    onChange={(e) => setPMaterial(e.target.value)}
                    placeholder="Ceramic / Gold-plated"
                    className="w-full rounded-lg border border-[#d6cbc0] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium">Price (EGP)</label>
                <input
                  type="number"
                  step="0.01"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="w-full rounded-lg border border-[#d6cbc0] px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block font-medium">
                  Upload from Computer or Paste Image URLs
                </label>

                <label className="mb-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#b8aa9c] bg-[#faf7f2] px-3 py-2.5 text-xs font-medium text-[#2c2520] transition hover:bg-[#f1eae0]">
                  <span>
                    {uploadingImages ? "Processing images..." : "Choose Images from Computer"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleLocalFilesUpload}
                    disabled={uploadingImages}
                    className="hidden"
                  />
                </label>

                <textarea
                  rows={2}
                  value={pImages}
                  onChange={(e) => setPImages(e.target.value)}
                  placeholder="Selected computer images appear here automatically, or paste URLs separated by commas..."
                  className="w-full rounded-lg border border-[#d6cbc0] px-3 py-2"
                  required
                />

                {previewSources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {previewSources.map((src, idx) => (
                      <div
                        key={idx}
                        className="relative h-14 w-14 overflow-hidden rounded-md border border-[#d6cbc0]"
                      >
                        <img
                          src={src}
                          alt={`Preview ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block font-medium">Description</label>
                <textarea
                  rows={2}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full rounded-lg border border-[#d6cbc0] px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="rounded-lg border border-[#d6cbc0] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#231f1d] px-4 py-2 font-medium text-white"
                >
                  Save to Sheets
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}