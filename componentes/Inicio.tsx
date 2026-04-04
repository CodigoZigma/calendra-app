import { SignIn } from "@clerk/nextjs";
import Image from "next/image";
import { neobrutalism } from "@clerk/themes";

const Inicio = () => {
  return (
    <main className="flex items-center p-10 gap-24 animate-fade-in max-md:flex-col">
      {/* Section with branding, heading, subheading, and illustration */}
      <section className="flex flex-col items-center">
        {/* App Logo */}
        <Image src="/assets/logo.svg" width={250} height={250} alt="Logo" />

        {/* Main Heading */}
        <h1 className="text-2xl font-black lg:text-3xl">
          Tu tiempo, perfectamente planeado
        </h1>

        {/* Subheading */}
        <p className="font-extralight">
          Únete a millones de profesionales que fácilmente programar reuniones
          con la herramienta de encuentros #1
        </p>

        {/* Illustration below the text */}
        <Image src="/assets/planning.svg" width={400} height={400} alt="Logo" />
      </section>

      {/* Clerk Sign-In Component with custom theme */}
      <div className="mt-3">
        <SignIn
          routing="hash" // Keeps sign-in UI on the same page using hash-based routing
          appearance={{
            baseTheme: neobrutalism, // Applies the neobrutalism theme style to the sign-in UI
          }}
        />
      </div>
    </main>
  );
};

export default Inicio;
