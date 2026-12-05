import { z } from 'zod';
export const schemas = {
  pages: {
    home: z.object({
      "hero": z.object({
        "headline": z.string(),
        "subline": z.string()
      }),
      "about": z.object({
        "heading": z.string(),
        "body": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        }))
      }),
      "services": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "description": z.string(),
          "cta": z.string(),
          "href": z.string()
        }))
      }),
      "howItWorks": z.object({
        "heading": z.string(),
        "steps": z.array(z.object({
          "id": z.string(),
          "number": z.string(),
          "title": z.string(),
          "description": z.string()
        }))
      }),
      "whyUs": z.object({
        "heading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "description": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "subtext": z.string()
      })
    }),
    business_formation: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "intro": z.string()
      }),
      "choicePrompt": z.string(),
      "qatari": z.object({
        "title": z.string(),
        "subtitle": z.string(),
        "docLabel": z.string(),
        "doc": z.string(),
        "note": z.string()
      }),
      "foreign": z.object({
        "title": z.string(),
        "subtitle": z.string(),
        "docLabel": z.string(),
        "doc": z.string(),
        "note": z.string()
      })
    }),
    privacy: z.object({
      "hero": z.object({
        "title": z.string(),
        "lastUpdated": z.string()
      }),
      "sections": z.array(z.object({
        "id": z.string(),
        "heading": z.string(),
        "body": z.string()
      }))
    }),
    contact: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "intro": z.string()
      }),
      "details": z.object({
        "emailLabel": z.string(),
        "email": z.string(),
        "phoneLabel": z.string(),
        "phone": z.string(),
        "locationLabel": z.string(),
        "location": z.string(),
        "directionsLabel": z.string()
      }),
      "social": z.object({
        "heading": z.string(),
        "instagramLabel": z.string(),
        "facebookLabel": z.string(),
        "tiktokLabel": z.string()
      }),
      "form": z.object({
        "heading": z.string(),
        "subheading": z.string(),
        "namePlaceholder": z.string(),
        "phonePlaceholder": z.string(),
        "emailPlaceholder": z.string(),
        "messagePlaceholder": z.string(),
        "submitLabel": z.string(),
        "successHeading": z.string(),
        "successBody": z.string(),
        "consentText": z.string()
      })
    }),
    policies: z.object({
      "hero": z.object({
        "title": z.string(),
        "intro": z.string()
      })
    }),
    about: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "heading": z.string()
      }),
      "intro": z.object({
        "para1": z.string(),
        "para2": z.string(),
        "para3": z.string()
      }),
      "mission": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "notice": z.object({
        "heading": z.string(),
        "body": z.string()
      }),
      "services": z.object({
        "heading": z.string(),
        "credentialHeading": z.string(),
        "credentialBody": z.string()
      }),
      "cta": z.object({
        "text": z.string(),
        "button": z.string()
      })
    })
  },
  data: {
    visit_visa_countries: z.array(z.object({
      "id": z.string(),
      "slug": z.string(),
      "name": z.string(),
      "shortIntro": z.string(),
      "notes": z.string(),
      "extraDocs": z.array(z.unknown())
    })),
    work_permit_countries: z.array(z.object({
      "id": z.string(),
      "slug": z.string(),
      "name": z.string(),
      "shortIntro": z.string(),
      "notes": z.string(),
      "extraDocs": z.array(z.unknown())
    })),
    faqs: z.array(z.object({
      "id": z.string(),
      "question": z.string(),
      "answer": z.string()
    }))
  }
};
export type Schemas = typeof schemas;