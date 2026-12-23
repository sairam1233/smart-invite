import { redirect } from "next/navigation";
import { getAllInvites, getInvitesWithoutLogin } from "@/lib/getInviteData";
import { isAdminSession } from "@/lib/adminGuard";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  if (!(await isAdminSession())) redirect("/login?expired=1");
  const [invites, waiting] = await Promise.all([getAllInvites(), getInvitesWithoutLogin()]);

  return <AdminClient invites={invites} waiting={waiting} />;
}
