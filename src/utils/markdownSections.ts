import { fromMarkdown } from "mdast-util-from-markdown";
import { toHast } from "mdast-util-to-hast";
import { toHtml } from "hast-util-to-html";
import type { RootContent } from "mdast";

export function parseMarkdownSections(markdown: string) {
    const tree = fromMarkdown(markdown);
    const sections: Record<string, RootContent[]> = {};

    let currentSection: string | undefined;

    for (const node of tree.children) {
        if (node.type === "html") {
            const match = node.value.match(/^<!-- section: ([a-z0-9-]+) -->$/);

            if (match) {
                if (Object.hasOwn(sections, match[1])) {
                    throw new Error(`Duplicate Markdown section: "${match[1]}"`);
                }

                currentSection = match[1];
                sections[currentSection] = [];
                continue;
            }
        }

        if (!currentSection) {
            throw new Error("Markdown content found before the first section delimiter.");
        }

        sections[currentSection].push(node);
    }

    return sections;
}

export function renderMarkdownSections(markdown: string) {
    const sections = parseMarkdownSections(markdown);
    const rendered: Record<string, string> = {};

    for (const [id, children] of Object.entries(sections)) {
        const tree = toHast({
            type: "root",
            children,
        });

        rendered[id] = toHtml(tree);
    }

    return rendered;
}
