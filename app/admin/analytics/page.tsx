'use client';

import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3, ShoppingBag, Package, AlertTriangle, Wallet, RefreshCw } from 'lucide-react';

interface AnalyticsData {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  lowStockCount: number;
}

interface OrderRow {
  orderID: string;
  Date: string;
  Total: string | number;
  Status?: string;
}

const API_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_URL || '';

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsData>({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    lowStockCount: 0,
  });
  const [chartData, setChartData] = useState<{ date: string; revenue: number; orders: number }[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    setLoading(true);
    try {
      const [analyticsRes, ordersRes] = await Promise.all([
        fetch(`${API_URL}?action=getAnalytics`, { cache: 'no-store' }),
        fetch(`${API_URL}?action=getOrders`, { cache: 'no-store' }),
      ]);
      const analyticsJson = await analyticsRes.json();
      const ordersJson: OrderRow[] = await ordersRes.json();

      if (analyticsJson) setSummary(analyticsJson);

      if (Array.isArray(ordersJson)) {
        const grouped: Record<string, { revenue: number; orders: number }> = {};
        ordersJson.forEach((o) => {
          const dateKey = String(o.Date || 'غير محدد').split(',')[0].trim();
          const num = parseFloat(String(o.Total || '0').replace(/[^\d.]/g, '')) || 0;
          if (!grouped[dateKey]) grouped[dateKey] = { revenue: 0, orders: 0 };
          grouped[dateKey].revenue += num;
          grouped[dateKey].orders += 1;
        });

        const formatted = Object.entries(grouped).map(([date, vals]) => ({
          date,
          revenue: vals.revenue,
          orders: vals.orders,
        }));
        setChartData(formatted);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const cards = [
    {
      label: 'إجمالي الإيرادات',
      value: `${summary.totalRevenue.toLocaleString('en-US')} EGP`,
      icon: Wallet,
    },
    {
      label: 'إجمالي الطلبات',
      value: summary.totalOrders,
      icon: ShoppingBag,
    },
    {
      label: 'إجمالي المنتجات',
      value: summary.totalProducts,
      icon: Package,
    },
    {
      label: 'مخزون منخفض (≤ 5)',
      value: summary.lowStockCount,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="min-h-screen bg-white p-6 text-neutral-900">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-6 w-6 text-neutral-800" />
            <div>
              <h1 className="text-2xl font-bold">التحليلات والتقارير (Analytics)</h1>
              <p className="text-sm text-neutral-500">ملخص مباشر من بيانات Google Sheets</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-neutral-50"
          >
            <RefreshCw className="h-4 w-4" />
            تحديث
          </button>
        </div>

        {/* بطاقات الملخص */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="rounded-xl border p-4">
                <div className="flex items-center justify-between text-neutral-500">
                  <span className="text-xs font-medium">{c.label}</span>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-2 text-2xl font-bold">{loading ? '...' : c.value}</p>
              </div>
            );
          })}
        </div>

        {/* رسم بياني للإيرادات */}
        <div className="rounded-xl border p-5">
          <h2 className="mb-4 text-base font-semibold">الإيرادات حسب التاريخ (EGP)</h2>
          {loading ? (
            <div className="flex h-72 items-center justify-center text-sm text-neutral-500">
              جاري تحميل الرسم البياني...
            </div>
          ) : chartData.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-neutral-500">
              لا توجد طلبات كافية لعرض الرسم البياني.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="revenue" name="الإيرادات (EGP)" fill="#171717" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}