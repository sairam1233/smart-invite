import { Metadata } from "next";
import { TEMPLATES } from "@/data/templates";
import TemplateGrid from "./TemplateGrid";

export const metadata: Metadata = {
  title: "Internal Templates",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SecretTemplatesPage() {
  return (
    <main>
      <TemplateGrid templates={TEMPLATES} />
    </main>
  );
}
