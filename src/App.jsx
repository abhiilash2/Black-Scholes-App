import React, { useMemo, useState } from "react";

// Standard normal PDF
function normPDF(x) {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

// Standard normal CDF (Abramowitz & Stegun approximation)
function normCDF(x) {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.sqrt(2.0);
  const t = 1.0 / (1.0 + p * absX);
  const y =
    1.0 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);
  return 0.5 * (1.0 + sign * y);
}

// Black–Scholes function
function blackScholes(S, K, r, sigma, T) {
  if (S <= 0 || K <= 0 || sigma <= 0 || T <= 0) {
    return {
      call: NaN,
      put: NaN,
      deltaCall: NaN,
      deltaPut: NaN,
      gamma: NaN,
      vega: NaN,
      thetaCall: NaN,
      thetaPut: NaN,
      rhoCall: NaN,
      rhoPut: NaN,
    };
  }

  const sqrtT = Math.sqrt(T);
  const d1 =
    (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
  const d2 = d1 - sigma * sqrtT;

  const Nd1 = normCDF(d1);
  const Nd2 = normCDF(d2);
  const Nminusd1 = normCDF(-d1);
  const Nminusd2 = normCDF(-d2);

  const discountFactor = Math.exp(-r * T);

  const call = S * Nd1 - K * discountFactor * Nd2;
  const put = K * discountFactor * Nminusd2 - S * Nminusd1;

  const pdfd1 = normPDF(d1);

  const deltaCall = Nd1;
  const deltaPut = Nd1 - 1;
  const gamma = pdfd1 / (S * sigma * sqrtT);
  const vega = S * pdfd1 * sqrtT;
  const thetaCall =
    (-S * pdfd1 * sigma) / (2 * sqrtT) - r * K * discountFactor * Nd2;
  const thetaPut =
    (-S * pdfd1 * sigma) / (2 * sqrtT) + r * K * discountFactor * Nminusd2;
  const rhoCall = K * T * discountFactor * Nd2;
  const rhoPut = -K * T * discountFactor * Nminusd2;

  return {
    call,
    put,
    deltaCall,
    deltaPut,
    gamma,
    vega,
    thetaCall,
    thetaPut,
    rhoCall,
    rhoPut,
  };
}

export default function App() {
  const [S, setS] = useState(100);
  const [K, setK] = useState(100);
  const [r, setR] = useState(0.02);
  const [sigma, setSigma] = useState(0.25);
  const [T, setT] = useState(0.5);
  const [type, setType] = useState("call");

  const results = useMemo(
    () => blackScholes(S, K, r, sigma, T),
    [S, K, r, sigma, T]
  );

  function format(x) {
    if (Number.isNaN(x)) return "—";
    return x.toLocaleString(undefined, { maximumFractionDigits: 6 });
  }

  return (
    <div className="min-h-screen bg-gray-900 text-slate-100 p-6">
      <div className="max-w-4xl mx-auto bg-gray-800/60 backdrop-blur rounded-2xl p-6 shadow-2xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">Black–Scholes Calculator</h1>
          <p className="text-sm text-gray-300 mt-1">
            Calculate European call & put prices and Greeks (annualized).
          </p>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Inputs */}
          <section className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col">
                <span className="text-xs text-gray-300">Spot price (S)</span>
                <input
                  type="number"
                  value={S}
                  onChange={(e) => setS(parseFloat(e.target.value || "0"))}
                  className="mt-1 p-2 rounded bg-gray-900 text-slate-100 border border-gray-700"
                />
              </label>

              <label className="flex flex-col">
                <span className="text-xs text-gray-300">Strike (K)</span>
                <input
                  type="number"
                  value={K}
                  onChange={(e) => setK(parseFloat(e.target.value || "0"))}
                  className="mt-1 p-2 rounded bg-gray-900 text-slate-100 border border-gray-700"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col">
                <span className="text-xs text-gray-300">
                  Risk-free rate (r) — decimal
                </span>
                <input
                  type="number"
                  step="0.0001"
                  value={r}
                  onChange={(e) => setR(parseFloat(e.target.value || "0"))}
                  className="mt-1 p-2 rounded bg-gray-900 text-slate-100 border border-gray-700"
                />
              </label>

              <label className="flex flex-col">
                <span className="text-xs text-gray-300">
                  Volatility (σ) — decimal
                </span>
                <input
                  type="number"
                  step="0.0001"
                  value={sigma}
                  onChange={(e) => setSigma(parseFloat(e.target.value || "0"))}
                  className="mt-1 p-2 rounded bg-gray-900 text-slate-100 border border-gray-700"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 items-end">
              <label className="flex flex-col">
                <span className="text-xs text-gray-300">
                  Time to maturity (T) — years
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={T}
                  onChange={(e) => setT(parseFloat(e.target.value || "0"))}
                  className="mt-1 p-2 rounded bg-gray-900 text-slate-100 border border-gray-700"
                />
              </label>

              <div className="flex gap-2 items-center">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={type === "call"}
                    onChange={() => setType("call")}
                    className="accent-sky-400"
                  />
                  <span className="text-sm">Call</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={type === "put"}
                    onChange={() => setType("put")}
                    className="accent-rose-400"
                  />
                  <span className="text-sm">Put</span>
                </label>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-sm text-gray-300">Quick notes:</p>
              <ul className="text-xs text-gray-400 list-disc list-inside mt-1">
                <li>
                  Inputs expect annualized rates & vol in decimals (0.25 = 25%).
                </li>
                <li>The model prices European options (no early exercise).</li>
                <li>The Greeks are standard Black–Scholes formulas.</li>
              </ul>
            </div>
          </section>

          {/* Output */}
          <section className="space-y-4">
            <div className="bg-gray-900/40 p-4 rounded">
              <h2 className="text-lg font-medium">Price</h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-800 rounded">
                  <div className="text-xs text-gray-400">Call</div>
                  <div className="text-xl font-semibold">
                    {format(results.call)}
                  </div>
                </div>
                <div className="p-3 bg-gray-800 rounded">
                  <div className="text-xs text-gray-400">Put</div>
                  <div className="text-xl font-semibold">
                    {format(results.put)}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/40 p-4 rounded">
              <h2 className="text-lg font-medium">Greeks</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between">
                  <span>Delta (call)</span>
                  <span>{format(results.deltaCall)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delta (put)</span>
                  <span>{format(results.deltaPut)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Gamma</span>
                  <span>{format(results.gamma)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Vega</span>
                  <span>{format(results.vega)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Theta (call/year)</span>
                  <span>{format(results.thetaCall)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Theta (put/year)</span>
                  <span>{format(results.thetaPut)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Rho (call)</span>
                  <span>{format(results.rhoCall)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Rho (put)</span>
                  <span>{format(results.rhoPut)}</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/30 p-3 rounded text-sm text-gray-400">
              Selected price ({type}):{" "}
              <span className="font-medium text-slate-100">
                {type === "call" ? format(results.call) : format(results.put)}
              </span>
            </div>
          </section>
        </main>

        <footer className="mt-6 text-xs text-gray-400">
          Built with React + Tailwind
        </footer>
      </div>
    </div>
  );
}
