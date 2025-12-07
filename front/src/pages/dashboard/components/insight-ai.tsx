import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TextAnimate } from "@/components/ui/text-animate";
import { Sparkles, Loader2 } from "lucide-react";

type InsightAiProps = {
  isPending: boolean;
  hasGenerated: boolean;
  isGenerating: boolean;
  aiResponse: string;
  animate: boolean;
  onClick: () => void;
};

export const InsightAi = ({
  isPending,
  aiResponse,
  animate,
  hasGenerated,
  isGenerating,
  onClick,
}: InsightAiProps) => {
  return (
    <Card className="shadow-medium gradient-card border-2 border-primary/10">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-xl">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          Insights de IA sobre o Clima
        </CardTitle>
        <Button
          onClick={() => onClick()}
          disabled={isPending}
          className="gap-2"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Gerando...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {hasGenerated ? "Gerar Novamente" : "Gerar Análise"}
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasGenerated && !isGenerating && !aiResponse ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              Análise Climática com IA
            </h3>
            <p className="text-muted-foreground max-w-md">
              Clique no botão acima para gerar uma análise detalhada das
              condições climáticas usando inteligência artificial.
            </p>
          </div>
        ) : (
          <div className="prose prose-sm max-w-none">
            <div className="text-base leading-relaxed whitespace-pre-wrap">
              {animate ? (
                <TextAnimate
                  animation="fadeIn"
                  as="p"
                  by="line"
                  delay={0.5}
                  duration={10}
                  once={true}
                >
                  {aiResponse}
                </TextAnimate>
              ) : (
                <>{aiResponse}</>
              )}

              {isGenerating && (
                <span className="inline-block w-2 h-5 bg-primary animate-pulse ml-1 align-middle" />
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
