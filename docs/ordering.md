# Ordering and deliveries

KC gives chefs a quicker way to order and to check deliveries. It doesn't replace the company's link to the supplier: it plugs into it.

## 1. Product codes
Orders need the supplier's product codes. Suppliers already hand them out:
- an **order guide** or "favourites" list from their website,
- a **past invoice** or delivery note,
- a price list from your account manager.

On the **Order** page, tap **Load product codes**. Paste the list (copy the rows from the spreadsheet or the supplier's website, headings included) or choose a CSV file. Excel files need saving as CSV first. KC works out which column is the code, description, pack size, price and category; you can correct any of them before saving.

KC then matches the list to the order sheet, by code where an item already has one, otherwise by name:
- matched items get their code, and the price if the list has one;
- products not on the order sheet can be added with a par of 0, so they're never suggested until you set a par;
- KC lists any of your items it couldn't find, so you can type those codes by hand.

With prices loaded, the Order page shows a running total.

Each site's **account number** with the supplier goes in **Settings › Suppliers**. It's sent with every order and printed on the order file. It isn't copied by set-up links, because every site has its own.

## 2. Sending the order
**Review & send** on the Order page offers:
- **Copy as text**, to paste into the supplier's website or an email;
- **Download file**, a CSV with product code, description, pack, quantity, unit price, account and delivery date, for uploading to a supplier portal or purchasing system;
- **Send order**, when the site has an **order address** (Settings › Sending orders).

### The order address
Real supplier EDI runs between the company and the supplier, usually through the company's purchasing system or an EDI provider. KC doesn't need to speak EDI. It posts each order as plain JSON to an address the company owns, and the company's side passes it on.

```json
{
  "kc": "order", "v": 1,
  "orderRef": "KC-3DAY1USK",
  "site": "Riverside Kitchen", "key": "",
  "supplier": "Brakes", "account": "BR-12345",
  "orderDate": "2026-12-04", "deliveryDate": "2026-12-07",
  "sentBy": "Alex",
  "lines": [ { "code": "990001", "name": "Iceberg lettuce", "pack": "each", "qty": 8, "price": 2.5 } ],
  "total": 56.5
}
```

Reply with JSON. `{"ok": true, "ref": "PO-778"}` confirms the order, and the reference is saved on the order record. `{"ok": false, "error": "Unknown account"}` refuses it, and KC tells the chef and keeps the order open.

**Each order is sent once.** If KC can't tell whether it arrived, it says so and doesn't retry, so an order is never placed twice by accident. The receiver should still ignore a repeated `orderRef`.

Ways to build the receiver:
- **The purchasing system or EDI provider** the company already uses, if it accepts orders over HTTP;
- **Power Automate:** "When an HTTP request is received" → turn the lines into the supplier's format → send it or email it to the supplier's order desk;
- **Google Apps Script**, like the [records receiver](email-backup.md): email the order to the supplier as a CSV and log it in a sheet.

The order address and key travel in the set-up link, so head office sets them once for every site.

## 3. Checking the delivery
On **Goods in**, an expected delivery has **Check it in**, which lists every line from the order. You can also **Load the delivery note**: paste the lines from the supplier's delivery note or invoice (code, description, quantity delivered).

KC compares the note with the order and marks each line:

| Status | Meaning |
|---|---|
| OK | What was ordered arrived |
| Short | Fewer arrived than ordered |
| Missing | Ordered, but not on the note or not delivered |
| Too many | More arrived than ordered |
| Not ordered | On the note, but not on the order |
| Damaged / Substituted | Tap the status to mark it |

Change any quantity with − and +. **All arrived** marks everything as delivered. A delivery with wrong lines can't be simply accepted: the chef chooses **Accept with issues** or **Reject** and records what was done, such as "Credit requested". The record lists every line that wasn't right, which is the evidence for a credit claim.

When the delivery is accepted, what arrived in good condition is added to stock on hand, so the next order starts from the right numbers.
