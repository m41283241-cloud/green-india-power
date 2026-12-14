# GREEN INDIA POWER – Website and Admin Panel

Kanpur's Trusted Solar Partner. *Smart Solar, Smart Savings.*

**In plain words:** This is the website for GREEN INDIA POWER, a shop selling solar panel cleaning equipment. Customers browse products and prices, and send enquiries. The owner signs in at `/admin` to change prices, products, photos and contact details without touching code. The data is stored in Google Firebase.

A React + TypeScript + Tailwind CSS website with a private admin panel at `/admin`. The admin panel is backed by Firebase Authentication, Cloud Firestore and Firebase Storage. Anything changed in the admin panel is saved to the database and shown on the live site.

---

## 1. What is included

**Public website**
- Home (hero, categories, best sellers, why choose us, advantages, enquiry form, testimonials placeholder)
- About Us, All Products, category pages (Brushes, Accessories, Chemicals, Sprinklers, Solutions)
- Product pages with variant selector, quantity, price total, features, related products, WhatsApp enquiry and JSON-LD structured data
- Projects, Product Gallery, Dealer / Distributor enquiry, Contact Us
- Privacy Policy and Terms and Conditions (draft text, see section 8)
- Sticky navigation, floating WhatsApp button, responsive layouts, SEO titles and meta descriptions, `robots.txt`, `sitemap.xml`

**Admin panel (`/admin`)**
- Secure login (Firebase Auth), owner-only, verified email required, no public registration in the app
- Dashboard with counts and latest enquiries
- Products: add, edit, delete, publish/hide, best-seller flag, display order, prices, add/remove variants, features, supplier notes, photo upload
- Categories, testimonials, projects and gallery photos: add, edit, delete, publish/hide
- Enquiries: view, filter, search, change status, reply on WhatsApp, delete, export CSV
- Website settings: business name, tagline, slogan, email, phone, WhatsApp number, homepage headline and subheading, about text, dealer note, SEO title and description, logo and hero photo upload
- Starting catalogue loader (loads the 14 products from the supplier price list into an empty database)
- Password reset link

**Security**
- `firestore.rules`: only the owner account can write; the public can read only published content; enquiries can be created by anyone with validation, but only the owner can read them
- `storage.rules`: anyone can read site images; only the owner can upload images, max 5 MB, images only

---

## 2. Requirements

- Node.js 18 or newer, npm
- A Google account for the Firebase project
- Firebase CLI (only needed to deploy rules and hosting): `npm install -g firebase-tools`

---

## 3. Run locally

```bash
npm install
cp .env.example .env.local     # then fill in the Firebase values (section 4)
npm run dev                    # http://localhost:5173
```

Without Firebase values the public site still runs, showing the starting catalogue from `src/lib/catalogue.ts`. The admin panel shows a "Firebase is not connected" notice and cannot save.

Other commands:

```bash
npm run typecheck    # TypeScript check
npm run build        # production build into dist/
npm run preview      # serve dist/ locally
```

---

## 4. Firebase setup (one time)

1. **Create the project.** Go to https://console.firebase.google.com, click *Add project*, and name it, for example, `green-india-power`.

2. **Register a web app.** Project settings → *Your apps* → *Web* (`</>`). Copy the config values into `.env.local`:

   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

   These values identify the project and are not secret. Security comes from the rules, so do not commit `.env.local` anyway (it is in `.gitignore`).

3. **Turn on Authentication.** *Build → Authentication → Get started → Sign-in method → Email/Password → Enable.*

4. **Create Firestore.** *Build → Firestore Database → Create database*, production mode, choose a region close to India (e.g. `asia-south1`).

5. **Turn on Storage.** *Build → Storage → Get started* (production mode).

6. **Deploy the security rules.** From the project folder:

   ```bash
   firebase login
   firebase use --add            # select your project
   firebase deploy --only firestore:rules,storage
   ```

   `firebase.json` already points at `firestore.rules` and `storage.rules`.

