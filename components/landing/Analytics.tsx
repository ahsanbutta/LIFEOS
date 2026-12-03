"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

/**
 * Analytics hook — INERT by default.
 *
 * Nothing is loaded unless BOTH conditions hold:
 *  1. a provider is configured (NEXT_PUBLIC_PLAUSIBLE_DOMAIN or
 *     NEXT_PUBLIC_GA_MEASUREMENT_ID), and
 *  2. the visitor has granted consent (cookie `lifeos-consent=granted`).
 *
 * There is no consent banner yet because no analytics is configured; before
 * the owner enables analytics they must add a cookie-consent banner that
 * sets this cookie. See CHANGELOG-SEO-REFACTOR.md.
 */
export default function Analytics() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    setConsented(document.cookie.includes("lifeos-consent=granted"));
  }, []);

  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  if (!consented || (!plausibleDomain && !gaId)) return null;

  return (
    <>
      {plausibleDomain && (
        <Script defer data-domain={plausibleDomain} src="https://plausible.io/js/script.js" />
      )}
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
          </Script>
        </>
      )}
    </>
  );
}
