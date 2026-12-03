  'use client';

import { useEffect, useMemo, useState } from 'react';

type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  supplierCost: number;
  suggestedPrice: number;
  demandScore: number;
  competitionScore: number;
  trendScore: number;
  source: 'Sample data';
};

const PRODUCTS: Product[] = [
  { id: 'earbuds', name: 'Wireless Earbuds', category: 'Electronics', description: 'Compact everyday audio accessory.', supplierCost: 8, suggestedPrice: 24.99, demandScore: 78, competitionScore: 82, trendScore: 72, source: 'Sample data' },
  { id: 'blender', name: 'Portable Blender', category: 'Home & Kitchen', description: 'Portable drink and smoothie blender.', supplierCost: 12, suggestedPrice: 34.99, demandScore: 75, competitionScore: 58, trendScore: 80, source: 'Sample data' },
  { id: 'lamp', name: 'LED Desk Lamp', category: 'Home & Kitchen', description: 'Adjustable lighting for desks and study spaces.', supplierCost: 9, suggestedPrice: 29.99, demandScore: 69, competitionScore: 52, trendScore: 67, source: 'Sample data' },
  { id: 'stand', name: 'Phone Stand', category: 'Accessories', description: 'Foldable stand for phones and small devices.', supplierCost: 3, suggestedPrice: 14.99, demandScore: 70, competitionScore: 76, trendScore: 61, source: 'Sample data' },
  { id: 'petbrush', name: 'Pet Grooming Brush', category: 'Pet Supplies', description: 'Reusable grooming accessory for pet owners.', supplierCost: 4, suggestedPrice: 17.99, demandScore: 82, competitionScore: 48, trendScore: 74, source: 'Sample data' },
  { id: 'bands', name: 'Resistance Bands', category: 'Sports', description: 'Portable exercise bands for home workouts.', supplierCost: 5, suggestedPrice: 19.99, demandScore: 73, competitionScore: 63, trendScore: 70, source: 'Sample data' },
  { id: 'makeupbag', name: 'Travel Makeup Bag', category: 'Beauty', description: 'Travel organiser for cosmetics and toiletries.', supplierCost: 6, suggestedPrice: 21.99, demandScore: 67, competitionScore: 55, trendScore: 65, source: 'Sample data' },
  { id: 'watch', name: 'Smart Watch', category: 'Electronics', description: 'Wearable device concept for product research.', supplierCost: 18, suggestedPrice: 49.99, demandScore: 80, competitionScore: 91, trendScore: 77, source: 'Sample data' },
  { id: 'organizer', name: 'Drawer Organizer', category: 'Home & Kitchen', description: 'Simple storage solution for home organisation.', supplierCost: 7, suggestedPrice: 22.99, demandScore: 71, competitionScore: 46, trendScore: 63, source: 'Sample data' },
  { id: 'bottle', name: 'Insulated Water Bottle', category: 'Sports', description: 'Reusable bottle for daily hydration.', supplierCost: 8, suggestedPrice: 25.99, demandScore: 84, competitionScore: 79, trendScore: 81, source: 'Sample data' },
  { id: 'backpack', name: 'Travel Backpack', category: 'Fashion', description: 'Everyday bag with travel-friendly storage.', supplierCost: 16, suggestedPrice: 44.99, demandScore: 76, competitionScore: 66, trendScore: 71, source: 'Sample data' },
  { id: 'plantpot', name: 'Self-Watering Planter', category: 'Home & Kitchen', description: 'Planter designed to simplify plant care.', supplierCost: 7, suggestedPrice: 23.99, demandScore: 65, competitionScore: 43, trendScore: 68, source: 'Sample data' },
];

