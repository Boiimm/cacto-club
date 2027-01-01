"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { orderSchema } from "@/lib/validation";
import { useStore, CartItem } from "@/lib/store";

const API_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_URL || "";
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

const DELIVERY_FEE = 60;

const CITIES_BY_GOVERNORATE: Record<"Cairo" | "Giza", string[]> = {
  Cairo: [
    "Nasr City",
    "Heliopolis",
    "New Cairo / 5th Settlement",
    "Maadi",
    "Zamalek",
    "Downtown",
    "Mokattam",
    "Shubra",
    "Rehab City",
    "Madinaty",
    "El Shorouk",
    "Badr City",
    "Helwan",
    "Ain Shams",
    "Hadayek El Kobba",
  ],
  Giza: [
    "6th of October",
    "Sheikh Zayed",
    "Dokki",
    "Mohandessin",
    "Agouza",
    "Haram",
    "Faisal",
    "Hadayek Al Ahram",
    "Hadayek October",
    "Imbaba",
    "Omrania",
    "Moneeb",
    "Warraq",
  ],
};

export default function CartPage() {
  const router = useRouter();
  const { cart, updateQty, clearCart } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState<"" | "Cairo" | "Giza">("");
  const [city, setCity] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum: number, item: CartItem) => sum + Number(item.price) * Number(item.quantity),
        0
      ),
    [cart]
  );

  const deliveryFee = cart.length > 0 ? DELIVERY_FEE : 0;
  const totalPrice = subtotal + deliveryFee;

  const availableCities = governorate ? CITIES_BY_GOVERNORATE[governorate] : [];

  const fullAddress = [governorate, city, streetAddress.trim()]
    .filter(Boolean)
    .join(" - ");

  const itemsSummary = cart
    .map((item: CartItem) => `${item.name} (x${item.quantity})`)
    .join(", ");

  const handleGovernorateChange = (value: string) => {
    const nextGov = value === "Cairo" || value === "Giza" ? value : "";
    setGovernorate(nextGov);
    setCity("");
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.governorate;
      delete next.city;
      return next;
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    setErrorMsg("");

    const locationErrors: Record<string, string> = {};
    if (!governorate) locationErrors.governorate = "Please select Cairo or Giza.";
    if (!city) locationErrors.city = "Please select your city/area.";
    if (!streetAddress.trim()) {
      locationErrors.address = "Please enter street, building, and apartment details.";
    }

    const parsed = orderSchema.safeParse({
      customerName,
      phone,
      address: fullAddress,
      items: itemsSummary,
      total: Number(totalPrice),
    });

    if (!parsed.success || Object.keys(locationErrors).length > 0) {
      const fieldErrors: Record<string, string> = { ...locationErrors };
      if (!parsed.success) {
        parsed.error.issues.forEach((issue) => {
          const field = String(issue.path[0] || "form");
          if (!fieldErrors[field]) fieldErrors[field] = issue.message;
        });
      }
      setFormErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    const orderID = "CC" + Math.floor(10000 + Math.random() * 90000);
    const formattedTotal = `${parsed.data.total.toFixed(2)} EGP`;

    try {
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "addOrder",
          order: {
            orderID,
            Date: new Date().toLocaleDateString("en-GB"),
            CustomerName: parsed.data.customerName,
            Phone: parsed.data.phone,
            Address: parsed.data.address,
            Governorate: governorate,
            City: city,
            DeliveryFee: `${deliveryFee.toFixed(2)} EGP`,
            Item: parsed.data.items,
            Total: formattedTotal,
            Status: "Processing",
            items: cart.map((item: CartItem) => ({
              productId: item.id,
              qty: item.quantity,
            })),
          },
        }),
      });

      if (WHATSAPP_NUMBER) {
        const waText = encodeURIComponent(
          [
            "New Order - Cacto Club",
            `Order ID: ${orderID}`,
            `Name: ${parsed.data.customerName}`,
            `Phone: ${parsed.data.phone}`,
            `Governorate: ${governorate}`,
            `City: ${city}`,
            `Address: ${parsed.data.address}`,
            `Items: ${parsed.data.items}`,
            `Subtotal: ${subtotal.toFixed(2)} EGP`,
            `Delivery Fee: ${deliveryFee.toFixed(2)} EGP`,
            `Total: ${formattedTotal}`,
            "",
            "Please share your WhatsApp Location Pin here to confirm delivery.",
          ].join("\n")
        );
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`, "_blank");
      }

      clearCart();
      router.push(`/order-confirmation?orderId=${encodeURIComponent(orderID)}`);
    } catch {
      setErrorMsg("Could not submit your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f0e8] px-4 py-12 text-[#2c2520]">
      <div className="mx-auto max-w-5xl rounded-2xl border border-[#e2d9cd] bg-white p-6 shadow-sm md:p-8">
        <header className="mb-6 flex items-center justify-between border-b border-[#efe8de] pb-4">
          <h1 className="font-serif text-3xl font-medium">Your Cart</h1>
          <Link href="/shop" className="text-xs text-[#6b5e54] hover:underline">
            ← Continue Shopping
          </Link>
        </header>

        {cart.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-[#6b5e54]">Your cart is currently empty.</p>
            <Link
              href="/shop"
              className="mt-4 inline-block rounded-lg bg-[#231f1d] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#3a3330]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-4 md:col-span-2">
              {cart.map((item: CartItem) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e2d9cd] p-4"
                >
                  <div>
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-xs text-[#6b5e54]">
                      {Number(item.price).toFixed(2)} EGP
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-lg border border-[#d6cbc0]">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="px-2.5 py-1 text-sm hover:bg-[#f5f0e8]"
                      >
                        -
                      </button>
                      <span className="px-3 text-xs font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="px-2.5 py-1 text-sm hover:bg-[#f5f0e8]"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -item.quantity)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              {formErrors.items && (
                <p className="text-xs text-red-600">{formErrors.items}</p>
              )}
            </div>

            <form
              onSubmit={handleCheckout}
              noValidate
              className="space-y-4 rounded-xl border border-[#e2d9cd] bg-[#faf7f2] p-5"
            >
              <h2 className="font-serif text-xl font-medium">Order Details</h2>

              {errorMsg && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}

              <div>
                <label htmlFor="order-name" className="mb-1 block text-xs font-medium">
                  Full Name
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-lg border border-[#d6cbc0] bg-white px-3 py-2 text-sm outline-none focus:border-[#231f1d]"
                />
                {formErrors.customerName && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="order-phone" className="mb-1 block text-xs font-medium">
                  Phone Number (Egypt)
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-lg border border-[#d6cbc0] bg-white px-3 py-2 text-sm outline-none focus:border-[#231f1d]"
                />
                {formErrors.phone && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="order-governorate" className="mb-1 block text-xs font-medium">
                  Governorate
                </label>
                <select
                  id="order-governorate"
                  value={governorate}
                  onChange={(e) => handleGovernorateChange(e.target.value)}
                  className="w-full rounded-lg border border-[#d6cbc0] bg-white px-3 py-2 text-sm outline-none focus:border-[#231f1d]"
                >
                  <option value="">Select Governorate</option>
                  <option value="Cairo">Cairo</option>
                  <option value="Giza">Giza</option>
                </select>
                {formErrors.governorate && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.governorate}</p>
                )}
              </div>

              <div>
                <label htmlFor="order-city" className="mb-1 block text-xs font-medium">
                  City / Area
                </label>
                <select
                  id="order-city"
                  value={city}
                  disabled={!governorate}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-[#d6cbc0] bg-white px-3 py-2 text-sm outline-none focus:border-[#231f1d] disabled:bg-[#efeae2] disabled:text-[#8c8177]"
                >
                  <option value="">
                    {governorate ? "Select City / Area" : "Select Governorate first"}
                  </option>
                  {availableCities.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
                {formErrors.city && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.city}</p>
                )}
              </div>

              <div>
                <label htmlFor="order-address" className="mb-1 block text-xs font-medium">
                  Street, Building &amp; Apartment
                </label>
                <textarea
                  id="order-address"
                  rows={2}
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  placeholder="Street name, building no., floor, apartment..."
                  className="w-full rounded-lg border border-[#d6cbc0] bg-white px-3 py-2 text-sm outline-none focus:border-[#231f1d]"
                />
                {formErrors.address && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.address}</p>
                )}
              </div>

              <div className="rounded-lg border border-[#e7d6a8] bg-[#fff9ea] px-3 py-2.5 text-xs leading-relaxed text-[#6b5319]">
                After clicking <strong>Confirm Order</strong>, WhatsApp will open — please send
                your <strong>Location Pin</strong> there to speed up delivery.
              </div>

              <div className="space-y-1.5 border-t border-[#e2d9cd] pt-3 text-xs">
                <div className="flex items-center justify-between text-[#6b5e54]">
                  <span>Subtotal</span>
                  <span>{subtotal.toFixed(2)} EGP</span>
                </div>
                <div className="flex items-center justify-between text-[#6b5e54]">
                  <span>Delivery (Cairo / Giza)</span>
                  <span>{deliveryFee.toFixed(2)} EGP</span>
                </div>
                <div className="flex items-center justify-between border-t border-[#efe8de] pt-2 text-sm font-semibold text-[#2c2520]">
                  <span>Total</span>
                  <span>{totalPrice.toFixed(2)} EGP</span>
                </div>
                {formErrors.total && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.total}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#231f1d] py-2.5 text-sm font-medium text-white transition hover:bg-[#3a3330] disabled:opacity-60"
              >
                {submitting ? "Placing Order..." : "Confirm Order"}
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}