# PixelMart Frontend

The frontend application for **PixelMart**, a multi-vendor digital products marketplace where buyers can discover, purchase, and download digital products, while creators can manage their products and sales.

## Features

- Responsive marketplace homepage.
- User authentication with email/password and Google OAuth.
- Role-based buyer, seller, and admin dashboards.
- Product exploration and product detail pages.
- Product search and discovery.
- Shopping cart and checkout.
- SSLCommerz payment result pages.
- Secure digital product purchasing and downloads.
- Seller product and sales management.
- Admin marketplace management.
- AI-powered product recommendations through the AI Product Curator.
- Featured products, trending products, and featured creators.
- Customer reviews.
- Reusable components and shared navigation.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework and routing |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Better Auth | Authentication client |
| Motion | Animations and transitions |
| Recharts | Charts and data visualization |
| Lucide React | Icons |

## Project Architecture

The frontend follows the Next.js App Router architecture.

```text
pixelmart-client/
├── public/
├── src/
│   ├── app/
│   │   ├── checkout/
│   │   ├── dashboard/
│   │   │   ├── admin/
│   │   │   ├── buyer/
│   │   │   └── seller/
│   │   ├── explore/
│   │   ├── login/
│   │   ├── payment/
│   │   │   ├── cancelled/
│   │   │   ├── failed/
│   │   │   ├── pending/
│   │   │   └── success/
│   │   ├── products/
│   │   │   └── [id]/
│   │   ├── register/
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── cart/
│   │   ├── home/
│   │   ├── layout/
│   │   └── products/
│   └── lib/
│       ├── auth-client.ts
│       └── products.ts
├── .env.example
├── package.json
└── README.md
```

### Main Directories

- **app:** Application pages, layouts, and route definitions.
- **components:** Reusable interface components.
- **components/home:** Homepage sections and the 3D product showcase.
- **components/layout:** Navigation, footer, and AI Product Curator.
- **components/cart:** Shopping cart interface.
- **components/products:** Reusable product components.
- **lib:** Authentication client and API data-fetching utilities.
- **public:** Static assets.

## Getting Started

### Prerequisites

- Node.js
- npm
- PixelMart backend API running locally or deployed.
- Environment variables configured.

### Installation

Clone the repository:

```bash
git clone https://github.com/Soha-Tabassom-Supre/pixelmart-client.git
```

Navigate into the project:

```bash
cd pixelmart-client
```

Install dependencies:

```bash
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the environment variables before starting the application.

### Run Locally

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### Production Build

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

Run ESLint:

```bash
npm run lint
```

## Environment Variables

The frontend requires the following environment variable:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the PixelMart backend API |

### Example

For local development:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

For production, configure it with the deployed backend URL.

**Security:** Variables prefixed with `NEXT_PUBLIC_` are exposed to browser-side code. Never place passwords, private API keys, database credentials, or authentication secrets in public frontend variables.

`BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` belong to the backend authentication configuration and should be maintained on the backend server.

## Backend Integration

The frontend communicates with the PixelMart Express API.

The backend provides:

- Authentication and user management.
- Product and category data.
- Shopping cart and order management.
- Payment processing.
- Digital product downloads.
- Reviews and ratings.
- Buyer, seller, and admin dashboards.
- AI product recommendations.

The frontend uses `NEXT_PUBLIC_API_URL` as the backend base URL.

Product data is retrieved through shared API functions in:

```text
src/lib/products.ts
```

These functions retrieve:

- All products.
- Featured products.
- Trending products.
- Featured creators.
- Customer reviews.

## Authentication

PixelMart uses Better Auth for authentication.

The frontend authentication client is configured in:

```text
src/lib/auth-client.ts
```

The client uses:

- Better Auth React integration.
- JWT client plugin.
- Backend authentication URL.
- Cookie credentials for authentication requests.

The backend handles authentication, JWT generation, and authorization.

Supported authentication methods:

- Email and password.
- Google OAuth.

## Application Routes

The following routes are implemented in the frontend.

| Route | Description |
|---|---|
| `/` | Marketplace homepage |
| `/explore` | Explore digital products |
| `/products/[id]` | Product details |
| `/login` | User login |
| `/register` | User registration |
| `/checkout` | Checkout page |
| `/dashboard/buyer` | Buyer dashboard |
| `/dashboard/seller` | Seller dashboard |
| `/dashboard/admin` | Admin dashboard |
| `/payment/success` | Successful payment result |
| `/payment/failed` | Failed payment result |
| `/payment/cancelled` | Cancelled payment result |
| `/payment/pending` | Pending payment result |

## Main UI Components

### Homepage

The homepage is composed of reusable sections:

- Hero section with product search.
- 3D product showcase.
- Featured products.
- Trending products.
- Featured creators.
- Customer reviews.
- How It Works.
- Become a Seller.
- Why PixelMart.

### Shared Layout

The shared layout contains:

- Site navigation.
- Footer.
- Shopping cart drawer.
- AI Product Curator drawer.

### Product Components

Reusable product components display marketplace product information and provide navigation to product detail pages.

## AI Product Curator

PixelMart includes an AI-powered product recommendation feature.

The frontend provides an AI Product Curator interface that communicates with the backend recommendation API.

The backend uses Google Gemini to generate recommendations and validates the recommended products against actual marketplace products.

The frontend recommendation interface is implemented in:

```text
src/components/layout/AICuratorDrawer.tsx
```

## Styling and Design

The application uses Tailwind CSS 4 for styling.

The interface uses a consistent visual design with:

- Orange: `#F97316`
- Blue: `#1D4ED8`
- Teal: `#0F766E`
- Neutral background and border colors.

Motion is used for interface animations and transitions.

## Error Handling

The frontend includes:

- Application-level error handling through `error.tsx`.
- Custom not-found handling through `not-found.tsx`.
- API response validation and error checks in data-fetching functions.

## Deployment

The frontend is deployed on Vercel.

### Deployment Steps

1. Push the frontend repository to GitHub.
2. Import the repository into Vercel.
3. Configure the `NEXT_PUBLIC_API_URL` environment variable.
4. Set the production value to the deployed PixelMart backend URL.
5. Deploy the application.
6. Configure the backend `FRONTEND_URL` with the deployed frontend origin.
7. Verify authentication, product loading, checkout, and payment flows.

## Repository

GitHub: https://github.com/Soha-Tabassom-Supre/pixelmart-client

---

**PixelMart Frontend** — A marketplace experience connecting digital creators with buyers.