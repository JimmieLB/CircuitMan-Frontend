import { go } from './Root';

export default function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <strong>Circuit Max</strong>
        <span>
          <button className="link" onClick={() => go('login')}>Log in</button>
          <button className="primary" onClick={() => go('register')}>Sign up</button>
        </span>
      </nav>
      <main className="hero">
        <h1>Build a circuit. See it work.</h1>
        <p>Drop parts on a breadboard, watch the schematic and live simulation update as you go, and ask the AI assistant to help you wire it up.</p>
        <button className="primary big" onClick={() => go('register')}>Get started</button>
        <button className="link big" onClick={() => go('login')}>I already have an account</button>
      </main>
      <section className="features">
        <div><h3>Breadboard editor</h3><p>Place parts and wires on as many boards as you need.</p></div>
        <div><h3>Live simulation</h3><p>Voltages, currents, LEDs and displays respond instantly.</p></div>
        <div><h3>AI assistant</h3><p>Describe what you want and let it build or fix the circuit.</p></div>
      </section>
    </div>
  );
}
