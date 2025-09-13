import React, { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./HeroBanner.module.scss";
import { apiClient } from "../../services/apiClient";
import Link from "next/link";


type HeroBannerAPI = {
  nid: string;
  Header: string;
  SubHeader: string;
  CTAButton: string; // JSON string
  Image: string;
};

type HeroBannerProps = {
  props?: HeroBannerAPI[];
  ssr?: boolean;
  api?: string;
};

export default function HeroBanner({ props = [], ssr, api }: HeroBannerProps) {
  const [bannerList, setBannerList] = useState<HeroBannerAPI[]>(props);

  useEffect(() => {
      if (api) {
        apiClient(api).then(setBannerList).catch(console.error);
      }
    }, [api]);

  if (!bannerList.length) return null;

  return (
    <section className={`${styles.heroBanner} min-h-screen bg-gradient-to-r from-blue-500 to-purple-600`}>
      <div className={styles.grid}>
        {bannerList.map((banner) => (
          <div key={banner.nid} className={styles.banner}>
            {banner.Image && (
              <div className={styles.imageWrapper}>
                <Image
                  src={banner.Image}
                  alt={banner.Header}
                  width={800}
                  height={400}
                  className={styles.image}
                />
              </div>
            )}
            <div className={styles.content}>
              <h3>{banner.Header}</h3>
              <div
                className={styles.subheader}
                dangerouslySetInnerHTML={{ __html: banner.SubHeader }}
              />
              {banner.CTAButton && (
                <Link  href={banner.CTAButton} className={styles.cta}>
              Learn More
            </Link>
              )}

            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
