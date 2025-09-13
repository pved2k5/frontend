import React, { useEffect, useState } from "react";
import { apiClient } from "../../services/apiClient";
import Link from "next/link";
import styles from "./Header.module.scss";

type HeaderLink = {
  key: string;
  title: string;
  url: string;
  weight: string;
};

type HeaderProps = {
  props?: any;
  ssr?: boolean;
  api?: string;
};

export default function Header({ props, ssr, api }: HeaderProps) {
  const [headerData, setHeaderData] = useState<HeaderLink[]>(props ?? []);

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
          .then((data: HeaderProps["props"]) => {
            console.log("Header cardList:", data);
            setHeaderData(data || []);
          })
          .catch(console.error);
          
      }
    }, [api]);

  //if (!footerData?.footer?.Data?.length) return null;

//  const { HeaderBgColor, SubHeaderBgColor, footer } = footerData;

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.siteTitle}>My Site</div>
        <nav className={styles.mainNav}>
         
        {headerData.map((link) => (
          <Link key={link.key} href={link.url}>
              {link.title}
            </Link>
          ))}
          
      </nav>
      </div>
    </header>
  );
}