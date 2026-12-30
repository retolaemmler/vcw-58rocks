import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, MessageSquare, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  lang: string;
  created_at: string;
}

const PAGE_SIZE = 200;

const ContactAdmin = () => {
  const [rows, setRows] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    void (async () => {
      const { data } = await supabase
        .from("contact_submissions")
        .select("id, name, email, message, lang, created_at")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(PAGE_SIZE);
      if (data) setRows(data);
      setLoading(false);
    })();
  }, []);

  const remove = async (id: string) => {
    if (!window.confirm("Delete this message?")) return;
    const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
    if (error) toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    else { setRows((prev) => prev.filter((r) => r.id !== id)); toast({ title: "Deleted" }); }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" /> Contact Messages <Badge variant="secondary">{rows.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No messages yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>From</TableHead>
                <TableHead>Message</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap text-sm">{new Date(r.created_at).toLocaleString("de-CH")}</TableCell>
                  <TableCell className="text-sm">
                    <div className="font-medium">{r.name}</div>
                    <a href={`mailto:${r.email}`} className="text-primary hover:underline">{r.email}</a>
                    <div className="text-xs text-muted-foreground uppercase">{r.lang}</div>
                  </TableCell>
                  <TableCell className="text-sm whitespace-pre-wrap max-w-md">{r.message}</TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => remove(r.id)} aria-label="Delete message">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default ContactAdmin;
