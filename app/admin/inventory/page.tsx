'use client';

import { useEffect, useState } from 'react';
import { Package, AlertTriangle, Save, RefreshCw } from 'lucide-react';

interface InventoryItem {
  productId: string;
  currentStock: number;
  soldStock: number;
  reservedStock: number;
  updatedAt?: string;
}

const API_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_URL || '';

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const [newPid, setNewPid] = useState('');
  const [newStock, setNewStock] = useState('0');

  async function fetchInventory() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}?action=getInventory`, { cache: 'no-store' });
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setStatusMsg('حصل خطأ في تحميل بيانات المخزون');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInventory();
  }, []);

  async function handleUpdate(item: InventoryItem) {
    setSavingId(item.productId);
    setStatusMsg('');
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({
          action: 'updateInventory',
          productId: item.productId,
          currentStock: Number(item.currentStock),
          soldStock: Number(item.soldStock),
          reservedStock: Number(item.reservedStock),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setStatusMsg(`تم تحديث مخزون ${item.productId} بنجاح`);
        fetchInventory();
      } else {
        setStatusMsg('فشل التحديث');
      }
    } catch {
      setStatusMsg('خطأ في الاتصال بالـ API');
    } finally {
      setSavingId(null);
    }
  }

  async function handleAddNew(e: React.FormEvent) {
    e.preventDefault();
    if (!newPid.trim()) return;
    await handleUpdate({
      productId: newPid.trim(),
      currentStock: Number(newStock) || 0,
      soldStock: 0,
      reservedStock: 0,
    });
    setNewPid('');
    setNewStock('0');
  }

  const lowStockCount = items.filter((i) => Number(i.currentStock) <= 5).length;

  return (
    <div className="min-h-screen bg-white p-6 text-neutral-900">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <Package className="h-6 w-6 text-neutral-800" />
            <div>
              <h1 className="text-2xl font-bold">إدارة المخزون (Inventory)</h1>
              <p className="text-sm text-neutral-500">
                إجمالي الأصناف: {items.length} | مخزون منخفض (≤ 5):{' '}
                <span className="font-semibold text-red-600">{lowStockCount}</span>
              </p>
            </div>
          </div>
          <button
            onClick={fetchInventory}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-neutral-50"
          >
            <RefreshCw className="h-4 w-4" />
            تحديث
          </button>
        </div>

        {statusMsg && (
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm text-neutral-700">
            {statusMsg}
          </div>
        )}

        {/* إضافة منتج جديد للمخزون */}
        <form onSubmit={handleAddNew} className="flex flex-wrap items-end gap-3 rounded-xl border p-4">
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block text-xs font-medium text-neutral-600">Product ID</label>
            <input
              type="text"
              value={newPid}
              onChange={(e) => setNewPid(e.target.value)}
              placeholder="مثال: CC-001"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-neutral-900"
            />
          </div>
          <div className="w-36">
            <label className="mb-1 block text-xs font-medium text-neutral-600">الكمية الحالية</label>
            <input
              type="number"
              min={0}
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-neutral-900"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-neutral-900 px-5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            إضافة / تحديث
          </button>
        </form>

        {/* جدول المخزون */}
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-right text-sm">
            <thead className="bg-neutral-50 text-xs text-neutral-600">
              <tr>
                <th className="px-4 py-3">Product ID</th>
                <th className="px-4 py-3">المتوفر (currentStock)</th>
                <th className="px-4 py-3">المباع (soldStock)</th>
                <th className="px-4 py-3">المحجوز (reservedStock)</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3">حفظ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                    جاري التحميل...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                    لا توجد أصناف في شيت Inventory حتى الآن.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => {
                  const isLow = Number(item.currentStock) <= 5;
                  return (
                    <tr key={item.productId} className="hover:bg-neutral-50/60">
                      <td className="px-4 py-3 font-medium">{item.productId}</td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          value={item.currentStock}
                          onChange={(e) => {
                            const updated = [...items];
                            updated[idx].currentStock = Number(e.target.value);
                            setItems(updated);
                          }}
                          className="w-24 rounded-md border px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-4 py-3">{item.soldStock ?? 0}</td>
                      <td className="px-4 py-3">{item.reservedStock ?? 0}</td>
                      <td className="px-4 py-3">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
                            <AlertTriangle className="h-3 w-3" /> منخفض
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            متوفر
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleUpdate(item)}
                          disabled={savingId === item.productId}
                          className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-900 hover:text-white disabled:opacity-50"
                        >
                          <Save className="h-3.5 w-3.5" />
                          {savingId === item.productId ? 'جاري...' : 'حفظ'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}