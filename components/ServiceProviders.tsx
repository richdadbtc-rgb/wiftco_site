const providers = [
  { name: 'Paystack', logo: '/providers/paystack.svg', href: 'https://paystack.com/', role: 'Payments & account funding' },
  { name: 'Prembly', logo: '/providers/prembly.svg', href: 'https://www.prembly.com/', role: 'Identity verification' },
  { name: 'Paybeta', logo: '/providers/paybeta.png', href: 'https://www.paybeta.ng/', role: 'Supported bill payments' },
];

export default function ServiceProviders() {
  return (
    <section className="wf-providers" aria-label="Wiftco service providers">
      <div className="wf-container" style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div className="wf-providers-heading">
          <span className="wf-label">CONNECTED SERVICES</span>
          <h2>Services powered by</h2>
        </div>
        <div className="wf-providers-grid">
          {providers.map(provider => (
            <a className="wf-provider" key={provider.name} href={provider.href} target="_blank" rel="noopener noreferrer">
              <img src={provider.logo} alt={provider.name} width={180} height={48} loading="lazy" />
              <span>{provider.role}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
