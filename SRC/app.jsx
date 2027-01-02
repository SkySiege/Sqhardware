import React, { useState } from 'react';
import {
  Cpu,
  BatteryCharging,
  Zap,
  ShieldCheck,
  Mail,
  Download,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  X,
  FileJson,
  FileSpreadsheet,
  Info,
  Thermometer,
  Activity
} from 'lucide-react';

const GOPCB_PROMPT = `Design and review a production-ready PCB layout for "sqhardware.pl — SQ-PWM (Rev 1)", a standalone low-power display power bank with live telemetry and dual 33W USB-C PD capability (up to 66W combined).

Battery & capacity targets:
- Target capacity: 37 Wh (10,000 mAh nominal) minimum for Rev 1, or 55-74 Wh (15,000-20,000 mAh) for sustained dual 33W loads.
- Prefer multi-cell / balanced pack architecture (or high-discharge parallel cells with proper protection/BMS) so high-wattage draw does not sag voltage or overheat the battery pack.

Core hardware blocks & requirements:
- Power & charging: Dual 33W USB-C PD power paths (clearly specify whether independent buck-boost controllers or shared dynamic power allocation is used), battery protection, and NTC thermal monitoring placed near both the cell pack and switching stages.
- Telemetry & UI: Compact OLED display connector/footprint showing Voltage (V), Current (A), Wattage (W), IN/OUT direction, and cell temperature; single tactile wake button (~10s readout before returning to deep sleep).
- Standby efficiency: Keep quiescent current as low as possible for deep-sleep standby.

Layout & manufacturability guidelines:
- Standard 1.6 mm FR-4 board thickness (confirm mechanical clearance with enclosure, dual USB-C ports, wake button, and OLED).
- Copper weight: 2 oz copper preferred for high-current battery and PD power paths (minimum 1 oz only if heavily reinforced with wide pours, busbars, and dense thermal/current stitching vias).
- Surface finish: ENIG (preferred for fine-pitch pads/QFN/USB-C) or Lead-Free HASL.
- Solder mask: Matte black or dark charcoal with crisp white silkscreen marking polarity, test points, pin headers, and "sqhardware.pl SQ-PWM Rev 1".
- Route current-sense and NTC traces cleanly away from high-current switching nodes; keep USB-C high-speed/CC pairs short and clean.

Deliverables / checks:
1. Run full DRC / ERC check (zero unconnected nets, clearances and current density valid).
2. Verify all footprints against real datasheets (USB-C receptacles, inductors, MOSFETs/PD ICs, button, OLED pinout, and thermal pads).
3. Export complete fabrication package: Gerber files, NC Drill, BOM, and Pick-and-Place (CPL) ready for GoPCB review.`;

