import { getClientRecord } from "@/lib/getInviteData";
import { notFound, redirect } from "next/navigation";
import { isAdminSession } from "@/lib/adminGuard";
import EditClientForm from "./EditClientForm";

interface Props { params: Promise<{ slug: string }>; }

export default async function EditClientPage({ params }: Props) {
  if (!(await isAdminSession())) redirect("/login?expired=1");
  const { slug } = await params;
  const record = await getClientRecord(slug);
  if (!record) notFound();
  return <EditClientForm record={record} />;
}