---

## 5. Create the admin account (one time)

There is no public registration. The only admin is `greenindiapower1@gmail.com`.

1. In the Firebase console: *Authentication → Users → Add user*. Enter `greenindiapower1@gmail.com` and a strong temporary password.
2. Open `http://localhost:5173/admin/login` (or your live `/admin/login`). Sign in with that email and password.
3. The panel will say *Verify your email to continue*. Click **Resend verification email**, open the email from Firebase, then click the link and come back to the panel and click **I have verified, reload**.
4. You are now in the admin dashboard.
5. To change the password later, go to *Website Settings → Admin password → Email password reset link*, or use *Forgot password?* on the login page.
6. Go to *Website Settings → Starting catalogue → Seed starting catalogue* once. It loads the 14 products and 5 categories from your price list. It only runs while the database has no products.

The email must be verified because `firestore.rules` and `storage.rules` check `email_verified == true`. Without verification, no one can write to the database.

**Recommended:** in Google Cloud Console (linked to the same project), set up Identity Platform and turn off public sign-ups, so that nobody else can create accounts in your project. Rules already stop anyone else from writing data.

---

## 6. Database structure

| Collection | Purpose | Key fields |
|---|---|---|
| `products` | Catalogue | `name`, `slug`, `categoryId`, `description`, `features[]`, `variants[{label, price}]`, `imageUrl`, `supplierNote`, `featured`, `published`, `order`, `updatedAt` |
| `categories` | Product categories | `name`, `slug`, `description`, `published`, `order` |
| `enquiries` | Customer enquiries (from website forms) | `type` (`product`/`dealer`/`distributor`/`general`), `name`, `mobile`, `email`, `message`, `productId`, `productName`, `variant`, `status` (`new`/`contacted`/`closed`), `createdAt` |
| `projects` | Projects page | `title`, `location`, `description`, `imageUrl`, `published`, `order` |
| `gallery` | Product gallery photos | `caption`, `imageUrl`, `published`, `order` |
| `testimonials` | Homepage testimonials | `name`, `location`, `text`, `published`, `order` |
| `websiteSettings/main` | Single document with site settings | `businessName`, `tagline`, `slogan`, `email`, `phone`, `whatsappNumber`, `heroHeadline`, `heroSubheading`, `heroImageUrl`, `logoUrl`, `aboutText`, `dealerNote`, `seoTitle`, `seoDescription` |
| `adminUsers` | Reserved for future use. The owner is identified by email in the rules. | – |

**Storage** uploads are saved under `site/products/`, `site/logo/`, `site/hero/`, `site/projects/`, `site/gallery/`.

**Public read rules:** products, categories, projects, gallery and testimonials are readable by anyone only when `published == true`. Settings are readable by anyone (the WhatsApp number and contact details are public anyway).

**Enquiry validation:** the rules check the field list, the mobile number (10 digits starting 6–9), the lengths of text fields, and that the status is `new`. Honeypot and client-side validation also run in the form.

---

## 7. Making changes

| You want to | Where |
|---|---|
| Change a product price or variant | Admin → Products → Edit |
| Add a product | Admin → Products → Add product |
| Hide a product without deleting it | Admin → Products → click the *Published* badge |
| Change WhatsApp number, phone, email | Admin → Website Settings |
| Change homepage headline and text | Admin → Website Settings |
| Change logo or hero photo | Admin → Website Settings |
| Add or hide a category | Admin → Categories & Content |
| Add testimonials, projects, gallery photos | Admin → Categories & Content |
| See and manage enquiries, export CSV | Admin → Enquiries |
| Change page titles and descriptions for search engines | Admin → Website Settings → Search engine |

Every save writes to Firestore, and the live site updates straight away.

---

## 8. Before going live: items to complete

These are deliberately left as placeholders. The site does not invent them.

