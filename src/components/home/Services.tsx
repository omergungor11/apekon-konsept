// Markup ported 1:1 from the original page (home.html, section#services). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Services() {
  return (
    <section className="home-section home-services" data-scroll-buffer="0.7" id="services" data-insight-name="Services" data-autoscroll-pace="1">
      <p className="section-label">
        <span>02</span>
        What we offer
      </p>
      <div className="services__head">
        <h2 className="home-section__heading">
          The thinking.
          <br />
          The build.
          <br />
          <span>The way forward.</span>
        </h2>
        <p className="services__intro" data-reveal="fade">Bring us the challenge: a product to define, a system to improve or a project to get back on track.</p>
      </div>
      <div className="services">
        <aside className="services__aside" aria-hidden="true">
          <div className="services__counter">
            <span className="services__digits">
              <span>01</span>
              <span>02</span>
              <span>03</span>
              <span>04</span>
              <span>05</span>
              <span>06</span>
              <span>07</span>
              <span>08</span>
            </span>
            <span className="services__total">/08</span>
          </div>
          <div className="services__ticks">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </aside>
        <ol className="services__list">
          <li className="service" data-autoscroll-stop="3.3" data-autoscroll-ease="cinematic" data-autoscroll-hold="2" data-reveal="row" data-insight="">
            <span className="service__num" aria-hidden="true">01</span>
            <h3 className="service__title">{"AI & Applied Research"}</h3>
            <div className="service__body">
              <p className="service__text">
                Find where AI can make a difference. We research, prototype and develop applications around your data, workflows and product goals.
              </p>
              <ul className="service__tags">
                <li>Applied AI</li>
                <li>Research</li>
                <li>Prototyping</li>
                <li>Evaluation</li>
              </ul>
            </div>
          </li>
          <li className="service" data-autoscroll-stop="2" data-autoscroll-ease="linear" data-reveal="row" data-insight="">
            <span className="service__num" aria-hidden="true">02</span>
            <h3 className="service__title">{"Digital Transformation & Automation"}</h3>
            <div className="service__body">
              <p className="service__text">
                Less time maintaining. More time moving forward. We establish workflows, connect systems and automate repetitive work to reduce maintenance time, costs and delivery friction.
              </p>
              <ul className="service__tags">
                <li>Workflow optimization</li>
                <li>Automation</li>
                <li>Systems integration</li>
              </ul>
            </div>
          </li>
          <li className="service" data-autoscroll-stop="2" data-autoscroll-ease="linear" data-reveal="row" data-insight="">
            <span className="service__num" aria-hidden="true">03</span>
            <h3 className="service__title">{"Technical Consulting & Leadership"}</h3>
            <div className="service__body">
              <p className="service__text">
                Strong technology starts with strong teams. We guide technical decisions, develop people and help engineering teams work together with clear responsibilities and shared priorities.
              </p>
              <ul className="service__tags">
                <li>Solutions architecture</li>
                <li>Technical direction</li>
                <li>Development processes</li>
                <li>People management</li>
                <li>Mentoring</li>
                <li>Team development</li>
              </ul>
            </div>
          </li>
          <li className="service" data-autoscroll-stop="2" data-autoscroll-ease="linear" data-reveal="row" data-insight="">
            <span className="service__num" aria-hidden="true">04</span>
            <h3 className="service__title">{"Product Strategy & Management"}</h3>
            <div className="service__body">
              <p className="service__text">
                Give your product a clear direction, from its first idea to its next release. We shape roadmaps, prioritize opportunities and connect customer needs with business goals and hands-on development.
              </p>
              <ul className="service__tags">
                <li>Product design</li>
                <li>Roadmaps</li>
                <li>Prioritization</li>
              </ul>
            </div>
          </li>
          <li className="service" data-autoscroll-stop="2" data-autoscroll-ease="linear" data-reveal="row" data-insight="">
            <span className="service__num" aria-hidden="true">05</span>
            <h3 className="service__title">{"Creative Development & Interactive\u00a03D"}</h3>
            <div className="service__body">
              <p className="service__text">
                Websites and experiences people remember. We design and build immersive, motion-rich websites, real-time 3D and product visualization that invite exploration.
              </p>
              <ul className="service__tags">
                <li>WebGL</li>
                <li>{"Motion & interaction"}</li>
                <li>3D configurators</li>
                <li>Product visualization</li>
              </ul>
            </div>
          </li>
          <li className="service" data-autoscroll-stop="2" data-autoscroll-ease="linear" data-reveal="row" data-insight="">
            <span className="service__num" aria-hidden="true">06</span>
            <h3 className="service__title">White-Label Partnerships</h3>
            <div className="service__body">
              <p className="service__text">
                Technical expertise. Under your brand. We provide agencies and consultancies with technical consulting, leadership and development, from the first proposal to delivery.
              </p>
              <ul className="service__tags">
                <li>Agency partnerships</li>
                <li>Development</li>
                <li>Web applications</li>
                <li>E-commerce</li>
                <li>Delivery support</li>
              </ul>
            </div>
          </li>
          <li className="service" data-autoscroll-stop="2" data-autoscroll-ease="linear" data-reveal="row" data-insight="">
            <span className="service__num" aria-hidden="true">07</span>
            <h3 className="service__title">{"Technical Debt & Project Recovery"}</h3>
            <div className="service__body">
              <p className="service__text">
                Get stalled projects moving again. We untangle technical debt, improve architecture and help teams recover delayed or failed projects with a clear path to completion.
              </p>
              <ul className="service__tags">
                <li>Technical debt</li>
                <li>Code audits</li>
                <li>Modernization</li>
                <li>Project recovery</li>
              </ul>
            </div>
          </li>
          <li className="service" data-autoscroll-stop="2" data-autoscroll-ease="linear" data-autoscroll-hold="2" data-reveal="row" data-insight="">
            <span className="service__num" aria-hidden="true">08</span>
            <h3 className="service__title">Adaptive Interfaces</h3>
            <div className="service__body">
              <p className="service__text">
                Interfaces that adapt to the people using them. We research and develop personalized experiences, including interaction driven by biosignals and brain-computer interfaces.
              </p>
              <ul className="service__tags">
                <li>Personalization</li>
                <li>Adaptive interaction</li>
                <li>Biosignals</li>
                <li>Brain-computer interfaces</li>
              </ul>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
