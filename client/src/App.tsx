import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import BreathSession from "./pages/BreathSession";
import Protocols from "./pages/Protocols";
import History from "./pages/History";
import Learn from "./pages/Learn";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/session/:protocol" component={BreathSession} />
      <Route path="/protocols" component={Protocols} />
      <Route path="/history" component={History} />
      <Route path="/learn" component={Learn} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
