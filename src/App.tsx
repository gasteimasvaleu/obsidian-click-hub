import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { NavBar, type NavItem } from "@/components/ui/tubelight-navbar";
import { WaterGlassDefs } from "@/components/WaterGlassDefs";
import { LembretesSync } from "@/components/lembretes/LembretesSync";
import { SplashScreen } from "./components/SplashScreen";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemePreferencesProvider } from "./contexts/ThemePreferencesContext";
import { LoadingProvider } from "./contexts/LoadingContext";
import Index from "./pages/Index";
import Oracoes from "./pages/Oracoes";
import Terco from "./pages/Terco";
import Liturgia from "./pages/Liturgia";
import Sacramentos from "./pages/Sacramentos";
import Audiofy from "./pages/Audiofy";
import AmigoDivino from "./pages/AmigoDivino";
import EstudoListPage from "./pages/estudo/EstudoListPage";
import EstudoChatPage from "./pages/estudo/EstudoChatPage";
import Sobre from "./pages/Sobre";
import Games from "./pages/Games";
import GamePlayer from "./pages/games/GamePlayer";
import MemoryPlayer from "./pages/games/MemoryPlayer";
import WordSearchPlayer from "./pages/games/WordSearchPlayer";
import QuizPlayer from "./pages/games/QuizPlayer";
import PuzzlePlayer from "./pages/games/PuzzlePlayer";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Profile from "./pages/Profile";
import Dashboard from "./pages/admin/Dashboard";
import EbooksManager from "./pages/admin/EbooksManager";
import GamesManager from "./pages/admin/GamesManager";
import GameGenerator from "./pages/admin/GameGenerator";
import BibliaPage from "./pages/biblia/BibliaPage";
import BookChaptersPage from "./pages/biblia/BookChaptersPage";
import ChapterReaderPage from "./pages/biblia/ChapterReaderPage";
import DailyDevotionalPage from "./pages/devocional/DailyDevotionalPage";
import DevotionalsManager from "./pages/admin/DevotionalsManager";
import GuiaPais from "./pages/GuiaPais";
import NotFound from "./pages/NotFound";
import PoliticaFamilia from "./pages/PoliticaFamilia";
import TermosDeUso from "./pages/TermosDeUso";
import { ExternalFrame } from "./components/ExternalFrame";
import { useIOSKeyboardReset } from "./hooks/useIOSKeyboardReset";

import { ProtectedRoute } from "./components/admin/ProtectedRoute";


// Plataforma pages
import PlataformaPage from "./pages/plataforma/PlataformaPage";
import CoursePage from "./pages/plataforma/CoursePage";
import ModulePage from "./pages/plataforma/ModulePage";
import LessonPage from "./pages/plataforma/LessonPage";
import CoursesManager from "./pages/admin/plataforma/CoursesManager";
import ModulesManager from "./pages/admin/plataforma/ModulesManager";
import LessonsManager from "./pages/admin/plataforma/LessonsManager";
import MaterialsManager from "./pages/admin/plataforma/MaterialsManager";
import PlatformSettingsManager from "./pages/admin/plataforma/PlatformSettingsManager";
import CarouselsManager from "./pages/admin/plataforma/CarouselsManager";
import PrayersManager from "./pages/admin/PrayersManager";
import ColoringManager from "./pages/admin/ColoringManager";
import HighlightsManager from "./pages/admin/HighlightsManager";
import VipTokenManager from "./pages/admin/VipTokenManager";
import PaywallPreview from "./pages/admin/PaywallPreview";

// Comunidade
import Comunidade from "./pages/Comunidade";
import DownloadPage from "./pages/Download";

// Colorir pages
import ColorirPage from "./pages/colorir/ColorirPage";
import ColoringEditorPage from "./pages/colorir/ColoringEditorPage";
import PhotoTransformPage from "./pages/colorir/PhotoTransformPage";
import MyCreationsPage from "./pages/colorir/MyCreationsPage";

const queryClient = new QueryClient();

const hiddenNavBarRoutes = ['/download', '/login', '/cadastro'];

