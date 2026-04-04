import { Mosaic } from "react-loading-indicators";

export const Cargando = () => {
  return (
    <div className="flex flex-col items-center justify-center animate-fade-in pt-16">
      <Mosaic
        color={["#32cd32", "#327fcd", "#cd32cd", "#cd8032"]}
        size="large"
        text="cargando..."
        textColor="black"
      />
    </div>
  );
};
