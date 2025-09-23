import { Lightbulb, Newspaper } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';

interface AiTipsCardProps {
  tips: string;
  news: string;
}

export function AiTipsCard({ tips, news }: AiTipsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Aperçus alimentés par l'IA</CardTitle>
        <CardDescription>
          Conseils d'entretien et actualités sélectionnés pour votre véhicule.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="flex items-center text-lg font-semibold mb-2">
            <Lightbulb className="w-5 h-5 mr-2 text-primary" />
            Conseils d'entretien
          </h3>
          <p className="text-sm text-muted-foreground whitespace-pre-line">{tips}</p>
        </div>
        <Separator />
        <div>
          <h3 className="flex items-center text-lg font-semibold mb-2">
            <Newspaper className="w-5 h-5 mr-2 text-primary" />
            Actualités pertinentes
          </h3>
          <p className="text-sm text-muted-foreground whitespace-pre-line">{news}</p>
        </div>
      </CardContent>
    </Card>
  );
}
