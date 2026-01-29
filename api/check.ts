import type { VercelRequest, VercelResponse } from '@vercel/node';
import { promises as dns } from 'dns';

interface CheckResult {
    type: 'SPF' | 'DKIM' | 'DMARC';
    status: 'valid' | 'missing' | 'error' | 'invalid' | 'warning';
    data?: string;
    message: string;
    details?: string[];
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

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

        res.status(200).json({ results });
    } catch (error) {
        console.error('DNS Lookup Error:', error);
        res.status(500).json({ error: 'Failed to perform DNS lookup' });
    }
}