export default function App() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState('37 Wh (10,000 mAh)');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [orders, setOrders] = useState([]);
  const [imgError, setImgError] = useState(false);
  const [legalModal, setLegalModal] = useState(null);

  const validate = () => {
    const newErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      newErrors.name = 'Enter your name (at least 2 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      newErrors.email = 'Enter a valid email address.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }

    const order = {
      id: `SQ-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      product: 'SQ-PWM (Rev 1)',
      variant,
      qty: Number(qty),
      name: name.trim(),
      email: email.trim(),
      note: note.trim(),
      funding: 'Voucher-based support only'
    };

    setOrders((prev) => [order, ...prev]);

    const subject = encodeURIComponent(`[SQ-PWM Rev 1 Reservation] ${order.id} — ${order.name}`);
    const body = encodeURIComponent(
      `Order ID: ${order.id}\nProduct: SQ-PWM (Rev 1)\nTarget Capacity: ${order.variant}\nQuantity: ${order.qty}\nName: ${order.name}\nEmail: ${order.email}\nNote: ${order.note || 'None'}\nSupport Model: Voucher-based only (no bank/crypto/PayPal)\n`
    );
    window.location.href = `mailto:sqhardware.pl@gmail.com?subject=${subject}&body=${body}`;
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(GOPCB_PROMPT);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      setCopiedPrompt(false);
    }
  };

  const exportJSON = () => {
    const dataStr = JSON.stringify(orders, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sqhardware-reservations.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const headers = ['id', 'timestamp', 'product', 'variant', 'qty', 'name', 'email', 'note', 'funding'];
    const rows = orders.map((o) =>
      headers.map((h) => `"${String(o[h] || '').replace(/"/g, '""')}"`).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sqhardware-reservations.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0b0d10] text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#0b0d10]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <span className="font-mono text-sm font-bold tracking-tight text-white">sqhardware.pl</span>
              <span className="ml-2 hidden rounded-full border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-400 sm:inline-block">
                @sq_siege
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-5 text-xs font-medium text-zinc-400">
            <a href="#hardware" className="transition hover:text-white">Hardware</a>
            <a href="#reserve" className="transition hover:text-white">Reserve</a>
            <a href="#gopcb" className="transition hover:text-white">GoPCB RFQ</a>
            <a
              href="mailto:sqhardware.pl@gmail.com"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-zinc-200 transition hover:border-emerald-500/50 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-emerald-400" />
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero */}
        <section className="mb-16 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Open Hardware Prototypes · Zero Trackers
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Telemetry power banks &amp; ESP32 hardware prototypes.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-zinc-400 sm:text-lg">
            Built independently under <span className="font-mono text-zinc-200">sqhardware.pl</span>. Reserve prototype builds, inspect PCB specs, or grab the production RFQ prompt. Voucher-based support only — no cloud accounts, no analytics, no payment gateways.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#reserve"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
            >
              <BatteryCharging className="h-4 w-4" />
              Reserve SQ-PWM Rev 1
            </a>
            <a
              href="#hardware"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-500"
            >
              View Boards
            </a>
          </div>
        </section>

        {/* Hardware Showcase */}
        <section id="hardware" className="mb-16">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-bold text-white sm:text-2xl">Active Hardware Projects</h2>
              <p className="mt-1 text-sm text-zinc-400">Current PCB revisions and target specifications.</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* SQ-PWM Rev 1 */}
            <article className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 transition hover:border-emerald-500/40">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                    REV 1 · IN DESIGN
                  </span>
                  <Zap className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">SQ-PWM (Rev 1)</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Standalone low-power display power bank with live V/A/W telemetry, IN/OUT direction readout, and dual 33W USB-C PD ports (up to 66W combined).
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-zinc-800 bg-[#0b0d10] p-3">
                    <dt className="text-zinc-500">Output Power</dt>
                    <dd className="mt-1 font-mono font-semibold text-zinc-100">2× 33W USB-C PD</dd>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-[#0b0d10] p-3">
                    <dt className="text-zinc-500">Target Capacity</dt>
                    <dd className="mt-1 font-mono font-semibold text-zinc-100">37 – 74 Wh</dd>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-[#0b0d10] p-3">
                    <dt className="text-zinc-500">PCB Stackup</dt>
                    <dd className="mt-1 font-mono font-semibold text-zinc-100">1.6mm · 2 oz Cu</dd>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-[#0b0d10] p-3">
                    <dt className="text-zinc-500">Surface Finish</dt>
                    <dd className="mt-1 font-mono font-semibold text-zinc-100">ENIG / HASL</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-zinc-800/80 pt-4 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-emerald-400" />
                  OLED Wake (~10s) + Deep Sleep
                </span>
                <a href="#reserve" className="font-medium text-emerald-400 hover:text-emerald-300">
                  Reserve →
                </a>
              </div>
            </article>

            {/* SQIII-meteo Rev 3 */}
            <article className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 transition hover:border-emerald-500/40">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-mono text-[11px] font-semibold text-zinc-300">
                    REV 3 · PROTOTYPE
                  </span>
                  <Thermometer className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">SQIII-meteo (Rev 3)</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Compact ESP32-C3 portable weather &amp; telemetry node with dedicated wake button, USB-C charging path, and I²C sensor expansion header.
                </p>

                <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-[#0b0d10] p-3">
                  {!imgError ? (
                    <img
                      src="/16583.jpg"
                      alt="SQIII-meteo Rev 3 PCB layout"
                      onError={() => setImgError(true)}
                      className="max-h-[260px] w-auto rounded-lg object-contain"
                    />
                  ) : (
                    <div className="flex h-[200px] w-full flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 text-center text-xs text-zinc-500">
                      <Cpu className="mb-2 h-6 w-6 text-zinc-600" />
                      <span>SQIII-meteo PCB preview (16583.jpg)</span>
                      <span className="mt-1 text-[10px] text-zinc-600">Place 16583.jpg in /public</span>
                    </div>
                  )}
                  <span className="mt-3 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 font-mono text-[11px] text-zinc-400">
                    50 × 80 mm · 2 layers · 40 parts
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Reservation Form */}
        <section id="reserve" className="mb-16 grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className={`rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 sm:p-8 ${shake ? 'animate-shake' : ''}`}>
              <h2 className="text-xl font-bold text-white">Reserve SQ-PWM (Rev 1)</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Submits a reservation draft via your mail client (<span className="font-mono text-zinc-300">sqhardware.pl@gmail.com</span>) and saves a local record for export.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Name / Handle *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors({ ...errors, name: null });
                      }}
                      placeholder="e.g. Alex / @handle"
                      className={`w-full rounded-xl border bg-[#0b0d10] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition ${
                        errors.name ? 'border-rose-500/70 focus:border-rose-500' : 'border-zinc-700 focus:border-emerald-500'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                        <AlertCircle className="h-3.5 w-3.5" /> {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Email *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors({ ...errors, email: null });
                      }}
                      placeholder="you@example.com"
                      className={`w-full rounded-xl border bg-[#0b0d10] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition ${
                        errors.email ? 'border-rose-500/70 focus:border-rose-500' : 'border-zinc-700 focus:border-emerald-500'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                        <AlertCircle className="h-3.5 w-3.5" /> {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Capacity Target</label>
                    <select
                      value={variant}
                      onChange={(e) => setVariant(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-[#0b0d10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                    >
                      <option>37 Wh (10,000 mAh)</option>
                      <option>55 Wh (15,000 mAh)</option>
                      <option>74 Wh (20,000 mAh)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                      className="w-full rounded-xl border border-zinc-700 bg-[#0b0d10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Technical Note (optional)</label>
                  <textarea
                    rows="3"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Enclosure preference, cell type (21700 vs Li-Po), questions..."
                    className="w-full rounded-xl border border-zinc-700 bg-[#0b0d10] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
    
