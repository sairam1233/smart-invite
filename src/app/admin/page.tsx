import { getAllInvites } from "@/lib/getInviteData";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const invites = await getAllInvites();
  
  return <AdminClient invites={invites} />;
}
