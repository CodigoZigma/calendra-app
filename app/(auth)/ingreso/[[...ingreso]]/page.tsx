import { SignIn } from "@clerk/nextjs";
import Image from "next/image";

const Ingreso = () => {
  return (
    <main className="flex flex-col items-center p-5 gap-10 animate-fade-in ">
      <Image
        src="/assets/logo.svg"
        width={100}
        height={100}
        alt="Logo"
        priority
      />
      <h1 className="text-2xl font-bold">Bienvenido a Calendra</h1>
      <div className="mt-3">
        <SignIn />
      </div>
    </main>
  );
};

export default Ingreso;
