'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { FileCode } from 'lucide-react';


export default function Leaderboard() {

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow className="border-b-border/50">
            <TableHead className="w-[50px]">#</TableHead>
            <TableHead>Utente</TableHead>
            <TableHead className="text-right">Punti</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
           {/* La query è disabilitata per prevenire errori di permessi */}
        </TableBody>
      </Table>
       <div className="text-center py-8">
          <div className="inline-block bg-muted rounded-full p-4 mb-4">
              <FileCode className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold">Classifica in costruzione</h3>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
            Stiamo migliorando il sistema di punteggio. La classifica tornerà presto, più giusta e competitiva che mai!
          </p>
        </div>
    </>
  );
}
