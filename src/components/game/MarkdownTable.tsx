'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface MarkdownTableProps {
  markdown: string;
}

export function MarkdownTable({ markdown }: MarkdownTableProps) {
  const lines = markdown.trim().split('\n');
  if (lines.length < 2) return null;

  const parseLine = (line: string) => line.split('|').map(s => s.trim()).filter(Boolean);

  const header = parseLine(lines[0]);
  const rows = lines.slice(2).map(parseLine);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {header.map((col, i) => (
            <TableHead key={i}>{col}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, i) => (
          <TableRow key={i}>
            {row.map((cell, j) => (
              <TableCell key={j} className={j > 0 ? 'text-center' : ''}>{cell}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
