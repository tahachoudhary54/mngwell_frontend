# MngWell Frontend

MngWell helps individuals and households organize documents, track expiry dates, manage assets and warranties, and find renewal next steps. This guide describes the current site pages, navigation, and workspace.

## Public navigation

The public navigation has five destinations:

| Page | Route | What it contains |
| --- | --- | --- |
| Home | `/` | Product introduction, common paperwork challenges, feature overview, reasons for building MngWell, the About MngWell mission and vision section, a privacy and data-handling summary, and a short FAQ. |
| Features | `/features` | Seven capability sections: document management, browser-based OCR, reminders, renewal guidance, asset management, warranty and maintenance tracking, and Smart Helper. The document section includes examples from the former document catalog, including identity papers, insurance, education, property, vehicles, electronics, warranties, maintenance, and household responsibilities. |
| How It Works | `/how-it-works` | A four-stage product overview and an eight-step journey through account setup, document upload, OCR review, record management, reminders, and renewal actions. |
| FAQ | `/faq` | Searchable and filterable answers about MngWell, supported records, OCR, reminders, household assets, and security and data handling. Security answers describe the current implementation and its limits. |
| Contact | `/contact` | Contact form, support email, and a link to the FAQ. The form checks required fields and email format before showing a confirmation state. |

The former `/documents` route redirects to `/features#document-management`. The former `/about` route redirects to `/#about-mngwell`.

## Security and data handling notes

- Document and folder API routes require sign-in and scope record queries to the signed-in account.
- Uploaded files use Cloudinary's default delivery URLs. The current app does not enable authenticated file delivery, so anyone with a file URL may be able to open that file.
- OCR runs in the browser with Tesseract.js and PDF.js. The current Smart Helper uses saved record metadata and does not call an external AI model.
- Files are stored by Cloudinary; its service terms govern the provider's processing. The current app does not provide end-to-end encryption or an audited administrator support-access workflow.

## Dashboard workspace

The Dashboard is an application route, not a public navigation destination. It has its own workspace navigation and includes:

- **Overview:** document totals, expiry summaries, folder summaries, and possible mismatches between extracted details.
- **Documents & Folders:** create and rename folders, review folder counts, add files, preview documents, edit extracted fields, rename records, and remove documents.
- **Smart Helper:** ask questions about saved records, follow source-document links, start a new chat, reopen chat history, delete individual exchanges, and clear history.
- **Expiry & Reminders:** review expiry statuses, choose reminder timing, and select notification channels.
- **Renewal Help:** India-focused checklists for passport renewal, driving licence renewal, vehicle insurance and PUC, and Aadhaar updates, with official portal links.
- **Plans & Invoices:** compare Free and Premium features and review invoice or delivery status.
- **Privacy & Data Controls:** review privacy options and manage or export workspace data.

The upload flow previews the selected file, identifies a document type, extracts readable details, and lets the user review and edit fields before saving to a folder.

## Account routes

- `/login` — sign in to an existing account.
- `/signup` — create an account.

The site navbar and footer serve the public pages. The Dashboard keeps its separate application navigation and workspace layout.