const NavBarWrapper = ({ items }: { items: typeof navItems }) => {
  const location = useLocation();
  if (hiddenNavBarRoutes.some(r => location.pathname.startsWith(r))) return null;
  return <NavBar items={items} />;
};

// Bottom bar: 5 positions, the main action (Cursos) in the middle; everything else goes to "Mais".
const navItems: NavItem[] = [
  { name: 'Início', url: '/', icon: 'menu-inicio' },
  { name: 'Bíblia', url: '/biblia', icon: 'menu-biblia' },
  { name: 'Cursos', url: '/plataforma', icon: 'menu-cursos', isCenter: true },
  { name: 'Guia para Pais', url: '/guia-pais', icon: 'menu-guia-pais', shortName: 'Guia Pais' },
  { name: 'Mais', url: '#more', icon: 'menu-mais', isMenu: true },
];

const App = () => {
  useIOSKeyboardReset();
  // Check if splash was already shown in this session
  const [isLoading, setIsLoading] = useState(() => {
    const splashShown = sessionStorage.getItem('splashShown');
    return !splashShown;
  });
  const [showSplash, setShowSplash] = useState(isLoading);

  // Initialize RevenueCat after splash
  useEffect(() => {
    if (!isLoading) {
      import('@/lib/revenuecat').then(({ initRevenueCat }) => {
        initRevenueCat();
      });
    }
  }, [isLoading]);

  const handleSplashComplete = () => {
    console.log("Splash completed, setting isLoading to false");
    sessionStorage.setItem('splashShown', 'true');
    setIsLoading(false);
  };

  console.log("App rendering, isLoading:", isLoading);

  return (
    <>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} onGone={() => setShowSplash(false)} />}
      {!isLoading && <MainApp />}
    </>
  );
};

