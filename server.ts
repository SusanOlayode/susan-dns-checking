import express from 'express';
import cors from 'cors';
import { promises as dns } from 'dns';
import Stripe from 'stripe';

const app = express();
const port = 3001;

// Initialize Stripe (use your secret key from Stripe Dashboard)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_YOUR_KEY_HERE', {
    apiVersion: '2024-12-18.acacia',
});

app.use(cors());
app.use(express.json());

interface CheckResult {
    type: 'SPF' | 'DKIM' | 'DMARC';
    status: 'valid' | 'missing' | 'error';
    data?: string;
    message: string;
    details?: string[];
}

app.post('/api/check', async (req, res) => {
    const { domain, selector } = req.body;

    if (!domain) {
        return res.status(400).json({ error: 'Domain is required' });
    }

    const results: CheckResult[] = [];

    try {
        // 1. Check SPF
        try {
            const txtRecords = await dns.resolveTxt(domain);
            const spfRecord = txtRecords.flat().find(r => r.startsWith('v=spf1'));

            results.push({
                type: 'SPF',
                status: spfRecord ? 'valid' : 'missing',
                data: spfRecord,
                message: spfRecord ? 'SPF record found.' : 'No SPF record found.',
                details: spfRecord ? [
                    spfRecord.includes('-all') ? 'Strict policy (-all) detected.' : 'Soft policy (~all) detected.',
                ] : ['SPF is crucial for preventing spoofing.']
            });
        } catch (e) {
            results.push({ type: 'SPF', status: 'missing', message: 'No SPF record found.' });
        }

        // 2. Check DMARC
        try {
            const dmarcRecords = await dns.resolveTxt(`_dmarc.${domain}`);
            const dmarcRecord = dmarcRecords.flat().find(r => r.startsWith('v=DMARC1'));

            results.push({
                type: 'DMARC',
                status: dmarcRecord ? 'valid' : 'missing',
                data: dmarcRecord,
                message: dmarcRecord ? 'DMARC record found.' : 'DMARC record missing.',
                details: dmarcRecord ? [
                    `Policy: ${dmarcRecord.includes('p=reject') ? 'Reject' : dmarcRecord.includes('p=quarantine') ? 'Quarantine' : 'None'}`
                ] : ['DMARC provides instructions to mail servers.']
            });
        } catch (e) {
            results.push({ type: 'DMARC', status: 'missing', message: 'DMARC record missing.' });
        }

        // 3. Check DKIM
        if (selector) {
            try {
                const dkimRecords = await dns.resolveTxt(`${selector}._domainkey.${domain}`);
                const dkimRecord = dkimRecords.flat().join('');
                results.push({
                    type: 'DKIM',
                    status: 'valid',
                    data: dkimRecord,
                    message: `DKIM record found for selector "${selector}".`,
                    details: ['Authenticated signature detected.']
                });
            } catch (e) {
                results.push({
                    type: 'DKIM',
                    status: 'error',
                    message: `No DKIM record found for selector "${selector}".`
                });
            }
        } else {
            results.push({
                type: 'DKIM',
                status: 'missing',
                message: 'No selector provided for DKIM check.'
            });
        }

        res.json({ results });
    } catch (error) {
        console.error('DNS Lookup Error:', error);
        res.status(500).json({ error: 'Failed to perform DNS lookup' });
    }
});

// Create Stripe Checkout Session
app.post('/api/create-checkout-session', async (req, res) => {
    const { domain } = req.body;

    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: 'DNS Fix Instructions',
                            description: `Get the exact DNS records to fix ${domain}`,
                        },
                        unit_amount: 999, // $9.99
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${req.headers.origin || 'http://localhost:5173'}?session_id={CHECKOUT_SESSION_ID}&domain=${domain}`,
            cancel_url: `${req.headers.origin || 'http://localhost:5173'}`,
            metadata: {
                domain: domain,
            },
        });

        res.json({ sessionId: session.id, url: session.url });
    } catch (error) {
        console.error('Stripe Error:', error);
        res.status(500).json({ error: 'Failed to create checkout session' });
    }
});

// Verify payment session
app.post('/api/verify-payment', async (req, res) => {
    const { sessionId } = req.body;

    try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session.payment_status === 'paid') {
            res.json({
                paid: true,
                domain: session.metadata?.domain
            });
        } else {
            res.json({ paid: false });
        }
    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({ error: 'Failed to verify payment' });
    }
});

// Stripe Webhook (for production use)
app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret || !sig) {
        return res.status(400).send('Webhook signature missing');
    }

    try {
        const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);

        if (event.type === 'checkout.session.completed') {
            const session = event.data.object as Stripe.Checkout.Session;
            console.log('Payment successful for domain:', session.metadata?.domain);
            // Here you could store the payment in a database
        }

        res.json({ received: true });
    } catch (err) {
        console.error('Webhook error:', err);
        res.status(400).send(`Webhook Error: ${err}`);
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