- [ ] **Domain.** Replace `YOUR-DOMAIN` in `public/robots.txt` and `public/sitemap.xml`.
- [ ] **Product photos.** Upload photos for each product in the admin panel. The supplier's catalogue photos carry the supplier's branding and should not be reused without permission.
- [ ] **Hero photo.** Optionally upload a solar cleaning photo in *Website Settings*. The homepage shows a built-in illustration until then.
- [ ] **Testimonials.** Add real customer testimonials with permission. Placeholders show until then.
- [ ] **About Us.** Add the establishment year, team details and any certifications only if they are true and supplied by the owner.
- [ ] **Privacy Policy and Terms.** The text is a draft. Have the owner or an adviser review it before publishing.
- [ ] **Sprinkler set material.** The supplier catalogue names *Apollo SS-302 steel*, but the fitting in the catalogue photo is marked *SS 304*. Confirm the correct grade with the supplier and update the product in the admin panel.
- [ ] **Warranties.** Supplier warranties and guarantees (Apollo 30-year, timer 1-year, transport replacement) are shown as supplier claims only. Do not present them as Green India Power's own unless you provide them.
- [ ] **Business address.** No address is shown, as none was supplied for GREEN INDIA POWER. The address printed in the supplier catalogue belongs to the supplier and was not used.

---

## 9. Deployment

### Option A: Vercel (simplest)

1. Push this project to GitHub.
2. In Vercel: *Add New → Project*, import the repository.
3. Framework preset: *Vite*. Build command: `npm run build`. Output directory: `dist`.
4. Under *Environment Variables*, add all six `VITE_FIREBASE_*` values from `.env.local`.
5. Deploy. `vercel.json` already sends `/admin` and other routes to the app.
6. Add your domain under *Domains*, then update `robots.txt` and `sitemap.xml`.

### Option B: Firebase Hosting

```bash
npm run build
firebase deploy --only hosting,firestore:rules,storage
```

`firebase.json` serves `dist/` and rewrites all routes to `index.html`.

### GitHub

```bash
git init
git add .
git commit -m "GREEN INDIA POWER website and admin panel"
git branch -M main
git remote add origin https://github.com/<your-account>/green-india-power.git
git push -u origin main
```

`.gitignore` excludes `node_modules`, `dist` and `.env*` files.

---

## 10. Project structure

```
public/                 logo, robots.txt, sitemap.xml
src/
  App.tsx               routes (public site + lazy-loaded admin)
  lib/
    firebase.ts         Firebase initialisation (reads .env.local)
    data.ts             live Firestore hooks (useCollection, useSettings)
    catalogue.ts        starting catalogue and default settings
    validation.ts       enquiry validation and sanitising
    whatsapp.ts         wa.me links and enquiry messages
    types.ts            data shapes
  components/           Layout (nav, footer, WhatsApp button), ProductCard, EnquiryForm, Logo
  pages/                Home, Products, ProductDetail, OtherPages (About, Projects, Gallery, Dealer, Contact, Legal)
  admin/                AdminAuth (login + guard), AdminLayout, ProductsAdmin, ContentAdmin,
                        EnquiriesAdmin, SettingsAdmin, AdminRoutes, adminShared
firestore.rules         database security rules
storage.rules           image upload rules
firebase.json           Firebase Hosting and rules configuration
vercel.json             SPA routing for Vercel
```

---

## 11. Testing status

Checked in this build:
- TypeScript type-check passes; production build passes.
- Headless browser test of the built site: home page, all 14 products listed, product pages and variant price calculation, category pages, empty-category message, 404 product page, contact form validation, and `/admin` redirecting to the login page when signed out.

Not yet tested (needs your Firebase project):
- Admin sign-in, email verification and access control
- Creating, editing and deleting products and settings, and seeing them change on the public site
- Enquiry form submission to Firestore, and the rules rejecting bad data
- Image uploads to Storage
- Deployed rules with the Firebase emulator
