/** Builds a wa.me link. number must be international format, digits only. */
export function waLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function productEnquiryMessage(productName: string, variant: string, quantity?: number): string {
  const qty = quantity ? ` Quantity: ${quantity}.` : "";
  return `Hello Green India Power, I am interested in ${productName}. Selected variant: ${variant}.${qty} Please share availability and ordering details.`;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
