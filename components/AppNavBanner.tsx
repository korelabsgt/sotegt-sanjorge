"use client";

import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import ConfiguracionSistema from "@/components/dashboard/ConfiguracionSistema";

const NAV_BANNER_SLOT_ID = "nav-banner-slot";
const XL_QUERY = "(min-width: 1280px)";

function BannerContent() {
  return (
    <ConfiguracionSistema
      showMetas={false}
      allowEditing={false}
      variant="header"
    />
  );
}

export default function AppNavBanner() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [isXl, setIsXl] = useState(false);

  useLayoutEffect(() => {
    setSlot(document.getElementById(NAV_BANNER_SLOT_ID));
    const mq = window.matchMedia(XL_QUERY);
    const sync = () => setIsXl(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <>
      {isXl && slot ? createPortal(<BannerContent />, slot) : null}
      {!isXl ? (
        <div className="xl:hidden w-full border-b border-blue-100 bg-white px-3 py-3 sm:px-4 sm:py-3.5">
          <BannerContent />
        </div>
      ) : null}
    </>
  );
}
