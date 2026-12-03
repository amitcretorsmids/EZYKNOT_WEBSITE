"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered, Heading2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export default function RichTextEditor({ value = "", onChange, label = "" }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange?.(ed.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[150px] p-3.5 text-sm text-[var(--text-primary)] focus:outline-none prose prose-sm max-w-none",
      },
    },
  });

  if (!editor) {
    return (
      <div className="space-y-1.5">
        {label && <label className="block text-sm font-medium">{label}</label>}
        <div className="h-40 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-muted)] animate-pulse" />
      </div>
    );
  }

  const tools = [
    {
      icon: Heading2,
      label: "Heading",
      active: editor.isActive("heading", { level: 2 }),
      onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      icon: Bold,
      label: "Bold",
      active: editor.isActive("bold"),
      onClick: () => editor.chain().focus().toggleBold().run(),
    },
    {
      icon: Italic,
      label: "Italic",
      active: editor.isActive("italic"),
      onClick: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      icon: List,
      label: "Bullet List",
      active: editor.isActive("bulletList"),
      onClick: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      icon: ListOrdered,
      label: "Ordered List",
      active: editor.isActive("orderedList"),
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
    },
  ];

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-[var(--text-primary)]">{label}</label>
      )}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] overflow-hidden">
        <div className="flex flex-wrap items-center gap-1 border-b border-[var(--border-default)] bg-[var(--surface-muted)]/50 px-2.5 py-1.5">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.label}
                type="button"
                onClick={tool.onClick}
                title={tool.label}
                className={cn(
                  "rounded-[var(--radius-sm)] p-1.5 transition-colors cursor-pointer",
                  tool.active
                    ? "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
