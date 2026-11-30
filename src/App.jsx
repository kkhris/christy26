import { lazy } from "react";
import AppRoutes from "./AppRoutes";
import Home from "./pages/Home";
import { loadBlueGuardian, loadIbm, loadNusIss, loadWildlight, preloadCase, preloadCases } from "./routeLoaders";

const Wildlight = lazy(loadWildlight);
const BlueGuardian = lazy(loadBlueGuardian);
const NusIss = lazy(loadNusIss);
const Ibm = lazy(loadIbm);

export default function App() {
  return (
    <AppRoutes
      preloadCase={preloadCase}
      preloadCases={preloadCases}
      components={{
        Home,
        Wildlight,
        BlueGuardian,
        NusIss,
        Ibm,
      }}
    />
  );
}
