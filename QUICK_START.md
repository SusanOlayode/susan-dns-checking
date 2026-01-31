# 🚀 Quick Start Guide - DNS App with Stripe Monetization

## What You Need

1. **Stripe Account** (Free test mode)
   - Sign up at: https://dashboard.stripe.com/register
   - Get your test API key from: Developers > API Keys

2. **Two Terminal Windows**
   - One for the backend server
   - One for the frontend app

## Setup Steps

### Step 1: Configure Stripe

1. Create a `.env` file in the root directory:
   ```bash
   STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_KEY_HERE
   ```

2. Or edit `server.ts` line 10 and replace `sk_test_YOUR_KEY_HERE` with your actual key

### Step 2: Start the Backend Server

Open Terminal 1:
```bash
npm run server
```

You should see: `Server running at http://localhost:3001`

### Step 3: Start the Frontend App

Open Terminal 2:
```bash
npm run dev
```

You should see: `Local: http://localhost:5173`

### Step 4: Test the Payment Flow

1. Open http://localhost:5173 in your browser

2. Enter a domain with missing DNS records (e.g., `example.com`)

3. Click "Run Infrastructure Analysis"

4. You'll see the DNS check results

5. If there are missing records, a **Premium Section** appears (blurred)

6. Click the **"Fix My DNS - $9.99"** button

7. You'll be redirected to Stripe Checkout

8. Use this test card:
   - **Card Number**: `4242 4242 4242 4242`
   - **Expiry**: Any future date (e.g., `12/34`)
   - **CVC**: Any 3 digits (e.g., `123`)
   - **ZIP**: Any ZIP code (e.g., `12345`)

9. Click "Pay"

10. You'll be redirected back to your app

11. The DNS fix instructions will be **unlocked** (no more blur!)

## What You'll See

### Before Payment
- ✅ DNS check results (free)
- 🔒 Blurred DNS fix instructions
- 💳 "Fix My DNS - $9.99" button

### After Payment
- ✅ DNS check results
- 🔓 **Unlocked DNS fix instructions**
- ✨ Success message
- 📝 Exact DNS records to add
- 📋 Step-by-step instructions

## Troubleshooting

### Backend not starting?
- Make sure you ran `npm install` first
- Check if port 3001 is available
- Verify your Stripe key is correct

### Payment not working?
- Check browser console for errors
- Verify backend is running on port 3001
- Make sure you're using a test card number

### Instructions not unlocking?
- Check browser console for errors
- Verify the payment was successful in Stripe Dashboard
- Try refreshing the page

## Going Live

When ready for real payments:

1. Switch to **Live Mode** in Stripe Dashboard
2. Get your **Live Secret Key** (starts with `sk_live_`)
3. Update your `.env` file
4. Deploy to production
5. Test with a small real payment first!

## Support

- 📚 Full setup guide: `MONETIZATION_SETUP.md`
- 🔗 Stripe Docs: https://stripe.com/docs
- 🧪 Test Cards: https://stripe.com/docs/testing

---

**Happy monetizing!** 💰✨
