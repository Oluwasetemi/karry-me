import { createFileRoute } from "@tanstack/react-router";
import { Button } from "../components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "../components/ui/tooltip";


export const Route = createFileRoute("/")({
  component: Index,
});



function Index():  {
  return (
    <div className="p-2">
      <h3>Welcome Home!</h3>
    
    </div>
  );
}
