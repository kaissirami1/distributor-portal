import type { CatalogItem } from "./catalog";
import { brandedEmail, escapeHtml } from "./email";
import { site } from "./site";

// The two emails sent when a store requests products: one to us, one to the store

export type ProductRequest = {
    name: string;
    storeName: string;
    email: string;
    phone: string;
    location: string;
    notes: string;
    lines: { product: CatalogItem; cases: number }[];
    unavailable: number; // products on their list that aren't on the website anymore
};

const fullName = (p: CatalogItem) => [p.brand, p.name].filter(Boolean).join(" ");

// linkToAdmin: in our email, each product opens its admin page (login needed), where its item number and prices are.
// Those aren't written in the email itself, because a reply to the store would quote them.
function productTable(request: ProductRequest, linkToAdmin: boolean) {
    const cell = "padding:10px 8px;border-bottom:1px solid #eadfca;font-size:14px;vertical-align:top;";
    const rows = request.lines.map(({ product, cases }) => {
        const id = product.key.match(/^i(\d+)$/)?.[1];
        const name = `<strong>${escapeHtml(fullName(product))}</strong>`;
        return `<tr>
            <td style="${cell}">${linkToAdmin && id ? `<a href="${site.url}/admin/inventory/${id}" style="color:#111;">${name}</a>` : name}${product.pack ? `<br/><span style="color:#777;font-size:13px;">${escapeHtml(product.pack)}</span>` : ""}</td>
            <td style="${cell}text-align:right;white-space:nowrap;">${cases} case${cases === 1 ? "" : "s"}</td>
        </tr>`;
    });
    return `<table style="width:100%;border-collapse:collapse;margin:0 0 20px;">${rows.join("")}</table>`;
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function requestEmailToUs(request: ProductRequest) {
    const { name, storeName, email, phone, location, notes, lines, unavailable } = request;
    const totalCases = lines.reduce((sum, l) => sum + l.cases, 0);
    const line = (label: string, value: string) => `<p style="margin:0 0 8px;font-size:14px;"><strong>${label}:</strong> ${value || "-"}</p>`;
    return {
        subject: `Product Request: ${storeName} (${count(lines.length, "product")})`,
        html: brandedEmail("New Product Request", `
            <div style="background:#f8f4ea;border:1px solid #eadfca;border-radius:12px;padding:18px 18px 10px;margin-bottom:20px;">
                ${line("Store", escapeHtml(storeName))}
                ${line("Name", escapeHtml(name))}
                ${line("Email", escapeHtml(email))}
                ${line("Phone", escapeHtml(phone))}
                ${line("Location", escapeHtml(location))}
            </div>
            <p style="font-size:15px;margin:0 0 8px;"><strong>${count(lines.length, "product")}, ${count(totalCases, "case")}</strong></p>
            ${productTable(request, true)}
            ${unavailable > 0 ? `<p style="font-size:14px;color:#a15c00;">${count(unavailable, "more product")} on their list ${unavailable === 1 ? "isn't" : "aren't"} on the website anymore. Ask them what else they wanted.</p>` : ""}
            ${notes ? `<p style="font-size:14px;margin:0 0 4px;"><strong>Notes:</strong></p><p style="font-size:14px;line-height:1.6;white-space:pre-wrap;margin:0 0 20px;">${escapeHtml(notes)}</p>` : ""}
            <p style="font-size:13px;color:#777;margin:0;">Press Reply to answer ${escapeHtml(name)} directly. Click a product to open it in your admin.</p>
        `),
    };
}

export function requestEmailToStore(request: ProductRequest) {
    return {
        subject: `We received your request: ${count(request.lines.length, "product")}`,
        html: brandedEmail("Request Received", `
            <p style="font-size:15px;line-height:1.7;margin:0 0 16px;">Hi ${escapeHtml(request.name)},</p>
            <p style="font-size:15px;line-height:1.7;margin:0 0 20px;">Thank you for your request. We'll get back to you with pricing and availability for:</p>
            ${productTable(request, false)}
            <p style="font-size:14px;line-height:1.7;margin:0 0 16px;">This is a request, not an order. Nothing is final until we confirm it with you. To change something, just reply to this email.</p>
            <p style="font-size:15px;line-height:1.7;margin:0;">Best regards,<br/><strong>${site.name}</strong><br/>${site.phone}</p>
        `),
    };
}
