import { SERVICES } from '../data/content';

export function ServicesSection() {
  return (
    <section className="sec" id="svc">
      <h2>
        We do everything you need
        <br />
        To make your brand bloom
      </h2>
      <div className="svs">
        {SERVICES.map((service) => (
          <div key={service.title.join(' ')} className="sv">
            <h3>
              {service.title[0]}
              <br />
              {service.title[1]}
            </h3>
            <ul>
              {service.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
