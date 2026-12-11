# Wanderlust

> A full-stack accommodation-listing platform (Airbnb-style) where users can discover, list, review and book stays with secure online payments, featuring an **AI-powered search concierge** that understands natural-language queries.

**🔗 Live Demo: [wanderlust-lkwa.onrender.com/listings](https://wanderlust-lkwa.onrender.com/listings)**

> ⏳ *Note: the app is hosted on a free tier that sleeps after inactivity. Hence, the first load may take ~30–50 seconds to wake up, then it's fast.*

---

## Overview

Wanderlust is a server-rendered web application where travelers can browse property listings, view them on an interactive map, read and write reviews, create their own listings with image uploads**, and book stays for selected dates through a secure online payment flow**. Beyond standard search, it includes a **Retrieval-Augmented Generation (RAG) concierge**: type something like *"a cozy mountain cabin in India"* and the app semantically ranks matching listings and generates a natural-language recommendation.

---

## Features

- **Full CRUD for listings** — create, read, update, and delete stays, with image uploads handled via Cloudinary.
- **Authentication & authorization** — sign up / log in with Passport.js; only a listing's owner can edit or delete it, and only logged-in users can review.
- **Reviews & ratings** — users leave star ratings and comments, with author-only deletion.
- **Interactive maps** — each listing is geocoded and displayed on a Mapbox map.
- **AI Search Concierge (RAG)** — semantic, natural-language search that retrieves relevant listings and generates a tailored recommendation.
- **Responsive UI** — built with Bootstrap 5, works across mobile and desktop.
- **Flash messaging & robust error handling** — clear user feedback and centralized error middleware.
- **Booking flow with a date-range calendar** — guests pick check-in/check-out dates (Litepicker), then see a summary with nights, per-night price, 18% GST, and total.
- **Online payments (Razorpay)** — server-side order creation, the Razorpay Checkout popup, and HMAC-SHA256 signature verification, with bookings tracked through a `pending → confirmed / failed` lifecycle.
- **Automated tests** — a Jest + Supertest suite covering the listings and order-creation endpoints, including authenticated requests.

---

## The AI Concierge (RAG) — How It Works

The search feature combines classic retrieval with a language model:

1. **Embeddings (local, cost-efficient):** Each listing is converted into a 384-dimension vector using the `all-MiniLM-L6-v2` model via **Hugging Face Transformers.js** (run locally), so high-volume embedding is free.
2. **Retrieval (hybrid search):** A user's query is embedded and compared against stored listing vectors using **cosine similarity**, combined with a structured filter on location/country for accuracy.
3. **Generation:** The top-ranked listings are passed as context to the **Groq API** (`openai/gpt-oss-20b`), which produces a grounded, conversational recommendation.

This design keeps costs low — only the low-volume generation step hits a paid API, while the high-volume embedding runs locally.

## The Payment & Booking Flow — How It Works

1. **Select dates** → the guest picks a check-in/check-out range and sees a booking summary (nights × price + 18% GST).
2. **Create order** → the backend reads the listing's price *from the database* (never the client), creates a `pending` booking, and creates a matching Razorpay order.
3. **Pay** → the Razorpay Checkout popup opens and the guest pays.
4. **Verify** → the backend recomputes the HMAC-SHA256 signature (`order_id | payment_id`) and only confirms the booking on a match.
5. **Fail gracefully** → a failed payment marks the booking `failed` and shows the decline reason.

**Security:** the Razorpay secret stays server-side, the amount is derived from the trusted DB price, and the signature is verified on the backend before any booking is confirmed.

**How to test:** The app runs in Razorpay test mode, therefore, no real money is charged. On the Razorpay pop-up, select "Netbanking" and choose any bank. After that select the output of the transaction -> "Success" OR "Failure". 
(Avoid the card option since test cards are often rejected as "international.")

---

## Tech Stack

| Layer | Technologies |
|--|--|
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose (MongoDB Atlas in production) |
| **Templating** | EJS, ejs-mate |
| **Authentication** | Passport.js, passport-local-mongoose, express-session, connect-mongo |
| **Image Uploads** | Cloudinary, Multer |
| **Maps** | Mapbox |
| **AI / Search** | Hugging Face Transformers.js (embeddings), Groq API (generation) |
| **Validation** | Joi |
| **Frontend** | Bootstrap 5 |
| **DevOps** | Docker, Render |
| **Payments** | Razorpay (order creation, Checkout, signature verification) |
| **Date Picker** | Litepicker |
| **Testing** | Jest, Supertest |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- A [MongoDB](https://www.mongodb.com/atlas) database (local or Atlas)
- Accounts/API keys for **Cloudinary**, **Mapbox**, **Groq** and **Razorpay** (test keys are fine)

### Installation

```bash
# Clone the repository
git clone https://github.com/PranavBhandawat/Wanderlust.git
cd Wanderlust

# Install dependencies
npm install
```

### Environment Variables

Create a `.env` file in the project root with the following keys (this file is gitignored — never commit your secrets):

```env
ATLASDB_URL=your_mongodb_connection_string
SECRET=your_session_secret

CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

MAP_TOKEN=your_mapbox_token
GROQ_API_KEY=your_groq_api_key

RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```

> Adjust the Cloudinary variable names to match those referenced in your `cloudConfig.js`.

### Seed the Database (optional)

To populate the database with sample listings and generate their embeddings:

```bash
node init/index.js            # seed sample listings
node init/embedListings.js    # generate embeddings for AI search
```

### Run the App

```bash
# Development (with auto-reload)
npx nodemon app.js

# Or standard start
node app.js
```

Visit **http://localhost:8080/listings** in your browser.

---

## Running with Docker

```bash
# Build and run with Docker Compose
docker-compose up --build
```

The app is containerized via the included `Dockerfile` and deployed to **Render**, which rebuilds and redeploys automatically on every push to `main`.

---

## Project Structure

```
Wanderlust/
├── controllers/          # Route logic (listings, reviews, users, booking)
├── init/                 # DB seeding & embedding scripts
├── models/               # Mongoose schemas (listing, review, user, booking)
├── public/
│   ├── css/              # Stylesheets
│   └── javascript/       # Client-side JS (booking/payment, edit form, etc.)
├── routes/               # Express routers
├── tests/                # Jest + Supertest test suite
├── utils/                # Helpers (RAG: embeddings, retrieve, generate; error handling)
├── views/
│   ├── includes/         # Partials (navbar, flash, footer)
│   ├── layouts/          # Boilerplate layout
│   ├── listings/         # Listing pages (index, show, new, edit, booking)
│   ├── users/            # Auth pages (login, signup)
│   └── error.ejs         # Error page
├── app.js                # App entry point
├── cloudConfig.js        # Cloudinary configuration
├── razorpayConfig.js     # Razorpay SDK instance
├── middleware.js         # Custom middleware (auth checks, validation)
├── schema.js             # Joi validation schemas
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .gitignore
└── package.json
```

---

## Roadmap

- [ ] Availability & date-blocking (prevent double-bookings)
- [ ] Auto-cleanup of abandoned `pending` bookings (TTL index)
- [ ] Host payouts via Razorpay Route
- [ ] Google OAuth sign-in
- [ ] Automated testing in CI (GitHub Actions)

---

## Acknowledgements

Built as a major project while following the **Apna College** Full-Stack Web Development curriculum, extended with an **original RAG-based AI search feature**, a **complete booking & payment system (Razorpay)**, **automated testing**, **tag-based filters**, **authorization-based ability to post reviews**, **various UI-based changes etc**.

---

## Author

**Pranav Bhandawat**
