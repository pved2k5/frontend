// pages/[...slug].tsx
import { GetServerSideProps } from "next";
import Head from "next/head";
import ComponentRenderer from "../src/ComponentRenderer";
import { resolvePath, fetchComponentProps } from "../src/api/drupal";
//import '../src/styles/globals.css';


type LayoutBlock = {
  Name: string;
  Key: string;
  Api?: string;
  props?: any;
  ssr?: boolean;
};

type PageProps = {
  title: string;
  body: string;
  headerLayout: LayoutBlock[];
  layout: LayoutBlock[];
  footerLayout: LayoutBlock[];
};

export const getServerSideProps: GetServerSideProps<PageProps> = async ({ params }) => {
  const slugArray = (params?.slug as string[]) || [];
  let path = "/" + slugArray.join("/");
  if (path === "//") path = "/";

  const pageData = await resolvePath(path);
  if (!pageData || pageData.status === "not_found") {
    return { notFound: true };
  }
//console.log("Fetched contentlkjhjhj",pageData);
  // Extract components by section
  const headerBlocks: LayoutBlock[] = pageData.Components.Header || [];
  const contentBlocks: LayoutBlock[] = pageData.Components.Content || [];
  const footerBlocks: LayoutBlock[] = pageData.Components.Footer || [];

    //console.log("Fetched header:", headerBlocks);
  //console.log("Fetched content:", layout);
  //console.log("Fetched footer:", footerLayout);

  // Allowed keys for SSR API fetching
  const allowedKeys = ["hero_banner", "flip_cards", "roi_form", "mega_menu_header", "footer"];

  // Helper: fetch data for any section
  const fetchSectionComponents = async (blocks: LayoutBlock[]) => {
    return Promise.all(
      blocks.map(async (block) => {
        //console.log("Fetched Key:", block.Key);
        if (allowedKeys.includes(block.Key?.toLowerCase()) && block.Api) {
          //console.log("Passed Key:", block.Key);
          const props = await fetchComponentProps(block.Api);
          return { ...block, props, ssr: true };
        }
        return { ...block, props: null, ssr: true };
      })
    );
  };

  // Fetch all sections
  const headerLayout = await fetchSectionComponents(headerBlocks);
  const layout = await fetchSectionComponents(contentBlocks);
  const footerLayout = await fetchSectionComponents(footerBlocks);



  return {
    props: {
      title: pageData.title || "",
      body: pageData.body || "",
      headerLayout,
      layout,
      footerLayout
    }
  };
};

export default function CatchAllPage({
  title,
  body,
  headerLayout,
  layout,
  footerLayout
}: PageProps) {
  return (
    <>
      <Head>
        <title>{title || "Untitled"}</title>
        <meta name="description" content={(body || "").slice(0, 160)} />
      </Head>

      {/* Render Header */}
      <ComponentRenderer layout={headerLayout} />

      <main style={{ padding: "1.5rem" }}>
        <h1>{title}</h1>
        <ComponentRenderer layout={layout} />
      </main>

      {/* Render Footer */}
      <ComponentRenderer layout={footerLayout} />
    </>
  );
}
