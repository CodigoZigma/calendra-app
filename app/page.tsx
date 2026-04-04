import Inicio from "@/componentes/Inicio";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const user = await currentUser();

  <h1>{user?.fullName}</h1>;
  // If no user is logged in, render the public landing page
  if (!user) return <Inicio />;

  // If user is logged in, redirect them to the events page
  return redirect("/eventos");
}
