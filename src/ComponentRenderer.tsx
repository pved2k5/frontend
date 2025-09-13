import React from "react";
import dynamic from "next/dynamic";

// Dynamically import each component so its CSS only loads when rendered
const componentRegistry: Record<string, React.ComponentType<any>> = {
  mega_menu_header: dynamic(() => import("./components/Header/Header")),
  hero_banner: dynamic(() => import("./components/HeroBanner/HeroBanner")),
//  promo_cards: dynamic(() => import("./components/PromoCards/PromoCard")),
  flip_cards: dynamic(() => import("./components/FlipCards/FlipCards")),
  roi_form: dynamic(() => import("./components/RoiForms/RoiForms")),
  footer: dynamic(() => import("./components/Footer/Footer")),
};

type LayoutBlock = {
  Name: string;
  Key: string;
  Api?: string;
  props?: any;
  ssr?: boolean;
};

export default function ComponentRenderer({ layout }: { layout: LayoutBlock[] }) {
  return (
    <>
      {layout.map((block, idx) => {
        const key = block.Key?.toLowerCase();
        const Component = componentRegistry[key];

        if (!Component) {
          console.warn(`Unknown component key: ${block.Key}`);
          return null;
        }

        return (
          <Component
            key={idx}
            props={block.props}
            ssr={block.ssr}
            api={block.Api}
          />
        );
      })}
    </>
  );
}
