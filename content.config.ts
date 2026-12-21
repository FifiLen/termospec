import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import { aboutSchema } from './schemas/about'
import { companySchema } from './schemas/company'
import { fundingSchema } from './schemas/funding'
import { homeSchema } from './schemas/home'
import { koncesjaSchema } from './schemas/koncesja'
import { productSchema } from './schemas/product'
import { productTranslationRecordSchema } from './schemas/product-translation'
import { rodoSchema } from './schemas/rodo'
import { seoSchema } from './schemas/seo'
import { serviceSchema } from './schemas/service'

export default defineContentConfig({
  collections: {
    catalogue: defineCollection({
      type: 'data',
      source: 'catalogue.yml',
      schema: z.object({
        categories: z.array(z.object({
          number: z.string(),
          label: z.string(),
          slug: z.string(),
          note: z.string().optional(),
          // Category description paragraphs; for categories with groups it is shown
          // under each group's own description as "O kategorii".
          description: z.array(z.string()).default([]),
          // Key parameters shown as a table under the header; taken from the client's
          // descriptions only.
          specs: z.array(z.object({
            label: z.string(),
            value: z.string(),
          })).default([]),
          render: z.object({
            src: z.string(),
            alt: z.string(),
          }).nullable().optional(),
          entries: z.array(z.object({
            id: z.string(),
            label: z.string(),
            targetSlug: z.string().optional(),
            kind: z.enum(['model', 'series', 'description']).optional(),
          })).default([]),
          groups: z.array(z.object({
            number: z.string().optional(),
            label: z.string(),
            slug: z.string(),
            note: z.string().optional(),
            description: z.array(z.string()).default([]),
            specs: z.array(z.object({
              label: z.string(),
              value: z.string(),
            })).default([]),
            render: z.object({
              src: z.string(),
              alt: z.string(),
            }).nullable().optional(),
            entries: z.array(z.object({
              id: z.string(),
              label: z.string(),
              targetSlug: z.string().optional(),
              kind: z.enum(['model', 'series', 'description']).optional(),
            })).default([]),
          })).default([]),
        })),
      }),
    }),
    products: defineCollection({
      type: 'data',
      source: 'products/*.{yml,json}',
      schema: productSchema,
      indexes: [
        { columns: ['order'] },
        { columns: ['isFeatured', 'order'] },
      ],
    }),
    productTranslations: defineCollection({
      type: 'data',
      source: 'product-translations/**/*.json',
      schema: productTranslationRecordSchema,
      indexes: [
        { columns: ['entryId', 'locale'] },
        { columns: ['locale', 'status'] },
      ],
    }),
    services: defineCollection({
      type: 'data',
      source: 'services/*.yml',
      schema: serviceSchema,
    }),
    home: defineCollection({
      type: 'data',
      source: 'home.yml',
      schema: homeSchema,
    }),
    about: defineCollection({
      type: 'data',
      source: 'about.yml',
      schema: aboutSchema,
    }),
    funding: defineCollection({
      type: 'data',
      source: 'dofinansowania.yml',
      schema: fundingSchema,
    }),
    rodo: defineCollection({
      type: 'data',
      source: 'rodo.yml',
      schema: rodoSchema,
    }),
    koncesja: defineCollection({
      type: 'data',
      source: 'koncesja.yml',
      schema: koncesjaSchema,
    }),
    seo: defineCollection({
      type: 'data',
      source: 'seo.yml',
      schema: seoSchema,
    }),
    company: defineCollection({
      type: 'data',
      source: 'company.yml',
      schema: companySchema,
    }),
  },
})
