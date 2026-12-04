import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider } from "./i18n";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { BoardPage } from "./pages/BoardPage";
import { RoutesPage } from "./pages/RoutesPage";
import { MapPage } from "./pages/MapPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col">
            <Header />
            <Routes>
              <Route path="/" element={<BoardPage />} />
              <Route path="/routes" element={<RoutesPage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="*" element={<BoardPage />} />
            </Routes>
            <Footer />
          </div>
        </BrowserRouter>
      </I18nProvider>
    </QueryClientProvider>
  );
}
