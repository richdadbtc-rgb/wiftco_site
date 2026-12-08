import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';
export const dynamic = 'force-static';
export const alt = 'Wiftco — Your everyday world, together in one app';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  const logo = await readFile(path.join(process.cwd(), 'public/swiftco-logo.png'));
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', padding: '54px 64px', background: 'linear-gradient(120deg, #5111ca 0%, #7626ed 65%, #12ac97 100%)', color: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', width: 245, height: 88, borderRadius: 22, background: '#fff', padding: '12px 22px' }}>
        <img src={`data:image/png;base64,${logo.toString('base64')}`} width={201} height={64} style={{ objectFit: 'contain' }} alt="Wiftco" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', marginTop: 42, fontSize: 76, lineHeight: 1.05, fontWeight: 700, letterSpacing: '-3px' }}>
        <span>Your everyday world.</span><span style={{ color: '#bdf9d9' }}>Together in Wiftco.</span>
      </div>
      <div style={{ display: 'flex', marginTop: 28, fontSize: 26, color: '#f0e6ff' }}>Messages · Internet calls · Everyday digital services</div>
      <div style={{ display: 'flex', marginTop: 'auto', justifyContent: 'space-between', fontSize: 21 }}><span>More services. More possibilities.</span><span>www.wiftco.com</span></div>
    </div>, size,
  );
}
