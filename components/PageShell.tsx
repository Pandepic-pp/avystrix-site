import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** Header, content and footer for every page except the home page. */
export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="page">{children}</main>
      <SiteFooter />
    </>
  );
}
