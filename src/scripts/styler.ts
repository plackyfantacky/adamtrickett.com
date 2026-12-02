import tokensSource from "../styles/_tokens.css?raw";

renderSwatches("--palette-", "#palette-swatches");
renderSwatches("--colour-", "#colour-swatches");
renderSection('--font-size-', '#type-scale', '#type-specimen-template', 'font-size');
renderSection('--font-weight-', '#font-weights', '#weight-specimen-template', 'font-weight');
renderSection('--space-', '#spacing-scale', '#spacing-specimen-template', 'width');
renderSection('--radius-', '#border-radii', '#radius-specimen-template', 'border-radius');

function getTokens(prefix: string) {
    const styles = getComputedStyle(document.documentElement);
    const names = new Set<string>();

    for (const stylesheet of document.styleSheets) {
        for (const rule of stylesheet.cssRules) {
            if (!(rule instanceof CSSStyleRule)) continue;
            if (rule.selectorText !== ":root") continue;

            for (const name of rule.style) {
                if (name.startsWith(prefix)) {
                    names.add(name);
                }
            }
        }
    }

    return Array.from(names).map((name) => ({
        name,
        value: styles.getPropertyValue(name).trim(),
    }));
}

function renderSwatches(prefix: string, selector: string) {
    const container = document.querySelector(selector);
    const groupTemplate = document.querySelector<HTMLTemplateElement>("#swatch-group-template");
    const swatchTemplate = document.querySelector<HTMLTemplateElement>("#swatch-template");

    if (!container || !groupTemplate || !swatchTemplate) return;

    const styles = getComputedStyle(document.documentElement);
    const groups = getTokenGroups(prefix);

    for (const [groupName, names] of groups) {
        const group = groupTemplate.content.cloneNode(true) as DocumentFragment;

        const heading = group.querySelector(".swatch-group-heading");
        const grid = group.querySelector(".swatch-grid");

        if (heading) heading.textContent = groupName;
        if (!grid) continue;

        for (const name of names) {
            const swatch = swatchTemplate.content.cloneNode(true) as DocumentFragment;

            const preview = swatch.querySelector<HTMLElement>(".swatch-preview");
            const label = swatch.querySelector(".swatch-name");
            const hex = swatch.querySelector(".swatch-value");

            const value = styles.getPropertyValue(name).trim();

            if (preview) preview.style.backgroundColor = `var(${name})`;
            if (label) label.textContent = name.replace(prefix, "");
            if (hex) hex.textContent = value.toUpperCase();

            grid.append(swatch);
        }
        container.append(group);
    }
}

function getTokenGroups(prefix: string) {
    const groups = new Map<string, string[]>();
    let currentGroup = "Ungrouped";

    for (const line of tokensSource.split("\n")) {
        const group = line.match(/\/\*\s*@group\s+(.+?)\s*\*\//);

        if (group) {
            currentGroup = group[1];
            continue;
        }

        const property = line.match(/^\s*(--[\w-]+)\s*:/);
        if (!property || !property[1].startsWith(prefix)) continue;
        if (!groups.has(currentGroup)) {
            groups.set(currentGroup, []);
        }

        groups.get(currentGroup)?.push(property[1]);
    }

    return groups;
}

function renderSection(prefix: string, selector: string, templateSelector: string, property: string) {
    const container = document.querySelector(selector);
    const template = document.querySelector<HTMLTemplateElement>(templateSelector);

    if (!container || !template) return;

    const tokens = getTokens(prefix);

    for (const { name, value } of tokens) {
        const clone = template.content.cloneNode(true) as DocumentFragment;

        const preview = clone.querySelector<HTMLElement>(".specimen-preview");
        const label = clone.querySelector(".specimen-name");
        const meta = clone.querySelector(".specimen-value");

        if (preview) preview.style.setProperty(property, `var(${name})`);
        if (label) label.textContent = name;
        if (meta) meta.textContent = value;

        container.append(clone);
    }
}