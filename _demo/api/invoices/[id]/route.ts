import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";

/** GET /api/invoices/[id] — download an invoice as a printable HTML page. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const booking = await db.booking.findUnique({ where: { id } });
    if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Ownership check (or admin)
    if (booking.customerId !== session.uid && session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Generate a simple printable HTML invoice
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    const invoiceNumber = `INV-${esc(booking.reference)}`;
    const date = new Date(booking.scheduledAt).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });
    const addons = JSON.parse(booking.addonsJson || "[]") as string[];
    const vat = Math.round(booking.total * 0.05 / 1.05);
    const subtotal = booking.total - vat;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Invoice ${invoiceNumber}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #07111F; padding: 40px; max-width: 800px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; border-bottom: 2px solid #D4AF37; padding-bottom: 20px; }
  .brand h1 { font-size: 28px; font-weight: 600; }
  .brand p { font-size: 12px; color: #64748B; text-transform: uppercase; letter-spacing: 2px; }
  .invoice-meta { text-align: right; }
  .invoice-meta h2 { font-size: 24px; color: #D4AF37; }
  .invoice-meta p { font-size: 14px; color: #64748B; margin-top: 4px; }
  .details { display: flex; justify-content: space-between; margin-bottom: 30px; }
  .details h3 { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748B; margin-bottom: 8px; }
  .details p { font-size: 14px; line-height: 1.6; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
  th { text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748B; padding: 12px 0; border-bottom: 1px solid #E8ECF1; }
  td { padding: 12px 0; font-size: 14px; border-bottom: 1px solid #F1F3F7; }
  .total-row { font-weight: 600; font-size: 16px; }
  .total-row td { border-top: 2px solid #07111F; border-bottom: none; padding-top: 16px; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #E8ECF1; font-size: 12px; color: #64748B; text-align: center; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <h1>Lustre</h1>
      <p>Dubai · Car Care</p>
    </div>
    <div class="invoice-meta">
      <h2>Invoice</h2>
      <p>${invoiceNumber}</p>
      <p>Date: ${date}</p>
    </div>
  </div>
  <div class="details">
    <div>
      <h3>Bill To</h3>
      <p>Customer ID: ${esc(booking.customerId || "Guest")}</p>
      <p>Reference: ${esc(booking.reference)}</p>
    </div>
    <div>
      <h3>Service Location</h3>
      <p>${esc(booking.location)}</p>
      <p>${esc(booking.area || "Dubai")}</p>
    </div>
  </div>
  <table>
    <thead>
      <tr><th>Description</th><th>Details</th><th style="text-align:right">Amount</th></tr>
    </thead>
    <tbody>
      <tr><td>${esc(booking.serviceName)}</td><td>${esc(booking.vehicleType)}</td><td style="text-align:right">AED ${booking.basePrice}</td></tr>
      ${addons.length > 0 ? `<tr><td>Add-ons</td><td>${addons.map(esc).join(", ")}</td><td style="text-align:right">AED ${booking.addonsPrice}</td></tr>` : ""}
      ${booking.surcharge > 0 ? `<tr><td>Surcharges</td><td>Urgent/Weekend</td><td style="text-align:right">AED ${booking.surcharge}</td></tr>` : ""}
      ${booking.discount > 0 ? `<tr><td>Discount</td><td>Subscription/Fleet</td><td style="text-align:right">-AED ${booking.discount}</td></tr>` : ""}
      <tr><td>Subtotal</td><td></td><td style="text-align:right">AED ${subtotal}</td></tr>
      <tr><td>VAT (5%)</td><td></td><td style="text-align:right">AED ${vat}</td></tr>
      <tr class="total-row"><td>Total</td><td></td><td style="text-align:right">AED ${booking.total}</td></tr>
    </tbody>
  </table>
  <div class="footer">
    <p>Lustre Mobile Car Wash LLC · Dubai, UAE · VAT TRN: 100123456700003</p>
    <p>Payment Status: ${esc(booking.paymentStatus)} · Payment Method: ${esc(booking.paymentMethod)}</p>
    <p>Thank you for choosing Lustre — Dubai's premium mobile car wash.</p>
  </div>
</body>
</html>`;

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html",
        "Content-Disposition": `inline; filename="${invoiceNumber}.html"`,
      },
    });
  } catch (err) {
    log("error", "Invoice generation failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to generate invoice" }, { status: 500 });
  }
}
