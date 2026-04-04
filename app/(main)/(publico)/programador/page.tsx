import { Cargando } from "@/componentes/Cargando";
import { useUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";

const Programador = () => {
  const { user, isLoaded } = useUser(); // Using `isLoaded` to check if user data is available

  if (!isLoaded) {
    // Display loading until user data is loaded
    return <Cargando />;
  }
  if (!user) {
    // Redirect to login if no user is found
    return redirect("/ingreso");
  }
  // Once user is available, redirect to the booking page [Public Profile Page]
  //return redirect(`/programador/${user.id}`);
  return redirect(`/programador/${user.id}`);
};

export default Programador;
