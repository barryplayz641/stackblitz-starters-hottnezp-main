
'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  demoPrice: number;
  image: string;
  supplier: string;
  verification: 'Demo only' | 'Verification pending';
  notes: string;
};

type DatabaseProduct = {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  verification_status: string | null;
  categories: { name: string } | { name: string }[] | null;
  suppliers: { name: string } | { name: string }[] | null;
  product_prices:
    | {
        amount: number;
        currency: string;
        price_type: string;
        notes: string | null;
      }[]
    | null;
};

const demoProducts: Product[] = [
  { id: 'e1', name: 'Wireless Earbuds', category: 'Electronics', description: 'Compact wireless audio earbuds for everyday listening.', demoPrice: 19.99, image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'e2', name: 'Bluebay OWS 90 Open-Ear Earbuds', category: 'Electronics', description: 'Open-ear wireless audio product candidate.', demoPrice: 7.99, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=900&q=85', supplier: 'Bluebay listing — details pending', verification: 'Verification pending', notes: 'Previously surfaced listing price; shipping and current stock need confirmation.' },
  { id: 'e3', name: 'Q10 Hybrid Earbuds', category: 'Electronics', description: 'Hybrid-style wireless earbuds product candidate.', demoPrice: 10.99, image: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=900&q=85', supplier: 'Supplier listing — details pending', verification: 'Verification pending', notes: 'Previously surfaced listing price; exact supplier and terms need confirmation.' },
  { id: 'e4', name: 'Smart Watch', category: 'Electronics', description: 'Wearable device concept for notifications and activity tracking.', demoPrice: 29.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85', supplier: 'SZJOYTech candidate', verification: 'Verification pending', notes: 'SZJOYTech X10 MAX model SZJT-SW-006: listed US$3.22 EXW, MOQ 50; stock, FCC and battery documents pending.' },
  { id: 'e5', name: 'LED Desk Lamp', category: 'Electronics', description: 'Adjustable desk lighting for a home or study workspace.', demoPrice: 24.99, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'h1', name: 'Portable Blender', category: 'Home & Kitchen', description: 'Portable blending appliance concept for smoothies and drinks.', demoPrice: 34.99, image: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'h2', name: 'Drawer Organizer', category: 'Home & Kitchen', description: 'Storage organizer for drawers and household items.', demoPrice: 14.99, image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'h3', name: 'Insulated Water Bottle', category: 'Home & Kitchen', description: 'Reusable insulated bottle for hot or cold drinks.', demoPrice: 22.99, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'h4', name: 'Self-Watering Planter', category: 'Home & Kitchen', description: 'Planter concept with a water reservoir insert.', demoPrice: 32.00, image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=900&q=85', supplier: 'Greenery Unlimited candidate', verification: 'Verification pending', notes: 'Franklin 12, SKU P-C-FRA12-CO; published wholesale US$16, Faire minimum order applies; exact stock and shipping pending.' },
  { id: 'a1', name: 'Phone Stand', category: 'Accessories', description: 'Desktop stand concept for hands-free phone viewing.', demoPrice: 12.99, image: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'a2', name: 'Digital Luggage Scale', category: 'Accessories', description: 'Compact travel scale concept for checking luggage weight.', demoPrice: 13.99, image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Replacement candidate; supplier terms need checking.' },
  { id: 'a3', name: 'Wander & Roam Travel Backpack', category: 'Accessories', description: 'Travel backpack listed with recycled polyester fabric and a padded laptop compartment.', demoPrice: 58.78, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=85', supplier: 'BagzDepot', verification: 'Verification pending', notes: 'SKU PCN-1126-01-Black-BK. Listing shows US$58.78; exact stock count, quote, shipping, resale permission and sample quality pending.' },
  { id: 's1', name: 'Resistance Bands', category: 'Sports & Fitness', description: 'Resistance band set concept for home exercise and mobility.', demoPrice: 16.99, image: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'p1', name: 'Pet Grooming Brush', category: 'Pet Supplies', description: 'Grooming brush concept for routine pet coat care.', demoPrice: 11.99, image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'b1', name: 'Travel Makeup Bag', category: 'Beauty', description: 'Travel storage bag concept for personal care and beauty items.', demoPrice: 18.99, image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'f1', name: 'Printed Jumpsuit', category: 'Fashion', description: 'Printed one-piece outfit concept.', demoPrice: 39.99, image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&q=85', supplier: 'Supplier not verified', verification: 'Demo only', notes: 'Illustrative listing and price.' },
  { id: 'o1', name: 'One Love Organics Botanical A Facial Cleanser', category: 'Organic', description: 'Facial cleanser listed in the COSMOS ORGANIC directory; manufacturer reports 53% organic ingredients.', demoPrice: 42.00, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85', supplier: 'One Love Organics', verification: 'Verification pending', notes: 'Directory match identified; current certificate, wholesale terms, stock and resale permission pending.' },
  { id: 'o2', name: 'KORA Organics Turmeric Glow Moisturizer', category: 'Organic', description: 'Moisturizer listed in the COSMOS ORGANIC directory; manufacturer reports 70% organic ingredients.', demoPrice: 68.00, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85', supplier: 'KORA Organics', verification: 'Verification pending', notes: 'Preorder/waitlist indicators previously seen; current certificate, wholesale terms and stock pending.' },
  { id: 'o3', name: 'KORA Organics Milky Mushroom Ultra-Hydrating Mask', category: 'Organic', description: 'Hydrating mask listed in the COSMOS ORGANIC directory; manufacturer reports 86.9% organic ingredients.', demoPrice: 56.00, image: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=900&q=85', supplier: 'KORA Organics', verification: 'Verification pending', notes: 'Current certificate, wholesale terms, stock and resale permission pending.' },
  { id: 'o4', name: 'KORA Organics Turmeric Glow Drops', category: 'Organic', description: 'Facial serum listed in the COSMOS ORGANIC directory; manufacturer reports 74.4% organic ingredients.', demoPrice: 79.00, image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=900&q=85', supplier: 'KORA Organics', verification: 'Verification pending', notes: 'Marketed as Niacinamide Alternative Serum; current certificate, wholesale terms, stock and resale permission pending.' },
  { id: 'o5', name: 'KORA Organics Noni Radiant Eye Oil', category: 'Organic', description: 'Eye oil listed in the COSMOS ORGANIC directory.', demoPrice: 46.00, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85', supplier: 'KORA Organics', verification: 'Verification pending', notes: 'Current certificate, wholesale terms, stock and resale permission pending.' },
];

const categories = [
  'All categories',
  'Electronics',
  'Home & Kitchen',
  'Beauty',
  'Fashion',
  'Sports & Fitness',
  'Pet Supplies',
  'Accessories',
  'Organic',
];

const money = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);

function getRelationName(
  relation: { name: string } | { name: string }[] | null
): string {
  if (!relation) return '';
  if (Array.isArray(relation)) return relation[0]?.name ?? '';
  return relation.name ?? '';
}

function mapDatabaseProduct(product: DatabaseProduct): Product {
  const categoryName = getRelationName(product.categories);
  const supplierName = getRelationName(product.suppliers);

  const price = product.product_prices?.find(
    (item) => item.currency === 'USD'
  );

  const verification =
    product.verification_status === 'verified'
      ? 'Demo only'
      : 'Verification pending';

  return {
    id: product.id,
    name: product.name,
    category: categoryName || 'Uncategorized',
    description: product.description || 'Product details pending.',
    demoPrice: price ? Number(price.amount) : 0,
    image:
      product.image_url ||
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85',
    supplier: supplierName || 'Supplier details pending',
    verification,
    notes: price?.notes || 'Database listing. Product and supplier verification may still be required.',
  };
}

export default function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All categories');
  const [saved, setSaved] = useState<string[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cost, setCost] = useState('10');
  const [margin, setMargin] = useState('40');

  const [catalogue, setCatalogue] = useState<Product[]>(demoProducts);
  const [databaseStatus, setDatabaseStatus] = useState('Loading database...');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('merqvista-saved');
      if (raw) setSaved(JSON.parse(raw));
    } catch {
      // Ignore invalid local data.
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('merqvista-saved', JSON.stringify(saved));
    } catch {
      // Local storage may be unavailable in some browsers.
    }
  }, [saved]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setIsLoading(true);
      setDatabaseStatus('Connecting to Supabase...');

      try {
        const { data, error } = await supabase
          .from('products')
          .select(`
            id,
            name,
            description,
            image_url,
            verification_status,
            categories(name),
            suppliers(name),
            product_prices(amount, currency, price_type, notes)
          `)
          .eq('is_published', true);

        if (error) {
          console.error('Supabase product loading error:', error);

          if (active) {
            setCatalogue(demoProducts);
            setDatabaseStatus('Demo catalogue · Database connection needs checking');
          }

          return;
        }

        if (data && data.length > 0) {
          const databaseProducts = (data as unknown as DatabaseProduct[])
            .map(mapDatabaseProduct);

          if (active) {
            setCatalogue(databaseProducts);
            setDatabaseStatus('Connected to Supabase · Live database catalogue');
          }
        } else {
          if (active) {
            setCatalogue(demoProducts);
            setDatabaseStatus('Connected · No published products yet, showing demo catalogue');
          }
        }
      } catch (error) {
        console.error('Database connection failed:', error);

        if (active) {
          setCatalogue(demoProducts);
          setDatabaseStatus('Demo catalogue · Database connection unavailable');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(
    () =>
      catalogue.filter((product) => {
        const matchesCategory =
          category === 'All categories' || product.category === category;

        const q = search.trim().toLowerCase();

        const matchesSearch =
          !q ||
          [
            product.name,
            product.category,
            product.description,
            product.supplier,
          ].some((value) => value.toLowerCase().includes(q));

        return matchesCategory && matchesSearch;
      }),
    [catalogue, search, category]
  );

  const sellingPrice =
    Number(cost) > 0 &&
    Number(margin) >= 0 &&
    Number(margin) < 100
      ? Number(cost) / (1 - Number(margin) / 100)
      : 0;

  const toggleSaved = (id: string) =>
    setSaved((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-semibold tracking-[0.28em] text-cyan-300">
              E-COMMERCE INTELLIGENCE
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              MERQVISTA
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Find Products. Discover Opportunities.
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-900 bg-slate-950 px-4 py-3 text-sm text-cyan-200">
            <div className="font-semibold">BETA RUN · USD</div>
            <div className="mt-1 text-xs text-slate-400">
              {catalogue.length} catalogue entries · 8 categories
            </div>
            <div className="mt-2 text-xs text-slate-500">
              {isLoading ? 'Loading...' : databaseStatus}
            </div>
          </div>
        </header>

        <section className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-sm text-slate-400">Catalogue entries</div>
            <div className="mt-1 text-3xl font-bold">{catalogue.length}</div>
            <div className="text-xs text-slate-500">
              Database or fallback listings
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-sm text-slate-400">Saved products</div>
            <div className="mt-1 text-3xl font-bold">{saved.length}</div>
            <div className="text-xs text-slate-500">
              Stored on this device
            </div>
          </div>

          <div className="rounded-2xl border border-amber-900/70 bg-amber-950/30 p-4">
            <div className="text-sm text-amber-300">Research status</div>
            <div className="mt-1 text-xl font-bold">Beta catalogue</div>
            <div className="text-xs text-amber-200/70">
              Prices and images are illustrative unless a note says otherwise.
            </div>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_240px]">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, categories or suppliers..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-cyan-400"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm"
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {categories.slice(1).map((item) => (
              <button
                key={item}
                onClick={() =>
                  setCategory(
                    category === item ? 'All categories' : item
                  )
                }
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  category === item
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {isLoading && (
          <div className="mb-5 rounded-xl border border-cyan-900 bg-slate-900 p-4 text-sm text-cyan-200">
            Loading product catalogue...
          </div>
        )}

        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
            >
              <button
                onClick={() => setSelected(product)}
                className="block w-full text-left"
              >
                <img
                  src={product.image}
                  alt={`Illustrative image for ${product.name}`}
                  className="h-52 w-full object-cover"
                  loading="lazy"
                />
              </button>

              <div className="p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-cyan-200">
                    {product.category}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      product.verification === 'Verification pending'
                        ? 'bg-amber-950 text-amber-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {product.verification}
                  </span>
                </div>

                <h2 className="min-h-12 text-lg font-semibold">
                  {product.name}
                </h2>

                <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-400">
                  {product.description}
                </p>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">
                      Demo / reference price
                    </div>
                    <div className="text-xl font-bold">
                      {product.demoPrice > 0
                        ? money(product.demoPrice)
                        : 'Price pending'}
                    </div>
                  </div>

                  <button
                    onClick={() => toggleSaved(product.id)}
                    className="rounded-xl border border-slate-700 px-3 py-2 text-sm hover:border-cyan-400"
                  >
                    {saved.includes(product.id) ? '★ Saved' : '☆ Save'}
                  </button>
                </div>

                <button
                  onClick={() => setSelected(product)}
                  className="mt-4 w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-300"
                >
                  View details
                </button>
              </div>
            </article>
          ))}
        </section>

        {visibleProducts.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
            No products match your search.
          </div>
        )}

        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-xl font-bold">Selling price calculator</h2>

          <p className="mt-1 text-sm text-slate-400">
            A simple test calculator. This is not a profit guarantee and
            excludes shipping, fees, duties and taxes.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end">
            <label className="text-sm text-slate-300">
              Example product cost (USD)
              <input
                type="number"
                min="0"
                step="0.01"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5"
              />
            </label>

            <label className="text-sm text-slate-300">
              Target gross margin (%)
              <input
                type="number"
                min="0"
                max="99"
                value={margin}
                onChange={(e) => setMargin(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5"
              />
            </label>

            <div className="rounded-xl bg-slate-950 p-3">
              <div className="text-xs text-slate-500">
                Suggested test selling price
              </div>
              <div className="text-2xl font-bold text-cyan-300">
                {sellingPrice ? money(sellingPrice) : '—'}
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
          MERQVISTA © 2026 · Beta catalogue · USD · Supplier and product
          verification is ongoing.
        </footer>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.name} details`}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-cyan-300">
                  {selected.category}
                </div>
                <h2 className="mt-1 text-2xl font-bold">
                  {selected.name}
                </h2>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg bg-slate-800 px-3 py-1.5"
              >
                Close
              </button>
            </div>

            <img
              src={selected.image}
              alt={`Illustrative image for ${selected.name}`}
              className="mt-4 h-56 w-full rounded-xl object-cover"
            />

            <p className="mt-4 text-sm text-slate-300">
              {selected.description}
            </p>

            <div className="mt-4 rounded-xl bg-slate-950 p-4">
              <div className="text-xs text-slate-500">
                USD demo / reference price
              </div>

              <div className="text-2xl font-bold">
                {selected.demoPrice > 0
                  ? money(selected.demoPrice)
                  : 'Price pending'}
              </div>

              <div className="mt-2 text-sm text-slate-400">
                Supplier: {selected.supplier}
              </div>

              <div className="mt-2 text-sm text-amber-300">
                {selected.notes}
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Image is illustrative and may not depict the exact model or SKU.
              Do not treat demo prices as confirmed wholesale costs.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
