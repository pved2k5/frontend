import React, { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./PromoCards.module.scss";
import { apiClient } from "../../services/apiClient";

type PromoCard = {
  nid: string;
  Header: string;
  SubHeader: string;
  CTAButton: string | false;
  Image: string;
};

type Props = {
  api?: string;
};

export default function PromoCards({ api }: Props) {
  const [cards, setCards] = useState<PromoCard[]>([]);

  useEffect(() => {
    if (api) {
      apiClient(api).then(setCards).catch(console.error);
    }
  }, [api]);

  return (
    <section className={styles.promoCards}>
      <div className={styles.grid}>
        {cards.map((card) => (
          <div key={card.nid} className={styles.card}>
            {card.Image && (
              <div className={styles.imageWrapper}>
                <Image
                  src={card.Image}
                  alt={card.Header}
                  width={800}
                  height={400}
                  className={styles.image}
                />
              </div>
            )}
            <div className={styles.content}>
              <h3>{card.Header}</h3>
              <div
                className={styles.subheader}
                dangerouslySetInnerHTML={{ __html: card.SubHeader }}
              />
              {card.CTAButton && (
                <a href={card.CTAButton} target="_blank" rel="noopener" className={styles.cta}>
                  Learn More
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
