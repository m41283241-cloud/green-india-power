export type Variant = { label: string; price: number };

export type Product = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  features: string[];
  variants: Variant[];
  imageUrl: string;
  /** Claims from the supplier catalogue. Shown as "Supplier catalogue claim", never as Green India Power's own warranty. */
  supplierNote: string;
  featured: boolean;
  published: boolean;
  order: number;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  published: boolean;
  order: number;
};

export type SiteSettings = {
  businessName: string;
  tagline: string;
  slogan: string;
  email: string;
  phone: string;
  /** WhatsApp number in international format, digits only, e.g. 919305745326 */
  whatsappNumber: string;
  heroHeadline: string;
  heroSubheading: string;
  heroImageUrl: string;
  logoUrl: string;
  aboutText: string;
  dealerNote: string;
  seoTitle: string;
  seoDescription: string;
};

export type EnquiryType = "product" | "dealer" | "distributor" | "general";
export type EnquiryStatus = "new" | "contacted" | "closed";

export type Enquiry = {
  id: string;
  type: EnquiryType;
  name: string;
  mobile: string;
  email: string;
  message: string;
  productId: string;
  productName: string;
  variant: string;
  status: EnquiryStatus;
  createdAt?: { toDate: () => Date } | null;
};

export type Testimonial = {
  id: string;
  name: string;
  location: string;
  text: string;
  published: boolean;
  order: number;
};

export type Project = {
  id: string;
  title: string;
  location: string;
  description: string;
  imageUrl: string;
  published: boolean;
  order: number;
};

export type GalleryImage = {
  id: string;
  caption: string;
  imageUrl: string;
  published: boolean;
  order: number;
};
