import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const linkSchema = z.object({
    label: z.string(),
    url: z.string()
});

const homepage = defineCollection({
    loader: glob({
        base: './content/pages/home',
        pattern: '**/*.{md,mdx}'
    }),
    schema: z.object({
        section: z.string(),

        label: z.string().optional(),
        heading: z.string().optional(),
        subheading: z.string().optional(),

        primary_cta: linkSchema.optional(),
        secondary_cta: linkSchema.optional(),
        button: linkSchema.optional(),
        
        items: z.array(
            z.union([
                z.string(),
                z.object({
                    label: z.string().optional(),
                    title: z.string().optional(),
                    heading: z.string().optional(),
                    text: z.string().optional(),
                    url: z.string().optional(),
                })
            ])
        ).optional()
    }),
});

const caseStudies = defineCollection({
    loader: glob({
        base: './content/case-studies',
        pattern: '**/*.{md,mdx}'
    }),
    schema: ({ image }) => z.object({
        title: z.string(),
        description: z.string().optional(),
        client: z.string().optional(),
        studio_agency: z.string().optional(),
        url: z.httpUrl().optional(),
        year: z.union([z.string(), z.number()]).optional(),
        role: z.array(z.string()).optional(),
        images: z.record(
            z.string(),
            z.object({
                src: image(),
                alt: z.string(),
                caption: z.string().optional()
            })
        ).default({}),
    }),
});

const moreProjects = defineCollection({
   loader: glob({
        base: './content/more-projects',
        pattern: '**/*.{md,mdx}'
    }),
    schema: ({ image }) => z.object({
        title: z.string(),
        url: z.httpUrl().optional(),
        agency: z.string().optional(),
        year: z.union([z.string(), z.number()]).optional(),
        images: z.array(image()).default([]),
    })
});


const services = defineCollection({
    loader: glob({
        base: './content/services',
        pattern: '**/*.{md,mdx}'
    }),
    schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        order: z.number().optional()
    }),
});

export const collections = {
    'homepage': homepage,
    'case-studies': caseStudies,
    'services': services,
    'more-projects': moreProjects
};