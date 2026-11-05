import { cn } from "@/lib/utils";

/**
 * Contenido largo administrado en el panel.
 *
 * El HTML lo genera Laravel desde Markdown con CommonMark, eliminando
 * cualquier HTML escrito a mano y los enlaces inseguros (`javascript:`);
 * por eso se puede insertar directamente. Ver docs/06-api-reference.md.
 */
export function RichText({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-3xl space-y-4 text-lg leading-relaxed text-body",
        "[&_h2]:pt-4 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-foreground",
        "[&_h3]:pt-2 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-foreground",
        "[&_a]:font-semibold [&_a]:text-secondary [&_a]:underline [&_a]:underline-offset-2",
        "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6",
        "[&_strong]:font-semibold [&_strong]:text-foreground [&_blockquote]:border-l-4 [&_blockquote]:border-border [&_blockquote]:pl-4",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
