'use client';

import { File, FilePlus, Image, Paperclip } from 'lucide-react';
import type { MaintenanceTask } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/context/app-context';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DocumentListProps {
  tasks: MaintenanceTask[];
}

export function DocumentList({ tasks }: DocumentListProps) {
  const { toast } = useToast();
  const { getTaskName } = useAppContext();
  const allDocuments = tasks.flatMap(task => 
    task.documents.map(doc => ({ ...doc, taskName: getTaskName(task), date: task.date }))
  );

  const handleUploadClick = () => {
    // Simuler le clic sur l'entrée de fichier
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,.pdf';
    input.onchange = () => {
        // Dans une vraie application, vous géreriez le téléchargement du fichier ici.
        toast({
            title: "Téléchargement simulé",
            description: "Dans une application réelle, votre fichier serait maintenant téléchargé.",
        });
    };
    input.click();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Centre de documents</CardTitle>
          <CardDescription>Toutes vos factures et documents en un seul endroit.</CardDescription>
        </div>
        <Button onClick={handleUploadClick}>
            <FilePlus className="mr-2 h-4 w-4" /> Télécharger un document
        </Button>
      </CardHeader>
      <CardContent>
        {allDocuments.length > 0 ? (
          <ul className="space-y-3">
            {allDocuments.map(doc => (
              <li key={doc.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                    {doc.type === 'pdf' ? <File className="w-6 h-6 text-destructive" /> : <Image className="w-6 h-6 text-primary" />}
                    <div>
                        <a href={doc.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">{doc.name}</a>
                        <p className="text-sm text-muted-foreground">{doc.taskName} - {format(new Date(doc.date), 'dd MMM yyyy', { locale: fr })}</p>
                    </div>
                </div>
                <Button variant="ghost" size="icon" asChild>
                    <a href={doc.url} target="_blank" rel="noopener noreferrer">
                        <Paperclip className="w-4 h-4" />
                    </a>
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-10 border border-dashed rounded-lg">
            <p className="text-muted-foreground">Aucun document téléchargé pour l'instant.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
