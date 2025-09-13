import React, { useEffect, useState } from "react";
import styles from "./Footer.module.scss";
import Link from "next/link";
import { apiClient } from "../../services/apiClient";


type FooterLink = {
  key: string;
  title: string;
  url: string;
  weight: string;
};

type FooterProps = {
  props?: any;
  ssr?: boolean;
  api?: string;
};

export default function Footer({ props, ssr, api }: FooterProps) {
  const [footerData, setFooterData] = useState<FooterLink[]>(props ?? []);

  // useEffect(() => {
  //   if (!ssr && api) {
  //     fetch(api)
  //       .then((res) => res.json())
  //       .then((data: FooterProps["props"]) => {
  //         setFooterData(data || {});
  //       })
  //       .catch(console.error);
  //   }
  // }, [ssr, api]);

  useEffect(() => {
      if (api) {
        apiClient(api)
          .then((data: FooterProps["props"]) => {
            console.log("Footer cardList:", data);
            setFooterData(data || []);
          })
          .catch(console.error);
          
      }
    }, [api]);

  //if (!footerData?.footer?.Data?.length) return null;

//  const { HeaderBgColor, SubHeaderBgColor, footer } = footerData;

  return (
    <footer className={styles.footer}>
      <div className={styles.footerLinks}>
        <ul>
          {footerData.map((link: FooterLink, index: number) => (
            <li key={index}>
              {link.url.startsWith('http') ? (
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.title}
                </a>
              ) : (
                <Link href={link.url}>{link.title}</Link>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.footerBottom}>
        © {new Date().getFullYear()} My Company. All rights reserved.
      </div>
    </footer>
  );
}
