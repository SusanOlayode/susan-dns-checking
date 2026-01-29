import { useState } from 'react';
import {
  ShieldCheck,
  Search,
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  Mail,
  Lock,
  Globe,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface RecordResult {
  type: 'SPF' | 'DKIM' | 'DMARC';
  status: 'valid' | 'missing' | 'invalid' | 'warning';
  data?: string;
  message: string;
  details?: string[];
}

const COMMON_DKIM_SELECTORS = ['google', 'default', 'k1', 'mail', 'mandrill', 'sendgrid'];

export default function App() {
  const [domain, setDomain] = useState('');
  const [selector, setSelector] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RecordResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchTXT = async (name: string) => {
    try {
      const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${name}&type=TXT`, {
        headers: { 'Accept': 'application/dns-json' }
      });
      const data = await response.json();
      return data.Answer || [];
    } catch (err) {
      console.error(`Error fetching TXT for ${name}:`, err);
      return [];
    }
  };

  const checkDomain = async () => {
    if (!domain) return;
    setLoading(true);
    setResults(null);
    setError(null);

    try {
      const response = await fetch('http://localhost:3001/api/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ domain, selector }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch from backend');
      }

      const data = await response.json();
      setResults(data.results);
    } catch (err) {
      setError('Backend server is not reachable. Please make sure the server is running on port 3001.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-6 sm:p-12 overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
          <ShieldCheck size={16} />
          <span>Professional Email Infrastructure Tool</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-bold mb-6 tracking-tight">
          Email <span className="premium-gradient-text">Deliverability</span> Checker
        </h1>
        <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
          Verify your domain's authentication records in seconds. Ensure your emails land in the inbox, not the spam folder.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="max-w-3xl w-full glass rounded-xlarge p-8 sm:p-10 shadow-premium mb-12"
      >
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-400 ml-1">Domain Name</label>
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="text"
                  placeholder="example.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-large py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:border-blue-500/50 focus:bg-white/10"
                  onKeyDown={(e) => e.key === 'Enter' && checkDomain()}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-400 ml-1">DKIM Selector (Optional)</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="text"
                  placeholder="e.g. google"
                  value={selector}
                  onChange={(e) => setSelector(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-large py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:border-blue-500/50 focus:bg-white/10"
                />
              </div>
            </div>
          </div>

          <button
            onClick={checkDomain}
            disabled={loading || !domain}
            className="group relative w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-large transition-all shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2 overflow-hidden"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                <span>Run Infrastructure Analysis</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-3xl w-full p-4 rounded-large bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3 mb-8"
          >
            <AlertCircle size={20} />
            <p>{error}</p>
          </motion.div>
        )}

        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {results.map((res, i) => (
              <motion.div
                key={res.type}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-large p-6 border border-white/10 flex flex-col h-full"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 rounded-small bg-white/5 border border-white/10">
                    {res.type === 'SPF' ? <Mail size={20} /> : res.type === 'DKIM' ? <Lock size={20} /> : <ShieldCheck size={20} />}
                  </div>
                  <StatusBadge status={res.status} />
                </div>

                <h3 className="text-xl font-bold mb-2">{res.type}</h3>
                <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                  {res.message}
                </p>

                {res.data && (
                  <div className="mt-auto">
                    <div className="bg-black/20 rounded-small p-3 text-xs font-mono text-gray-500 break-all border border-white/5 mb-4">
                      {res.data}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {res.details?.map((detail, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-gray-500">
                      <div className="mt-1 w-1 h-1 rounded-full bg-blue-500 shrink-0" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mt-auto py-12 text-gray-600 text-sm text-center">
        <p>© 2026 DeliverGuard • Secure Email Infrastructure Analysis</p>
        <p className="mt-2 text-gray-700">Powered by Cloudflare DNS Security</p>
      </footer>
    </div>
  );
}

function StatusBadge({ status }: { status: RecordResult['status'] }) {
  const styles = {
    valid: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    missing: 'bg-red-500/10 text-red-400 border-red-500/20',
    invalid: 'bg-red-500/10 text-red-400 border-red-500/20',
    warning: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  };

  const icons = {
    valid: <CheckCircle2 size={14} />,
    missing: <AlertCircle size={14} />,
    invalid: <AlertCircle size={14} />,
    warning: <Info size={14} />,
  };

  const labels = {
    valid: 'Verified',
    missing: 'Missing',
    invalid: 'Invalid',
    warning: 'Check Required',
  };

  return (
    <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border", styles[status])}>
      {icons[status]}
      <span>{labels[status]}</span>
    </div>
  );
}
