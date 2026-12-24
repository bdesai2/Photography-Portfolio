import React, { useEffect, useState } from 'react';
import { analyticsConfigured, consent, saveConsent, startAnalytics } from '../lib/analytics';

export default function Consent() {
  const [ask, setAsk] = useState(false);
  useEffect(() => { setAsk(analyticsConfigured && consent() === null); }, []);
  if (!ask) return null;
  const answer = (accepted) => {
    saveConsent(accepted);
    setAsk(false);
    if (accepted) startAnalytics();
  };
  return (
    <section className="consent" aria-label="Cookies">
      <p>Can this site use Google Analytics cookies to count visits?</p>
      <div>
        <button type="button" onClick={() => answer(false)}>No thanks</button>
        <button type="button" onClick={() => answer(true)}>Allow</button>
      </div>
    </section>
  );
}
