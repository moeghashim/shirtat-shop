import { Download, FileText, LockKeyhole } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { demoFeedback } from "@/lib/demo-feedback";

import type { ProfileDocument } from "./profile-data";

export function ProfileDocuments({ documents }: { documents: ProfileDocument[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-base font-medium">Documents</h2>
        <Button onClick={() => demoFeedback("Add document")} size="sm">
          <FileText data-icon="inline-start" />
          Add document
        </Button>
      </div>

      <Table className="min-w-160 border-y">
        <TableCaption className="sr-only">Documents attached to this contractor profile</TableCaption>
        <TableHeader className="[&_th]:h-8">
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-2/5">
              <span className="sr-only">Document</span>
            </TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Updated</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Access</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <TableRow key={document.id}>
              <TableCell className="font-medium [overflow-wrap:anywhere] whitespace-normal">{document.name}</TableCell>
              <TableCell className="text-muted-foreground">{document.category}</TableCell>
              <TableCell className="text-muted-foreground">{document.updatedAt}</TableCell>
              <TableCell>
                <Badge className="bg-success-surface text-success" variant="secondary">
                  {document.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                {document.isRestricted ? (
                  <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs" title="Restricted">
                    <LockKeyhole aria-hidden="true" className="size-3.5" />
                    Restricted
                  </span>
                ) : (
                  <Button
                    onClick={() => demoFeedback(`Download ${document.name}`)}
                    aria-label={`Download ${document.name}`}
                    size="icon-sm"
                    variant="ghost"
                  >
                    <Download />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
