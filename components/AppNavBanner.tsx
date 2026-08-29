"use client";

import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import ConfiguracionSistema from "@/components/dashboard/ConfiguracionSistema";

const NAV_BANNER_SLOT_ID = "nav-banner-slot";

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

  useLayoutEffect(() => {
    setSlot(document.getElementById(NAV_BANNER_SLOT_ID));
  }, []);

  return (
    <>
      {slot ? createPortal(<BannerContent />, slot) : null}
      <div className="w-full border-b border-blue-100 bg-white px-3 py-1.5 sm:px-4 sm:py-2.5 lg:hidden">
        <BannerContent />
      </div>
    </>
  );
}
