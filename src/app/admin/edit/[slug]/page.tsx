import { getInviteData } from "@/lib/getInviteData";
import { notFound } from "next/navigation";
import EditInviteClient from "./EditInviteClient";
import { adminDb } from "@/lib/firebase/admin";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function EditInvitePage({ params }: Props) {
  const { slug } = await params;

  // Admin edit needs the raw doc (any status), bypassing the public cache
  const snap = await adminDb().collection("invitations").doc(slug).get();
  if (!snap.exists) notFound();

  const invite = { ...snap.data(), slug } as any;

  return <EditInviteClient invite={invite} />;
}
