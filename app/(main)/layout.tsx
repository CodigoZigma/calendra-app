import NavBarPrivada from "@/componentes/NavBarPrivada";
import NavBarPublica from "@/componentes/NavBarPublica";
import { currentUser } from "@clerk/nextjs/server";

export const MainLayout = async ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const user = await currentUser();

  return (
    <main className="relative">
      {/* Render PrivateNavBar if user exists, otherwise PublicNavBar */}
      {user ? <NavBarPrivada /> : <NavBarPublica />}

      {/* Render the children */}
      <section className="pt-36 ">{children}</section>
    </main>
  );
};

export default MainLayout;
