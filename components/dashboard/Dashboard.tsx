"use client";

import VerAfiliados from "@/components/afiliados/Ver";
import useUserData from "@/hooks/sesion/useUserData";
import ModalBienvenida from "@/components/afiliados/ModalBienvenida";

export default function Dashboard() {
  const { userId, cargando } = useUserData();

  return (
    <>
      <VerAfiliados />
      {!cargando && userId ? <ModalBienvenida userId={userId} /> : null}
    </>
  );
}
