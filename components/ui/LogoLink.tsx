"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

export const TITULO_SISTEMA = "Sistema de Organización Territorial Estratégica";

export default function LogoLink() {
  const router = useRouter();

  return (
    <div className="ml-1 flex items-center lg:ml-2.5">
      <button
        type="button"
        className="flex cursor-pointer flex-row items-center gap-1.5 md:gap-3"
        onClick={() => router.push("/protected")}
      >
        <Image
          src="/svg/logo-2.svg"
          alt="Afiliaciones CLM"
          height={100}
          width={100}
          className="h-16 w-16 object-contain lg:ml-1 lg:mt-5 lg:h-auto lg:w-28"
          priority
        />
        <h1
          className="mt-5 hidden text-left font-serif text-lg font-bold leading-tight text-transparent bg-gradient-to-r from-blue-800 via-blue-400 to-blue-800 bg-[length:200%_auto] bg-clip-text animate-text-shine lg:block"
          style={{ fontFamily: "'DM Serif Display', serif" }}
        >
          Sistema de Organización <br /> Territorial Estratégica
        </h1>
      </button>
    </div>
  );
}
