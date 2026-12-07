"use client";

import { useSyncExternalStore } from "react";
import Script from "next/script";
import { env } from "@/config/env";
import { getRaw, parseConsent, subscribe } from "./consentStore";

/**
 * Google Analytics — loads ONLY after the visitor accepts Analytics cookies (spec M3 acceptance).
 * Nothing loads when NEXT_PUBLIC_GA_MEASUREMENT_ID is empty.
 */
export default function Analytics() {
  const raw = useSyncExternalStore(subscribe, getRaw, () => null);
  const id = env.gaMeasurementId;
  if (!id || !parseConsent(raw)?.analytics) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
