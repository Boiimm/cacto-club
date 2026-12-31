'use client';

import { useEffect, useState } from 'react';
import { Mail, CheckCircle2, Trash2, RefreshCw } from 'lucide-react';

interface ContactMessage {
  id?: string;
  Date: string;
  Name: string;
  Mail: string;
  Message: string;
  status?: string;
}

const API_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_URL || '';

export default function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  async function fetchMessages() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}?action=getMessages`, { cache: 'no-store' });
      const data = await res.json();
      setMessages(Array.isArray(data) ? data.reverse() : []);
    } catch {
      setStatusMsg('حصل خطأ في تحميل الرسائل');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMessages();
  }, []);

  async function handleMarkRead(id?: string) {
    if (!id) {
      setStatusMsg('هذه الرسالة لا تحتوي على id في الشيت');
      return;
    }
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'markMessageRead', id }),
      });
      const json = await res.json();
      if (json.success) {
        setStatusMsg('تم تحديد الرسالة كمقروءة');
        fetchMessages();
      }
    } catch {
      setStatusMsg('تعذر تحديث حالة الرسالة');
    }
  }

  async function handleDelete(id?: string) {
    if (!id) {
      setStatusMsg('هذه الرسالة لا تحتوي على id في الشيت');
      return;
    }
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'deleteMessage', id }),
      });
      const json = await res.json();
      if (json.success) {
        setStatusMsg('تم حذف الرسالة');
        fetchMessages();
      }
    } catch {
      setStatusMsg('تعذر حذف الرسالة');
    }
  }

  return (
    <div className="min-h-screen bg-white p-6 text-neutral-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <Mail className="h-6 w-6 text-neutral-800" />
            <div>
              <h1 className="text-2xl font-bold">رسائل العملاء (Messages)</h1>
              <p className="text-sm text-neutral-500">إجمالي الرسائل: {messages.length}</p>
            </div>
          </div>
          <button
            onClick={fetchMessages}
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

        {loading ? (
          <div className="rounded-xl border p-8 text-center text-sm text-neutral-500">
            جاري تحميل الرسائل...
          </div>
        ) : messages.length === 0 ? (
          <div className="rounded-xl border p-8 text-center text-sm text-neutral-500">
            لا توجد رسائل حتى الآن.
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg, idx) => {
              const isRead = msg.status === 'read';
              return (
                <div
                  key={msg.id || idx}
                  className={`rounded-xl border p-4 transition ${
                    isRead ? 'bg-white' : 'border-neutral-900 bg-neutral-50'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{msg.Name || 'بدون اسم'}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${
                            isRead
                              ? 'bg-neutral-200 text-neutral-600'
                              : 'bg-neutral-900 text-white'
                          }`}
                        >
                          {isRead ? 'مقروءة' : 'جديدة'}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500">
                        {msg.Mail} • {msg.Date}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isRead && (
                        <button
                          onClick={() => handleMarkRead(msg.id)}
                          className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          تحديد كمقروء
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(msg.id)}
                        className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        حذف
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm text-neutral-700">{msg.Message}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}