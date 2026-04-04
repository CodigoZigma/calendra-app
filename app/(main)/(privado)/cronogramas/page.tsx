import FormularioCronograma from "@/componentes/formularios/FormularioCronograma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/componentes/ui/card";
import { obtenerCronograma } from "@/dal/DAL-Cronograma";
import { auth } from "@clerk/nextjs/server";

// Default export function for the SchedulePage component
const Cronograma = async () => {
  // Check if the user is authenticated (using Clerk authentication)
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn(); // Redirect to sign-in page if user is not authenticated

  // Query the database to fetch the user's schedule based on the authenticated user
  const cronograma = await obtenerCronograma(userId);

  return (
    <Card className="max-w-md mx-auto border-8 border-blue-200 shadow-2xl shadow-accent-foreground">
      <CardHeader>
        <CardTitle>Cronograma</CardTitle> {/* Display title for the page */}
      </CardHeader>
      <CardContent>
        <FormularioCronograma cronograma={cronograma} />
        {/* Render the ScheduleForm component with the fetched schedule */}
      </CardContent>
    </Card>
  );
};

export default Cronograma;