const CATEGORIES = ['All', ...Array.from(new Set(PRODUCTS.map((p) => p.category)))];
const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number.isFinite(value) ? value : 0);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function opportunityScore(product: Product) {
  // A transparent illustrative score: higher demand/trend and lower competition score better.
  return Math.round(product.demandScore * 0.4 + (100 - product.competitionScore) * 0.3 + product.trendScore * 0.3);
}

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <div className="metric"><span className="muted">{label}</span><strong>{value}</strong>{hint && <small className="muted">{hint}</small>}</div>;
}

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('score');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('research');
  const [supplierCost, setSupplierCost] = useState('10');
  const [shippingCost, setShippingCost] = useState('3');
  const [otherCosts, setOtherCosts] = useState('1');
  const [sellingPrice, setSellingPrice] = useState('29.99');
  const [feePercent, setFeePercent] = useState('3');
  const [adCost, setAdCost] = useState('5');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('productscope-saved-v2');
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setSavedIds(parsed.filter((x): x is string => typeof x === 'string'));
      }
    } catch {
      // Ignore invalid local browser storage and continue with an empty saved list.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem('productscope-saved-v2', JSON.stringify(savedIds));
  }, [savedIds, loaded]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = PRODUCTS.filter((p) =>
      (category === 'All' || p.category === category) &&
      (!q || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) => {
      if (sortBy === 'demand') return b.demandScore - a.demandScore;
      if (sortBy === 'competition') return a.competitionScore - b.competitionScore;
      if (sortBy === 'trend') return b.trendScore - a.trendScore;
      return opportunityScore(b) - opportunityScore(a);
    });
  }, [searchTerm, category, sortBy]);

  const savedProducts = PRODUCTS.filter((p) => savedIds.includes(p.id));
  const comparedProducts = PRODUCTS.filter((p) => compareIds.includes(p.id));

  const cost = Math.max(0, Number(supplierCost) || 0);
  const shipping = Math.max(0, Number(shippingCost) || 0);
  const other = Math.max(0, Number(otherCosts) || 0);
  const price = Math.max(0, Number(sellingPrice) || 0);
  const fee = clamp(Number(feePercent) || 0, 0, 99);
  const ads = Math.max(0, Number(adCost) || 0);
  const processingFee = price * fee / 100;
  const totalCost = cost + shipping + other + processingFee + ads;
  const profit = price - totalCost;
  const margin = price > 0 ? profit / price * 100 : 0;
  const roi = totalCost > 0 ? profit / totalCost * 100 : 0;
  const breakEvenPrice = (cost + shipping + other + ads) / (1 - fee / 100);
  const maxAdCost = price * (1 - fee / 100) - cost - shipping - other;

  const toggleSaved = (id: string) => {
    setSavedIds((current) => current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  };
  const toggleCompare = (id: string) => {
    setCompareIds((current) => current.includes(id) ? current.filter((x) => x !== id) : current.length >= 3 ? current : [...current, id]);
  };
  const useProductInCalculator = (product: Product) => {
    setSupplierCost(String(product.supplierCost));
    setSellingPrice(String(product.suggestedPrice));
    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setActiveTab('research')}>
          <span className="brand-mark">P</span>
          <span>Product<span className="brand-accent">Scope</span><small>PRODUCT RESEARCH WORKSPACE</small></span>
        </a>
        <span className="plan-pill">FREE WORKSPACE</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">YOUR SHOPIFY RESEARCH DESK</p>
          <h1>Find ideas. Compare options.<br /><span>Understand the numbers.</span></h1>
          <p className="hero-copy">Research product ideas, estimate costs and keep your shortlist organised in one place.</p>
        </div>
        <div className="hero-note"><strong>Demo research mode</strong><span>Scores and product details below are illustrative sample data, not live market measurements.</span></div>
      </section>

      <nav className="tabs" aria-label="Main navigation">
        {[
          ['research', 'Product research'],
          ['saved', `Saved (${savedIds.length})`],
          ['compare', `Compare (${compareIds.length})`],
          ['calculator', 'Profit calculator'],
          ['suppliers', 'Suppliers'],
        ].map(([id, label]) => (
          <button key={id} className={activeTab === id ? 'tab active' : 'tab'} onClick={() => setActiveTab(id)}>{label}</button>
        ))}
      </nav>

      <section className="stats-grid">
        <Metric label="PRODUCT IDEAS" value={String(PRODUCTS.length)} hint="Sample catalogue" />
        <Metric label="SAVED IDEAS" value={String(savedIds.length)} hint="Stored on this device" />
        <Metric label="IN COMPARISON" value={String(compareIds.length)} hint="Maximum 3 products" />
        <Metric label="RESEARCH TOOLS" value="5" hint="Included in this workspace" />
      </section>

      {activeTab === 'research' && (
        <section className="section">
          <div className="section-heading"><div><p className="eyebrow">DISCOVERY</p><h2>Product research</h2><p className="muted">Search the sample catalogue and review its illustrative indicators.</p></div></div>
          <div className="toolbar">
            <input aria-label="Search products" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search products, categories..." />
            <select aria-label="Filter category" value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            <select aria-label="Sort products" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="score">Sort: opportunity score</option><option value="demand">Sort: demand indicator</option><option value="competition">Sort: lower competition</option><option value="trend">Sort: trend indicator</option>
            </select>
          </div>
          <div className="product-grid">
            {filteredProducts.map((p) => {
              const score = opportunityScore(p);
              return <article className="product-card" key={p.id}>
                <div className="product-card-top"><span className="category-pill">{p.category}</span><span className="sample-tag">SAMPLE</span></div>
                <h3>{p.name}</h3><p className="muted description">{p.description}</p>
                <div className="score-row"><span>Illustrative opportunity score</span><strong>{score}/100</strong></div>
                <div className="score-track"><span style={{ width: `${score}%` }} /></div>
                <div className="mini-metrics"><span>Demand <b>{p.demandScore}</b></span><span>Competition <b>{p.competitionScore}</b></span><span>Trend <b>{p.trendScore}</b></span></div>
                <div className="price-row"><div><small className="muted">Example cost</small><strong>{money(p.supplierCost)}</strong></div><div><small className="muted">Example price</small><strong>{money(p.suggestedPrice)}</strong></div></div>
                <div className="card-actions">
                  <button className={savedIds.includes(p.id) ? 'button button-saved' : 'button button-secondary'} onClick={() => toggleSaved(p.id)}>{savedIds.includes(p.id) ? 'Saved ✓' : 'Save product'}</button>
                  <button className={compareIds.includes(p.id) ? 'button button-saved' : 'button button-secondary'} onClick={() => toggleCompare(p.id)}>{compareIds.includes(p.id) ? 'Comparing ✓' : 'Compare'}</button>
                  <button className="button button-primary" onClick={() => useProductInCalculator(p)}>Calculate</button>
                </div>
              </article>;
            })}
          </div>
          {filteredProducts.length === 0 && <div className="empty-state">No sample products match that search. Try another word or category.</div>}
        </section>
      )}

      {activeTab === 'saved' && (
        <section className="section">
          <div className="section-heading"><div><p className="eyebrow">YOUR SHORTLIST</p><h2>Saved products</h2><p className="muted">Saved products stay in this browser on this device.</p></div></div>
          {savedProducts.length ? <div className="simple-list">{savedProducts.map((p) => <div className="simple-row" key={p.id}><div><strong>{p.name}</strong><small>{p.category} · Example price {money(p.suggestedPrice)}</small></div><button className="button button-secondary" onClick={() => toggleSaved(p.id)}>Remove</button></div>)}</div> : <div className="empty-state">You have not saved any products yet. Go to Product research and select “Save product”.</div>}
        </section>
      )}

      {activeTab === 'compare' && (
        <section className="section">
          <div className="section-heading"><div><p className="eyebrow">SIDE-BY-SIDE REVIEW</p><h2>Product comparison</h2><p className="muted">Select up to three products from Product research to compare them.</p></div></div>
          {comparedProducts.length ? <div className="compare-grid">{comparedProducts.map((p) => <article className="compare-card" key={p.id}><h3>{p.name}</h3><span className="category-pill">{p.category}</span><Metric label="Opportunity score" value={`${opportunityScore(p)}/100`} /><Metric label="Demand indicator" value={`${p.demandScore}/100`} /><Metric label="Competition indicator" value={`${p.competitionScore}/100`} /><Metric label="Trend indicator" value={`${p.trendScore}/100`} /><Metric label="Example supplier cost" value={money(p.supplierCost)} /><Metric label="Example selling price" value={money(p.suggestedPrice)} /><button className="button button-secondary full-button" onClick={() => toggleCompare(p.id)}>Remove from comparison</button></article>)}</div> : <div className="empty-state">No products selected. Choose products in Product research and tap “Compare”.</div>}
          <p className="notice">Comparison indicators are sample values for demonstrating the tool. They do not establish real demand or competition.</p>
        </section>
      )}

      {activeTab === 'calculator' && (
        <section className="section">
          <div className="section-heading"><div><p className="eyebrow">ESTIMATE YOUR UNIT ECONOMICS</p><h2>Profit & ROI calculator</h2><p className="muted">Enter your own amounts. All calculator values are in USD.</p></div></div>
          <div className="calculator-layout">
            <div className="form-card">
              <h3>Product costs and price</h3>
              <label>Supplier product cost (USD)<input type="number" min="0" step="0.01" value={supplierCost} onChange={(e) => setSupplierCost(e.target.value)} /></label>
              <label>Shipping cost per item (USD)<input type="number" min="0" step="0.01" value={shippingCost} onChange={(e) => setShippingCost(e.target.value)} /></label>
              <label>Other costs per item (USD)<input type="number" min="0" step="0.01" value={otherCosts} onChange={(e) => setOtherCosts(e.target.value)} /></label>
              <label>Selling price (USD)<input type="number" min="0" step="0.01" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} /></label>
              <label>Payment/platform fee (%)<input type="number" min="0" max="99" step="0.1" value={feePercent} onChange={(e) => setFeePercent(e.target.value)} /></label>
              <label>Advertising cost per sale (USD)<input type="number" min="0" step="0.01" value={adCost} onChange={(e) => setAdCost(e.target.value)} /></label>
              <p className="field-note">Fee percentage is capped at 99% for calculation safety. Enter zero if you want to exclude a cost.</p>
            </div>
            <div className="results-card">
              <p className="eyebrow">ESTIMATED RESULTS</p>
              <div className="profit-highlight"><span>Estimated profit per sale</span><strong className={profit >= 0 ? 'positive' : 'negative'}>{money(profit)}</strong></div>
              <div className="result-line"><span>Total estimated cost</span><strong>{money(totalCost)}</strong></div>
              <div className="result-line"><span>Payment/platform fee</span><strong>{money(processingFee)}</strong></div>
              <div className="result-line"><span>Profit margin</span><strong>{margin.toFixed(1)}%</strong></div>
              <div className="result-line"><span>Estimated ROI</span><strong>{roi.toFixed(1)}%</strong></div>
              <div className="result-line"><span>Break-even selling price</span><strong>{money(breakEvenPrice)}</strong></div>
              <div className="result-line"><span>Maximum ad cost before break-even</span><strong>{money(maxAdCost)}</strong></div>
              <div className="notice">Estimates only. Results exclude taxes, customs duties, refunds, chargebacks, subscriptions and other costs unless entered above. Actual platform/payment fees vary. A positive estimate does not guarantee a sale or profit.</div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'suppliers' && (
        <section className="section">
          <div className="section-heading"><div><p className="eyebrow">SOURCING DIRECTORY</p><h2>Supplier marketplaces</h2><p className="muted">Open a marketplace to research products, shipping and supplier terms.</p></div></div>
          <div className="supplier-grid">
            {[
              { name: 'AliExpress', detail: 'Marketplace with many small-quantity product listings.', url: 'https://www.aliexpress.com/' },
              { name: 'Alibaba', detail: 'Marketplace commonly used to explore manufacturers and bulk sourcing.', url: 'https://www.alibaba.com/' },
              { name: 'CJdropshipping', detail: 'Dropshipping sourcing and fulfilment service.', url: 'https://www.cjdropshipping.com/' },
              { name: 'DSers', detail: 'Tool for managing AliExpress dropshipping workflows.', url: 'https://www.dsers.com/' },
            ].map((s) => <article className="supplier-card" key={s.name}><div className="supplier-icon">{s.name.slice(0, 1)}</div><h3>{s.name}</h3><p className="muted">{s.detail}</p><a className="button button-primary link-button" href={s.url} target="_blank" rel="noreferrer">Visit website ↗</a></article>)}
          </div>
          <p className="notice">These are marketplace/service links, not verified suppliers for the sample products. Check seller reviews, product quality, delivery times, return policies and total landed cost before making any purchase.</p>
        </section>
      )}

      <footer className="footer">
        <strong>ProductScope</strong><span>Research workspace · Sample data mode</span>
        <small>ProductScope © 2026. Scores and prices in the demo catalogue are illustrative and are not market research findings.</small>
      </footer>
    </main>
  );
}