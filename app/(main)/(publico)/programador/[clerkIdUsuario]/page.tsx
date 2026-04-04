import PublicProfile from "@/componentes/PerfilPublico";
import { clerkClient } from "@clerk/nextjs/server";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ clerkIdUsuario: string }>;
}) {
  const { clerkIdUsuario } = await params;
  const client = await clerkClient();
  const user = await client.users.getUser(clerkIdUsuario);
  const { fullName } = user; // Extract the user's full name

  // Render PublicProfile component
  return <PublicProfile userId={clerkIdUsuario} fullName={fullName} />;
}
