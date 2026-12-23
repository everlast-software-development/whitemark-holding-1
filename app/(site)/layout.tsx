import { Closing } from "@/components/home/Closing";

/** The pages that end with the invitation. It lives here, once, because Next keeps the previous page in the document. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <Closing />
    </>
  );
}
