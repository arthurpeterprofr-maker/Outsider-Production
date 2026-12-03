import "@/App.css";
import "@/rtl.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { LangProvider, LangDir } from "./lib/i18n";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import ResetPassword from "./pages/ResetPassword";
import Artists from "./pages/Artists";
import ArtistDetail from "./pages/ArtistDetail";
import AiStudio from "./pages/AiStudio";
import VoiceRoom from "./pages/VoiceRoom";
import Catalogue from "./pages/Catalogue";
import { ThemeClass } from "./lib/theme";
import { WhatsAppFloat } from "./components/WhatsApp";

function App() {
  return (
    <LangProvider>
      <BrowserRouter>
        <ThemeClass />
        <LangDir />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/reset" element={<ResetPassword />} />
          <Route path="/artistes" element={<Artists />} />
          <Route path="/artistes/:slug" element={<ArtistDetail />} />
          <Route path="/ai-studio" element={<AiStudio />} />
          <Route path="/voice-room" element={<VoiceRoom />} />
          <Route path="/cinema" element={<Catalogue key="films" kind="films" />} />
          <Route path="/publicites" element={<Catalogue key="ads" kind="ads" />} />
        </Routes>
        <WhatsAppFloat />
      </BrowserRouter>
      <Toaster theme="dark" position="bottom-right" />
    </LangProvider>
  );
}

export default App;
