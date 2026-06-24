"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FileText, Plus, Trash2, X, CheckCircle2, Pencil, Eye, EyeOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { toast } from "sonner";
import type { BlogPost } from "@/lib/types";
import { Kpi } from "../_components/kpi";

/** Blog post shape returned by /api/admin/blog (list view omits `content`). */
type AdminBlogPost = Omit<BlogPost, "content"> & { content?: string };

const CATEGORY_OPTIONS = ["Guides", "Tips", "Company", "Industry", "Case Studies", "Announcements"];

interface PostForm {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string;
  coverImage: string;
  authorName: string;
  published: boolean;
}

const EMPTY_FORM: PostForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "Guides",
  tags: "",
  coverImage: "",
  authorName: "Lustre Team",
  published: true,
};

/** Convert a title to a URL-safe slug (lowercase, hyphenated). */
function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function BlogPage() {
  const { data, loading, error, refetch } = useFetch<{ posts: AdminBlogPost[] }>(
    "/api/admin/blog?XTransformPort=3000",
  );
  const posts = data?.posts ?? [];

  const [editorOpen, setEditorOpen] = useState(false);
  const [editPost, setEditPost] = useState<AdminBlogPost | null>(null);
  const [form, setForm] = useState<PostForm>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminBlogPost | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Bulk operations
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const toggleSelect = (id: string) => {
    setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  };
  const toggleSelectAll = () => {
    if (selected.size === posts.length) setSelected(new Set());
    else setSelected(new Set(posts.map((p) => p.id)));
  };
  const bulkPublish = async (publish: boolean) => {
    setBulkBusy(true);
    let ok = 0;
    for (const id of Array.from(selected)) {
      try {
        const res = await fetch(`/api/admin/blog/${id}?XTransformPort=3000`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ published: publish }) });
        if (res.ok) ok++;
      } catch { /* continue */ }
    }
    toast.success(`${ok} post${ok !== 1 ? "s" : ""} ${publish ? "published" : "unpublished"}`);
    setSelected(new Set());
    setBulkBusy(false);
    refetch();
  };
  const bulkDelete = async () => {
    setBulkBusy(true);
    let ok = 0;
    for (const id of Array.from(selected)) {
      try {
        const res = await fetch(`/api/admin/blog/${id}?XTransformPort=3000`, { method: "DELETE" });
        if (res.ok) ok++;
      } catch { /* continue */ }
    }
    toast.success(`${ok} post${ok !== 1 ? "s" : ""} deleted`);
    setSelected(new Set());
    setBulkDeleteOpen(false);
    setBulkBusy(false);
    refetch();
  };

  const publishedCount = posts.filter((p) => p.published).length;

  const openNew = () => {
    setEditPost(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setEditorOpen(true);
  };

  const openEdit = async (p: AdminBlogPost) => {
    setEditPost(p);
    // Fetch the full post (with content) from the [id] endpoint — the list
    // API omits `content` for performance, so we must fetch it separately.
    try {
      const res = await fetch(`/api/admin/blog/${p.id}?XTransformPort=3000`);
      const data = await res.json();
      const fullPost = data.post ?? p;
      setForm({
        title: fullPost.title,
        slug: fullPost.slug,
        excerpt: fullPost.excerpt,
        content: fullPost.content ?? "",
        category: fullPost.category,
        tags: fullPost.tags,
        coverImage: fullPost.coverImage ?? "",
        authorName: fullPost.authorName,
        published: fullPost.published,
      });
    } catch {
      // Fallback to list data if fetch fails
      setForm({
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        content: p.content ?? "",
        category: p.category,
        tags: p.tags,
        coverImage: p.coverImage ?? "",
        authorName: p.authorName,
        published: p.published,
      });
    }
    setSlugTouched(true);
    setEditorOpen(true);
  };

  // Auto-generate slug from title until user manually edits the slug field.
  useEffect(() => {
    if (!slugTouched) {
      setForm((f) => ({ ...f, slug: slugify(f.title) }));
    }
  }, [form.title, slugTouched]);

  const save = async () => {
    if (!form.title || !form.excerpt || !form.content || !form.slug) {
      toast.error("Title, slug, excerpt and content are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        content: form.content,
        category: form.category,
        tags: form.tags,
        coverImage: form.coverImage,
        authorName: form.authorName,
        published: form.published,
      };
      const url = editPost
        ? `/api/admin/blog/${editPost.id}?XTransformPort=3000`
        : "/api/admin/blog?XTransformPort=3000";
      const res = await fetch(url, {
        method: editPost ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success(editPost ? "Post updated" : "Post created");
      setEditorOpen(false);
      setEditPost(null);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (p: AdminBlogPost) => {
    setPendingDelete(p);
    setConfirmOpen(true);
  };

  const doDelete = async () => {
    if (!pendingDelete) return;
    const p = pendingDelete;
    setBusyId(p.id);
    setConfirmOpen(false);
    try {
      const res = await fetch(`/api/admin/blog/${p.id}?XTransformPort=3000`, { method: "DELETE" });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success("Post deleted");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete post");
    } finally {
      setBusyId(null);
      setPendingDelete(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Kpi icon={FileText} label="Total posts" value={String(posts.length)} />
        <Kpi icon={Eye} label="Published" value={String(publishedCount)} />
        <Kpi icon={EyeOff} label="Drafts" value={String(posts.length - publishedCount)} />
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        {selected.size > 0 ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{selected.size} selected</span>
            <Button size="sm" variant="outline" className="rounded-full gap-1.5" onClick={() => bulkPublish(true)} disabled={bulkBusy}>
              {bulkBusy ? <Spinner className="size-3.5" /> : <Eye className="size-3.5" />} Publish
            </Button>
            <Button size="sm" variant="outline" className="rounded-full gap-1.5" onClick={() => bulkPublish(false)} disabled={bulkBusy}>
              <EyeOff className="size-3.5" /> Unpublish
            </Button>
            <Button size="sm" variant="outline" className="rounded-full gap-1.5 border-destructive/40 text-destructive hover:bg-destructive hover:text-white" onClick={() => setBulkDeleteOpen(true)} disabled={bulkBusy}>
              <Trash2 className="size-3.5" /> Delete
            </Button>
            <Button size="sm" variant="ghost" className="rounded-full" onClick={() => setSelected(new Set())} disabled={bulkBusy}>Clear</Button>
          </div>
        ) : (
          <div />
        )}
        <Button onClick={openNew} className="rounded-full bg-midnight text-white h-10 gap-2 ml-auto">
          <Plus className="size-4" /> New Post
        </Button>
      </div>

      {loading ? (
        <Loading label="Loading blog posts…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No blog posts yet"
          desc="Create your first post — guides, announcements, case studies and more."
          action={
            <Button onClick={openNew} className="rounded-full bg-midnight text-white h-10 gap-2">
              <Plus className="size-4" /> New Post
            </Button>
          }
        />
      ) : (
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Blog posts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="pb-3 w-8"><Checkbox checked={selected.size === posts.length && posts.length > 0} onCheckedChange={toggleSelectAll} aria-label="Select all posts" /></th>
                  <th className="pb-3 font-medium">Title</th>
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 font-medium">Author</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => {
                  const isBusy = busyId === p.id;
                  const dateStr = new Date(p.publishedAt || p.updatedAt).toLocaleDateString("en", {
                    day: "numeric", month: "short", year: "numeric",
                  });
                  return (
                    <tr key={p.id} className="border-b border-border/40 hover:bg-secondary">
                      <td className="py-3"><Checkbox checked={selected.has(p.id)} onCheckedChange={() => toggleSelect(p.id)} aria-label={`Select ${p.title}`} /></td>
                      <td className="py-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {p.coverImage ? (
                            <Image
                              src={p.coverImage}
                              alt=""
                              width={40}
                              height={40}
                              className="size-10 rounded-lg object-cover border border-border shrink-0"

                            />
                          ) : (
                            <div className="size-10 rounded-lg bg-soft border border-border grid place-items-center shrink-0">
                              <FileText className="size-4 text-muted-foreground" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium truncate">{p.title}</p>
                            <p className="text-xs text-muted-foreground truncate">/{p.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <Badge variant="outline" className="text-[10px]">{p.category}</Badge>
                      </td>
                      <td className="py-3 text-muted-foreground">{p.authorName}</td>
                      <td className="py-3">
                        {p.published ? (
                          <Badge variant="outline" className="border-success/40 text-success text-[10px]">
                            <CheckCircle2 className="size-3 mr-1" /> Published
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-gold/40 text-gold text-[10px]">Draft</Badge>
                        )}
                      </td>
                      <td className="py-3 text-muted-foreground text-xs">{dateStr}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 text-muted-foreground hover:bg-secondary"
                            onClick={() => openEdit(p)}
                            disabled={isBusy}
                            aria-label={`Edit ${p.title}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => confirmDelete(p)}
                            disabled={isBusy}
                            aria-label={`Delete ${p.title}`}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Editor dialog (create + edit) */}
      <Dialog open={editorOpen} onOpenChange={(o) => !o && setEditorOpen(false)}>
        <DialogContent aria-describedby={undefined} className="max-w-2xl w-[95vw] p-0 border-border rounded-[2rem] max-h-[92vh]">
          <VisuallyHidden><DialogTitle>{editPost ? "Edit post" : "New post"}</DialogTitle></VisuallyHidden>
          <div className="flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-midnight grid place-items-center"><FileText className="size-5 text-gold" /></div>
                <h2 className="font-display text-lg font-medium">{editPost ? "Edit post" : "New post"}</h2>
              </div>
              <button onClick={() => setEditorOpen(false)} className="size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary" aria-label="Close">
                <X className="size-4" />
              </button>
            </div>

            <div className="overflow-y-auto nice-scroll px-6 py-5 space-y-4">
              <div className="space-y-1.5">
                <Label>Title *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. 5 Ceramic Coating Myths Debunked"
                  className="bg-soft border-border h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Slug *</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => { setSlugTouched(true); setForm({ ...form, slug: e.target.value }); }}
                  placeholder="auto-generated-from-title"
                  className="bg-soft border-border h-11 font-mono text-xs"
                />
                <p className="text-xs text-muted-foreground">URL: /blog/{form.slug || "…"}</p>
              </div>

              <div className="space-y-1.5">
                <Label>Excerpt *</Label>
                <Textarea
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Short summary shown in blog cards and SEO meta description…"
                  rows={2}
                  className="bg-soft border-border resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Content *</Label>
                <TiptapEditor
                  value={form.content}
                  onChange={(html) => setForm({ ...form, content: html })}
                  placeholder="Write your article…"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger className="bg-soft border-border h-11"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORY_OPTIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Author</Label>
                  <Input
                    value={form.authorName}
                    onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                    placeholder="e.g. Lustre Team"
                    className="bg-soft border-border h-11"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Tags</Label>
                <Input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="comma, separated, tags"
                  className="bg-soft border-border h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Cover image URL</Label>
                <Input
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="https://…"
                  className="bg-soft border-border h-11"
                />
              </div>

              <label htmlFor="published" className="flex items-center gap-3 cursor-pointer select-none">
                <Checkbox
                  id="published"
                  checked={form.published}
                  onCheckedChange={(v) => setForm({ ...form, published: v === true })}
                />
                <div>
                  <p className="text-sm font-medium">Publish immediately</p>
                  <p className="text-xs text-muted-foreground">If unchecked, the post is saved as a draft.</p>
                </div>
              </label>
            </div>

            <div className="px-6 py-4 border-t border-border flex gap-2">
              <Button variant="ghost" onClick={() => setEditorOpen(false)} className="rounded-full">Cancel</Button>
              <Button
                onClick={save}
                disabled={saving}
                className="ml-auto rounded-full bg-midnight text-white h-11 px-6 gap-2"
              >
                {saving ? "Saving…" : <>{editPost ? "Save changes" : "Create post"} <CheckCircle2 className="size-4" /></>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this blog post?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes “{pendingDelete?.title ?? "this post"}”. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={doDelete}
              className="bg-destructive text-white hover:bg-destructive"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk delete confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={(o) => !bulkBusy && setBulkDeleteOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selected.size} post{selected.size !== 1 ? "s" : ""}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected blog posts. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={bulkDelete} disabled={bulkBusy} className="bg-destructive text-white hover:bg-destructive">
              {bulkBusy ? <Spinner className="size-4" /> : "Delete all"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
