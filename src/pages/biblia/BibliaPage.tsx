import { SPLIT_BAR } from "@/components/ui/bubble-section";
import { PageContainer } from "@/components/layout/Page";
import { getBookIllustration } from "@/data/bookIllustrations";
import { SectionHeader } from "@/components/plataforma/CourseCarousel";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/GlassCard";
import { Icon3D } from "@/components/Icon3D";
import { useNavigate } from "react-router-dom";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import bibliaTopoVideo from "@/assets/biblia/biblia-topo.mp4.asset.json";

export default function BibliaPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: books, isLoading } = useQuery({
    queryKey: ['bible-books'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bible_books')
        .select('*')
        .order('book_order');
      if (error) throw error;
      return data;
    }
  });

  const antigoTestamento = books?.filter(b => b.testament === 'antigo') || [];
  const novoTestamento = books?.filter(b => b.testament === 'novo') || [];

  const filterBooks = (booksList: any[]) => {
    if (!searchTerm) return booksList;
    return booksList.filter(book => 
      book.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.abbrev.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // One card tone per group. The pictures avoid the tone of their own group.
  const categories = {
    antigo: [
      { name: 'Pentateuco', filter: 'pentateuco', tone: 'glow-vivid-purple' },
      { name: 'Históricos', filter: 'historicos', tone: 'glow-lime' },
      { name: 'Poéticos', filter: 'poeticos', tone: 'glow-hot-pink' },
      { name: 'Profetas Maiores', filter: 'profetas_maiores', tone: 'glow-vivid-blue' },
      { name: 'Profetas Menores', filter: 'profetas_menores', tone: 'glow-orange' },
      { name: 'Deuterocanônicos', filter: 'deuterocanonicos', tone: 'glow-cyan' }
    ],
    novo: [
      { name: 'Evangelhos', filter: 'evangelhos', tone: 'glow-vivid-red' },
      { name: 'Históricos', filter: 'historico', tone: 'glow-vivid-purple' },
      { name: 'Cartas Paulinas', filter: 'cartas_paulo', tone: 'glow-vivid-blue' },
      { name: 'Cartas Gerais', filter: 'cartas_gerais', tone: 'glow-lime' },
      { name: 'Profético', filter: 'profetico', tone: 'glow-hot-pink' }
    ]
  };

  // On phones the last book of an odd group takes the whole row, at the same height.
  const BookCard = ({ book, tone, wide }: { book: any; tone: string; wide: boolean }) => {
    const picture = getBookIllustration(book.name);
    return (
      <GlassCard
        hoverable
        pressable
        onClick={() => navigate(`/biblia/${book.id}`)}
        className={`aura-card aura-book ${tone} ${wide ? "max-md:col-span-2" : ""} flex cursor-pointer flex-col border-0 p-0 text-white`}
      >
        <div className={`flex aspect-[6/5] min-h-0 items-end justify-center px-3 pt-3 ${wide ? "max-md:aspect-[62/25]" : ""}`}>
          {picture ? (
            <img src={picture} alt="" loading="lazy" className="h-full w-full object-contain object-bottom" />
          ) : (
            <Icon3D name="biblia" className="mb-4 size-20" />
          )}
        </div>
        <div className="book-label flex flex-1 flex-col items-center justify-center px-2 py-2.5 text-center">
          <h3 className="text-balance text-[0.9375rem] font-bold leading-tight">{book.name}</h3>
          <p className="mt-0.5 text-xs">
            {book.chapters_count} {book.chapters_count === 1 ? "capítulo" : "capítulos"}
          </p>
        </div>
      </GlassCard>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-foreground text-base">Carregando livros...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <FuturisticNavbar />
      
      <PageContainer>
        {/* Video animation */}
        <div className="flex justify-center w-full mb-8">
          <GlassCard className="w-full max-w-4xl p-0 overflow-hidden">
            <video
              src={bibliaTopoVideo.url}
              className="aspect-video w-full h-auto object-cover"
              autoPlay
              muted
              playsInline
              preload="metadata"
              onEnded={(e) => {
                e.currentTarget.currentTime = 0;
              }}
              onError={(e) => console.error("Biblia video error:", e)}
              onStalled={() => console.warn("Biblia video stalled")}
            />
          </GlassCard>
        </div>

        <div className="w-full max-w-4xl mx-auto">
          <SectionHeader title="Bíblia Interativa" description="Explore as Sagradas Escrituras de forma interativa e organize seus estudos" />
        </div>

        <div className="relative mb-6">
          <Icon3D name="aviso-busca" className="size-[22px] absolute left-3 top-1/2 transform -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Buscar livro..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Tabs defaultValue="antigo" className="w-full">
          <TabsList className={`${SPLIT_BAR} !h-auto p-0 mb-6`}>
            <TabsTrigger value="antigo" className="h-11 flex-1 min-w-0 rounded-none px-2 text-xs sm:text-sm text-muted-foreground shadow-none data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-semibold data-[state=active]:shadow-none"><span className="truncate">Antigo Testamento ({antigoTestamento.length})</span></TabsTrigger>
            <TabsTrigger value="novo" className="h-11 flex-1 min-w-0 rounded-none px-2 text-xs sm:text-sm text-muted-foreground shadow-none data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-semibold data-[state=active]:shadow-none"><span className="truncate">Novo Testamento ({novoTestamento.length})</span></TabsTrigger>
          </TabsList>

          <TabsContent value="antigo">
            {categories.antigo.map(category => {
              const categoryBooks = filterBooks(antigoTestamento.filter(b => b.category === category.filter));
              if (categoryBooks.length === 0) return null;
              
              return (
                <div key={category.filter} className="mb-8">
                  <SectionHeader title={category.name} className="mb-4" />
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {categoryBooks.map((book, i) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        tone={category.tone}
                        wide={i === categoryBooks.length - 1 && i % 2 === 0}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </TabsContent>

          <TabsContent value="novo">
            {categories.novo.map(category => {
              const categoryBooks = filterBooks(novoTestamento.filter(b => b.category === category.filter));
              if (categoryBooks.length === 0) return null;
              
              return (
                <div key={category.filter} className="mb-8">
                  <SectionHeader title={category.name} className="mb-4" />
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {categoryBooks.map((book, i) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        tone={category.tone}
                        wide={i === categoryBooks.length - 1 && i % 2 === 0}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </TabsContent>
        </Tabs>
      </PageContainer>
    </div>
  );
}
