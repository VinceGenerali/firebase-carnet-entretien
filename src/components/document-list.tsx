'use client';

import { File, FilePlus, Image, Paperclip } from 'lucide-react';
import type { MaintenanceTask } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useToast } from '@/hooks/use-toast';

interface DocumentListProps {
  tasks: MaintenanceTask[];
}

export function DocumentList({ tasks }: DocumentListProps) {
  const { toast } = useToast();
  const allDocuments = tasks.flatMap(task => 
    task.documents.map(doc => ({ ...doc, taskName: task.taskName, date: task.date }))
  );

  const handleUploadClick = () => {
    // Simulate file input click
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,.pdf';
    input.onchange = () => {
        // In a real app, you would handle the file upload here.
        toast({
            title: "Upload Simulated",
            description: "In a real application, your file would now be uploaded.",
        });
    };
    input.click();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Document Hub</CardTitle>
          <CardDescription>All your invoices and documents in one place.</CardDescription>
        </div>
        <Button onClick={handleUploadClick}>
            <FilePlus className="mr-2 h-4 w-4" /> Upload Document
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
                        <p className="text-sm text-muted-foreground">{doc.taskName} - {new Date(doc.date).toLocaleDateString()}</p>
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
            <p className="text-muted-foreground">No documents uploaded yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
