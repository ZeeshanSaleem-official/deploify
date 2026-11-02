"use client";

import dynamic from "next/dynamic";

const EarthModal = dynamic(() => import('./EarthModal'), { ssr: false });

export default function RenderEarth() {
   return (
      <div className="flex-1 flex items-center justify-center">
         <EarthModal />
      </div>
   )
}