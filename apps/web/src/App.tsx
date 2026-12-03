import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { Layout } from "@/components/Layout";
import { PaginaAmbientes } from "@/paginas/PaginaAmbientes";
import { PaginaChamados } from "@/paginas/PaginaChamados";
import { PaginaTecnicos } from "@/paginas/PaginaTecnicos";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<PaginaChamados />} />
          <Route path="/ambientes" element={<PaginaAmbientes />} />
          <Route path="/tecnicos" element={<PaginaTecnicos />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Toaster richColors position="top-right" />
    </BrowserRouter>
  );
}