/** Mounted just before the splash fades, so nothing plays or loads behind it for long. */
const MainApp = () => (
    <QueryClientProvider client={queryClient}>
      <ThemePreferencesProvider>
        <AuthProvider>
          <LoadingProvider>
          <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
              <Routes>
                <Route path="/paywall-preview" element={<ProtectedRoute requireAdmin><PaywallPreview /></ProtectedRoute>} />
                <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
                <Route path="/oracoes" element={<ProtectedRoute><Oracoes /></ProtectedRoute>} />
                <Route path="/terco" element={<ProtectedRoute><Terco /></ProtectedRoute>} />
                <Route path="/liturgia" element={<ProtectedRoute><Liturgia /></ProtectedRoute>} />
                <Route path="/sacramentos" element={<ProtectedRoute><Sacramentos /></ProtectedRoute>} />
                <Route path="/audiofy" element={<ProtectedRoute><Audiofy /></ProtectedRoute>} />
                <Route path="/estudo" element={<ProtectedRoute><EstudoListPage /></ProtectedRoute>} />
                <Route path="/estudo/:id" element={<ProtectedRoute><EstudoChatPage /></ProtectedRoute>} />
                <Route path="/amigodivino" element={<ProtectedRoute><AmigoDivino /></ProtectedRoute>} />
                
                <Route path="/sobre" element={<Sobre />} />
                <Route path="/guia-pais" element={<ProtectedRoute><GuiaPais /></ProtectedRoute>} />
                <Route path="/games" element={<ProtectedRoute><Games /></ProtectedRoute>} />
                <Route path="/games/:id/play" element={<ProtectedRoute><GamePlayer /></ProtectedRoute>} />
                <Route path="/games/:gameId/memory" element={<ProtectedRoute><MemoryPlayer /></ProtectedRoute>} />
                <Route path="/games/:gameId/wordsearch" element={<ProtectedRoute><WordSearchPlayer /></ProtectedRoute>} />
                <Route path="/games/:gameId/quiz" element={<ProtectedRoute><QuizPlayer /></ProtectedRoute>} />
                <Route path="/games/:gameId/puzzle" element={<ProtectedRoute><PuzzlePlayer /></ProtectedRoute>} />
                <Route path="/biblia" element={<ProtectedRoute><BibliaPage /></ProtectedRoute>} />
                <Route path="/biblia/:bookId" element={<ProtectedRoute><BookChaptersPage /></ProtectedRoute>} />
                <Route path="/biblia/:bookId/:chapterNumber" element={<ProtectedRoute><ChapterReaderPage /></ProtectedRoute>} />
                <Route path="/devocional" element={<ProtectedRoute><DailyDevotionalPage /></ProtectedRoute>} />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastro" element={<Cadastro />} />
                <Route path="/download" element={<DownloadPage />} />
                <Route path="/politica-familia" element={<PoliticaFamilia />} />
                <Route path="/termos-de-uso" element={<TermosDeUso />} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/comunidade" element={<ProtectedRoute><Comunidade /></ProtectedRoute>} />
                <Route path="/colorir" element={<ProtectedRoute><ColorirPage /></ProtectedRoute>} />
                <Route path="/colorir/editor/photo" element={<ProtectedRoute><ColoringEditorPage /></ProtectedRoute>} />
                <Route path="/colorir/editor/:drawingId" element={<ProtectedRoute><ColoringEditorPage /></ProtectedRoute>} />
                <Route path="/colorir/transformar" element={<ProtectedRoute><PhotoTransformPage /></ProtectedRoute>} />
                <Route path="/colorir/minhas-criacoes" element={<ProtectedRoute><MyCreationsPage /></ProtectedRoute>} />
                <Route path="/plataforma" element={<ProtectedRoute><PlataformaPage /></ProtectedRoute>} />
                <Route path="/plataforma/curso/:courseId" element={<ProtectedRoute><CoursePage /></ProtectedRoute>} />
                <Route path="/plataforma/modulo/:moduleId" element={<ProtectedRoute><ModulePage /></ProtectedRoute>} />
                <Route path="/plataforma/aula/:lessonId" element={<ProtectedRoute><LessonPage /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute requireAdmin><Dashboard /></ProtectedRoute>} />
                <Route path="/admin/ebooks" element={<ProtectedRoute requireAdmin><EbooksManager /></ProtectedRoute>} />
                <Route path="/admin/games" element={<ProtectedRoute requireAdmin><GamesManager /></ProtectedRoute>} />
                <Route path="/admin/games/generate" element={<ProtectedRoute requireAdmin><GameGenerator /></ProtectedRoute>} />
                <Route path="/admin/devocionais" element={<ProtectedRoute requireAdmin><DevotionalsManager /></ProtectedRoute>} />
                <Route path="/admin/plataforma/configuracoes" element={<ProtectedRoute requireAdmin><PlatformSettingsManager /></ProtectedRoute>} />
                <Route path="/admin/plataforma/carrosseis" element={<ProtectedRoute requireAdmin><CarouselsManager /></ProtectedRoute>} />
                <Route path="/admin/oracoes" element={<ProtectedRoute requireAdmin><PrayersManager /></ProtectedRoute>} />
                <Route path="/admin/colorir" element={<ProtectedRoute requireAdmin><ColoringManager /></ProtectedRoute>} />
                <Route path="/admin/highlights" element={<ProtectedRoute requireAdmin><HighlightsManager /></ProtectedRoute>} />
                <Route path="/admin/vip-tokens" element={<ProtectedRoute requireAdmin><VipTokenManager /></ProtectedRoute>} />
                <Route path="/admin/plataforma/cursos" element={<ProtectedRoute requireAdmin><CoursesManager /></ProtectedRoute>} />
                <Route path="/admin/plataforma/modulos" element={<ProtectedRoute requireAdmin><ModulesManager /></ProtectedRoute>} />
                <Route path="/admin/plataforma/aulas" element={<ProtectedRoute requireAdmin><LessonsManager /></ProtectedRoute>} />
                <Route path="/admin/plataforma/materiais" element={<ProtectedRoute requireAdmin><MaterialsManager /></ProtectedRoute>} />
                <Route path="/external-login" element={<ExternalFrame url="https://bibliatoonkids.themembers.com.br/login" title="Login - Biblia Toon Kids" />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            
              <LembretesSync />
              <WaterGlassDefs />
              <NavBarWrapper items={navItems} />
            </BrowserRouter>
          </TooltipProvider>
          </LoadingProvider>
        </AuthProvider>
      </ThemePreferencesProvider>
    </QueryClientProvider>
);

export default App;
