import { getClientRecord } from "@/lib/getInviteData";
import { notFound } from "next/navigation";
import EditClientForm from "./EditClientForm";

interface Props { params: Promise<{ slug: string }>; }

export default async function EditClientPage({ params }: Props) {
  const { slug } = await params;
  const record = await getClientRecord(slug);
  if (!record) notFound();
  return <EditClientForm record={record} />;
}
