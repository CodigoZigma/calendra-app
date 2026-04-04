"use client";
import { BlinkBlur } from "react-loading-indicators";

const Agendando = () => {
  return (
    <div className="flex items-center justify-center">
      <BlinkBlur
        color={["#32cd32", "#327fcd", "#cd32cd", "#cd8032"]}
        size="large"
        text="Evento de Agenda, no de click en ningún lugar⛔⛔..."
        textColor="black"
      />
    </div>
  );
};

export default Agendando;
