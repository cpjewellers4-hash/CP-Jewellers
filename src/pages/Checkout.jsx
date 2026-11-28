import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Lock } from 'lucide-react';
import Page from '../components/Page';
import Img from '../components/Img';
import Field from '../components/Field';
import SectionCard from '../components/SectionCard';
import { useCart, selectSubtotal } from '../store/cartStore';
import { getProduct, formatPrice } from '../data/products';
import { scrollToTop } from '../animations/gsapConfig';

const STEPS = ['Details', 'Delivery', 'Payment'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const Input = Field;

export default function Checkout() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const subtotal = useCart(selectSubtotal);
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ email: '', name: '', address: '', city: '', zip: '', shipping: 'standard', card: '' });
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  const set = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.value }));
  const shippingCost = data.shipping === 'express' ? 200 : 0;

  const validate = () => {
    const e = {};
    if (step === 0) {
      if (!EMAIL_RE.test(data.email)) e.email = 'Enter a valid email.';
      if (!data.name.trim()) e.name = 'Required.';
    }
    if (step === 1) {
      if (!data.address.trim()) e.address = 'Required.';
      if (!data.city.trim()) e.city = 'Required.';
      if (!data.zip.trim()) e.zip = 'Required.';
    }
    if (step === 2 && data.card.replace(/\s/g, '').length < 12) e.card = 'Use the demo card 4242 4242 4242 4242.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (step < 2) { setStep(step + 1); scrollToTop(); return; }
    setOrder({ no: `FM-${Math.floor(100000 + Math.random() * 900000)}`, total: subtotal + shippingCost, name: data.name.split(' ')[0] });
    clear();
    scrollToTop();
  };

  const Centered = ({ children }) => (
    <>
      <div className="h-[84px] lg:h-[96px]" aria-hidden />
      <SectionCard first tone="sand">
        <div className="flex min-h-[64vh] flex-col items-center justify-center px-6 py-20 text-center">{children}</div>
      </SectionCard>
    </>
  );

  if (order) {
    return (
      <Page title="Order confirmed">
        <Centered>
          <span className="grid h-16 w-16 place-items-center rounded-full bg-cocoa text-cream"><Check /></span>
          <h1 className="display mt-8 text-6xl lg:text-8xl">Thank you, <em>{order.name}</em></h1>
          <p className="mt-6 max-w-md text-muted">Order {order.no} · {formatPrice(order.total)}. This was a demo checkout — no payment was taken. Please visit or call the store to buy.</p>
          <Link to="/" className="btn btn-dark mt-10">Return home</Link>
        </Centered>
      </Page>
    );
  }

  if (items.length === 0) {
    return (
      <Page title="Checkout">
        <Centered>
          <h1 className="display text-6xl">Your bag is <em>empty</em></h1>
          <Link to="/jewellery" className="btn btn-dark mt-10">Explore jewellery</Link>
        </Centered>
      </Page>
    );
  }

  return (
    <Page title="Checkout">
      <div className="h-[84px] lg:h-[96px]" aria-hidden />
      <SectionCard first tone="sand" label="Checkout" clip={false}>
        <div className="grid gap-4 p-3 pt-16 sm:p-4 sm:pt-16 lg:grid-cols-12 lg:gap-5 lg:p-5 lg:pt-20">
          <div className="rounded-[24px] bg-cream/85 p-6 shadow-[0_14px_40px_-30px_rgba(51,37,29,.7)] sm:p-8 lg:col-span-7">
            <p className="label inline-flex items-center gap-2 rounded-full bg-[#EFE4D6] px-4 py-2 text-xs"><Lock size={11} /> Demo checkout — no real payment</p>
            <h1 className="display mt-5 text-5xl lg:text-6xl">Checkout</h1>

            <ol className="mt-7 flex flex-wrap gap-2" aria-label="Checkout progress">
              {STEPS.map((st, i) => (
                <li key={st} aria-current={i === step ? 'step' : undefined}
                  className={`label flex items-center gap-2 rounded-full px-4 py-2 text-xs transition-colors ${i === step ? 'bg-cocoa text-cream' : i < step ? 'bg-[#EFE4D6] text-cocoa' : 'bg-ivory text-muted'}`}>
                  {i < step && <Check size={12} />} {st}
                </li>
              ))}
            </ol>

            <form onSubmit={next} noValidate className="mt-8 space-y-5">
              {step === 0 && (<>
                <Input id="email" label="Email" type="email" autoComplete="email" value={data.email} onChange={set('email')} error={errors.email} />
                <Input id="name" label="Full name" autoComplete="name" value={data.name} onChange={set('name')} error={errors.name} />
              </>)}
              {step === 1 && (<>
                <Input id="address" label="Address" autoComplete="street-address" value={data.address} onChange={set('address')} error={errors.address} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Input id="city" label="City" autoComplete="address-level2" value={data.city} onChange={set('city')} error={errors.city} />
                  <Input id="zip" label="Postal code" autoComplete="postal-code" value={data.zip} onChange={set('zip')} error={errors.zip} />
                </div>
                <fieldset className="space-y-2">
                  <legend className="label mb-2 px-1 text-xs text-muted">Delivery</legend>
                  {[['standard', 'Pick up from store · Supela', 'Free'], ['express', 'Home delivery in Bhilai (demo)', formatPrice(200)]].map(([v, l, p]) => (
                    <label key={v} className={`flex cursor-pointer items-center justify-between rounded-2xl px-5 py-4 ring-1 transition-colors ${data.shipping === v ? 'bg-ivory ring-cocoa' : 'bg-ivory/60 ring-transparent hover:bg-ivory'}`}>
                      <span className="flex items-center gap-3"><input type="radio" name="shipping" value={v} checked={data.shipping === v} onChange={set('shipping')} className="accent-[#33251D]" />{l}</span>
                      <span className="font-display text-lg">{p}</span>
                    </label>
                  ))}
                </fieldset>
              </>)}
              {step === 2 && (
                <Input id="card" label="Card number (demo)" inputMode="numeric" placeholder="4242 4242 4242 4242" autoComplete="off" value={data.card} onChange={set('card')} error={errors.card} />
              )}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button type="submit" className="btn btn-dark">{step < 2 ? 'Continue' : `Place demo order — ${formatPrice(subtotal + shippingCost)}`}</button>
                {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="btn btn-outline min-h-11">Back</button>}
              </div>
            </form>
          </div>

          <aside className="h-fit rounded-[24px] bg-cocoa p-6 text-champagne sm:p-8 lg:sticky lg:top-28 lg:col-span-5" aria-label="Order summary">
            <p className="label text-xs text-cream">Order summary</p>
            <ul className="mt-5 grid gap-2">
              {items.map((i) => {
                const p = getProduct(i.id);
                return (
                  <li key={i.id} className="flex items-center gap-4 rounded-2xl bg-champagne/10 p-2.5 pr-4">
                    <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand"><Img name={p.images[0]} alt="" sizes="56px" className="h-full w-full object-cover" /></div>
                    <div className="min-w-0 flex-1"><p className="truncate font-display text-lg leading-tight text-cream">{p.name}</p><p className="text-xs">Qty {i.qty}</p></div>
                    <p className="font-display text-lg text-cream">{formatPrice(p.price * i.qty)}</p>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="text-cream">{formatPrice(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd className="text-cream">{shippingCost ? formatPrice(shippingCost) : 'Free'}</dd></div>
              <div className="flex justify-between border-t border-champagne/20 pt-3 font-display text-2xl text-cream"><dt>Total</dt><dd>{formatPrice(subtotal + shippingCost)}</dd></div>
            </dl>
          </aside>
        </div>
      </SectionCard>
    </Page>
  );
}
