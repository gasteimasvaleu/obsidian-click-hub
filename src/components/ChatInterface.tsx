import { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, Send, Loader2 } from "lucide-react";
import { BubbleTitleText } from "@/components/ui/bubble-title-text";
import amigoDivinoImg from "@/assets/more-menu/amigo-divino.png";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAIConsent } from "@/hooks/useAIConsent";
import { AIConsentDialog } from "@/components/AIConsentDialog";
import { useLoading } from "@/contexts/LoadingContext";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ReactMarkdown from "react-markdown";

interface ChatInterfaceProps {
  open: boolean;
  onClose: () => void;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_SUGGESTIONS = [
  "Como lidar com birras à luz da Bíblia?",
  "Meu filho está com medo, o que fazer?",
  "Uma oração em família",
  "Como ensinar perdão aos filhos?",
];

export const ChatInterface = ({ open, onClose }: ChatInterfaceProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [viewportTop, setViewportTop] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const { toast } = useToast();
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { showConsent, setShowConsent, acceptConsent, requireConsent } = useAIConsent();
  const pendingMessageRef = useRef<string | null>(null);
  const { showLoading, hideLoading } = useLoading();

  // Auto-scroll messages
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isLoading]);

  // Track visual viewport for iOS keyboard
  useEffect(() => {
    if (!open) return;

    const getViewportHeight = () => window.visualViewport?.height ?? window.innerHeight;
    const updateViewportHeight = () => {
      const vvp = window.visualViewport;
      setViewportHeight(getViewportHeight());
      setViewportTop(vvp?.offsetTop ?? 0);
      setKeyboardOpen(vvp ? window.innerHeight - vvp.height > 150 : false);
    };

    updateViewportHeight();

    const vv = window.visualViewport;
    vv?.addEventListener("resize", updateViewportHeight);
    vv?.addEventListener("scroll", updateViewportHeight);
    window.addEventListener("resize", updateViewportHeight);

    return () => {
      vv?.removeEventListener("resize", updateViewportHeight);
      vv?.removeEventListener("scroll", updateViewportHeight);
      window.removeEventListener("resize", updateViewportHeight);
    };
  }, [open]);

  // Lock body + #root scroll while modal is open; reset viewport on close
  useEffect(() => {
    if (!open) return;

    const rootEl = document.getElementById('root');

    const originalBodyOverflow = document.body.style.overflow;
    const originalBodyOverscroll = document.body.style.overscrollBehavior;
    const originalRootOverflow = rootEl?.style.overflow ?? '';
    const originalRootOverscroll = rootEl?.style.overscrollBehavior ?? '';

    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    if (rootEl) {
      rootEl.style.overflow = "hidden";
      rootEl.style.overscrollBehavior = "none";
    }

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.body.style.overscrollBehavior = originalBodyOverscroll;
      if (rootEl) {
        rootEl.style.overflow = originalRootOverflow;
        rootEl.style.overscrollBehavior = originalRootOverscroll;
        rootEl.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    };
  }, [open]);

  const autoResize = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  }, []);

  useEffect(() => {
    autoResize();
  }, [input, autoResize]);

  const doSendMessage = async (message: string) => {
    const userMessage: Message = { role: "user", content: message };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    showLoading('Enviando mensagem...');

    try {
      const history = messages.slice(-20);
      const { data, error } = await supabase.functions.invoke("amigo-divino-chat", {
        body: { message, history },
      });

      if (error) throw new Error("Falha ao comunicar com o servidor");

      const assistantContent: string = data?.response || "";

      setMessages((prev) => [...prev, {
        role: "assistant",
        content: assistantContent || "Desculpe, não consegui processar sua mensagem.",
      }]);
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Erro na conexão",
        description: "Não foi possível enviar sua mensagem. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      hideLoading();
    }
  };

  const handleSendMessage = () => {
    if (!input.trim() || isLoading) return;
    const message = input;
    setInput("");
    requireConsent(() => { doSendMessage(message); });
    if (!localStorage.getItem("ai_consent_accepted")) {
      pendingMessageRef.current = message;
    }
  };

  const handleConsentAccepted = () => {
    acceptConsent();
    if (pendingMessageRef.current) {
      doSendMessage(pendingMessageRef.current);
      pendingMessageRef.current = null;
    }
  };

  const handleConsentCancelled = () => {
    setShowConsent(false);
    pendingMessageRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput("");
    requireConsent(() => { doSendMessage(suggestion); });
    if (!localStorage.getItem("ai_consent_accepted")) {
      pendingMessageRef.current = suggestion;
    }
  };

  if (!open) return null;

  return (
    <div
      className={`fixed left-0 right-0 ${keyboardOpen ? "z-[60]" : "z-50"} flex flex-col bg-black/60 backdrop-blur-sm`}
      style={{
        top: `${viewportTop}px`,
        height: viewportHeight ? `${viewportHeight}px` : "100dvh",
      }}
    >
      {/* Padding wrapper for safe areas + visual margin */}
      <div
        className="flex flex-1 flex-col min-h-0 p-3"
        style={{
          paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.75rem)",
          paddingBottom: keyboardOpen ? "0.75rem" : "calc(env(safe-area-inset-bottom, 0px) + 5.5rem)",
        }}
      >
        {/* Card */}
        <div className="flex flex-1 flex-col rounded-2xl overflow-hidden min-h-0 border border-border/40 shadow-2xl">
          {/* Header */}
          <div className="shrink-0 neon-glow-user feature-bubble bubble-user relative z-[2] rounded-2xl px-4 text-feature-foreground">
            <span aria-hidden className="border-beam" />
            <div className="relative z-[2] flex items-center gap-3 py-3">
              <img src={amigoDivinoImg} alt="" className="h-10 w-10 object-contain shrink-0" />
              <h1 className="bubble-title"><BubbleTitleText text="Amigo Divino" /></h1>
              <button
                type="button"
                onClick={onClose}
                aria-label="Voltar"
                className="ml-auto flex items-center -space-x-1 p-2"
              >
                {[0, 1, 2, 3].map((i) => (
                  <ChevronLeft
                    key={i}
                    aria-hidden
                    className="back-arrow h-5 w-5 text-primary-foreground"
                    strokeWidth={3}
                    style={{ ["--arrow-opacity" as string]: 0.2 + (0.8 * i) / 3, animationDelay: `${(3 - i) * 0.12}s` }}
                  />
                ))}
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={messagesContainerRef}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-card/95 px-3 backdrop-blur-sm"
          >
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center py-10 animate-fade-in">
                <div className="w-14 h-14 flex items-center justify-center mb-4">
                  <img src={amigoDivinoImg} alt="" className="h-12 w-12 object-contain" />
                </div>
                <p className="text-base text-muted-foreground text-center mb-6 max-w-xs">
                  Olá! Sou seu conselheiro espiritual. Como posso ajudar sua família hoje?
                </p>
                <div className="flex flex-wrap gap-2 justify-center max-w-sm">
                  {QUICK_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="px-3 py-2 text-xs rounded-full border border-primary/30 bg-primary/5 text-primary hover:bg-primary/15 transition-colors duration-200 active:scale-95"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 py-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
                >
                  {message.role === "assistant" && (
                    <Avatar className="h-7 w-7 mt-1 shrink-0">
                      <AvatarFallback className="bg-transparent">
                        <img src={amigoDivinoImg} alt="" className="h-7 w-7 object-contain" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-[80%] px-4 py-3 text-sm ${
                      message.role === "user"
                        ? "bg-gradient-to-br from-primary/25 to-primary/10 border border-primary/30 rounded-2xl rounded-br-md text-foreground"
                        : "bg-muted/40 backdrop-blur-sm border border-border/50 rounded-2xl rounded-bl-md text-foreground"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <div className="prose prose-invert prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-headings:my-2 prose-strong:text-primary">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-2 justify-start animate-fade-in">
                  <Avatar className="h-7 w-7 mt-1 shrink-0">
                    <AvatarFallback className="bg-transparent">
                      <img src={amigoDivinoImg} alt="" className="h-7 w-7 object-contain" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted/40 backdrop-blur-sm border border-border/50 px-5 py-4 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1.5 items-center">
                      <span className="w-2 h-2 rounded-full bg-primary/60 bouncing-dot" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 rounded-full bg-primary/60 bouncing-dot" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 rounded-full bg-primary/60 bouncing-dot" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Composer */}
          <div className="shrink-0 bg-card px-3 py-3">
            <div className="flex items-end gap-2 rounded-2xl border border-input bg-secondary px-3 py-2 transition-colors focus-within:border-primary">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Digite sua mensagem..."
                disabled={isLoading}
                rows={1}
                className="scrollbar-none max-h-[120px] flex-1 resize-none border-none bg-transparent py-1.5 text-base text-foreground outline-none placeholder:text-muted-foreground"
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !input.trim()}
                size="icon"
                className="h-9 w-9 rounded-full bg-primary hover:bg-primary/80 text-primary-foreground transition-all duration-200 active:scale-90 disabled:opacity-30 shrink-0"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AIConsentDialog
        open={showConsent}
        onAccept={handleConsentAccepted}
        onCancel={handleConsentCancelled}
      />
    </div>
  );
};
