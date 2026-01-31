# DNS App Monetization Setup

## Overview
Your DNS app now includes Stripe payment integration to monetize DNS fix instructions. Users can see their DNS issues for free, but must pay $9.99 to unlock the exact DNS records and step-by-step fix instructions.

## Features Implemented

### Frontend (React)
- ✅ Blurred DNS fix instructions section (using Tailwind's `blur-sm`)
- ✅ "Fix My DNS - $9.99" payment button
- ✅ Payment verification on page return from Stripe
- ✅ Automatic unlock of instructions after successful payment
- ✅ Premium UI with lock overlay and success state

### Backend (Express)
- ✅ Stripe Checkout Session endpoint (`/api/create-checkout-session`)
- ✅ Payment verification endpoint (`/api/verify-payment`)
- ✅ Webhook handler for production use (`/api/webhook`)

## Setup Instructions

### 1. Get Your Stripe API Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/register)
2. Create a free account (no credit card required for test mode)
3. Navigate to **Developers > API Keys**
4. Copy your **Secret Key** (starts with `sk_test_`)

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_SECRET_KEY_HERE
```

### 3. Update server.ts

The server is already configured, but make sure to replace the placeholder key:
- Open `server.ts`
- Find line with `sk_test_YOUR_KEY_HERE`
- Replace with your actual Stripe secret key (or use the `.env` file)

### 4. Test the Payment Flow

#### Test Mode (No Real Money)
1. Start your backend server:
   ```bash
   npm run dev
   ```

2. In another terminal, start the frontend:
   ```bash
   npm run dev
   ```

3. Check a domain with missing DNS records (e.g., `example.com`)

4. Click the "Fix My DNS - $9.99" button

5. Use Stripe's test card numbers:
   - **Success**: `4242 4242 4242 4242`
   - **Decline**: `4000 0000 0000 0002`
   - **Any future expiry date (e.g., 12/34)**
   - **Any 3-digit CVC**
   - **Any ZIP code**

6. After successful payment, you'll be redirected back and the DNS fix instructions will be unlocked!

## How It Works

### Payment Flow

1. **User checks domain** → Sees DNS issues
2. **Premium section appears** → Shows blurred fix instructions
3. **User clicks "Fix My DNS"** → Redirected to Stripe Checkout
4. **User completes payment** → Redirected back with `session_id` in URL
5. **App verifies payment** → Calls `/api/verify-payment`
6. **Instructions unlock** → Blur removed, full access granted

### Webhook (Production)

For production, set up a webhook to track payments:

1. Go to **Developers > Webhooks** in Stripe Dashboard
2. Add endpoint: `https://yourdomain.com/api/webhook`
3. Select event: `checkout.session.completed`
4. Copy the webhook secret (starts with `whsec_`)
5. Add to `.env`: `STRIPE_WEBHOOK_SECRET=whsec_...`

## Pricing

Current price: **$9.99 USD**

To change the price, edit `server.ts`:
```typescript
unit_amount: 999, // $9.99 (amount in cents)
```

## Security Notes

- ✅ Never commit `.env` file to Git
- ✅ Use environment variables for API keys
- ✅ Webhook signature verification included
- ✅ Payment verification before unlocking content

## Going Live

When ready for production:

1. Switch to **Live Mode** in Stripe Dashboard
2. Get your **Live Secret Key** (starts with `sk_live_`)
3. Update `.env` with live keys
4. Set up webhook with live endpoint
5. Test with real card (small amount first!)

## Support

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Webhook Guide](https://stripe.com/docs/webhooks)

---

**Ready to monetize!** 🚀💰
