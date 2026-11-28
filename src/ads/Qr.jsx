import { useEffect, useState } from 'react';

/** Crisp SVG QR code (generated locally — no external service). */
export default function Qr({ value, className = '' }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    import('qrcode').then(({ default: QRCode }) =>
      QRCode.toString(value, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#33251D', light: '#F8F3ED' } }),
    ).then((s) => { if (alive) setSvg(s); }).catch(() => {});
    return () => { alive = false; };
  }, [value]);
  // eslint-disable-next-line react/no-danger -- SVG generated locally from a URL string
  return <div className={`[&_svg]:h-full [&_svg]:w-full ${className}`} role="img" aria-label="QR code" dangerouslySetInnerHTML={{ __html: svg }} />;
}
