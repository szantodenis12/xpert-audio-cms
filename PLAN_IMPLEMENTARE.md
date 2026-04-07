# Plan de Implementare - Xpert Events

Construcția unei platforme premium de gestionare a evenimentelor pentru **Xpert Audio**, folosind Next.js, Tailwind CSS și Shadcn/UI. Aplicația va fi optimizată pentru utilizatori non-tehnici, cu o temă curată "Electric Blue" și localizare completă în română.

## Revizuire Utilizator Necesară

> [!IMPORTANT]
> - **Tehnologii Principale**: Next.js (App Router), Tailwind CSS, Lucide React și Shadcn/UI.
> - **Persistența Datelor**: Vom implementa un strat `MockDB` care simulează Supabase. Datele vor fi salvate în `localStorage` pentru a persista între refresh-uri.
> - **Localizare**: Toată interfața și mesajele sistemului vor fi în limba română (conform cerinței).

## Schimbări Propuse

### 1. Inițializare Proiect & Fundație
Configurarea mediului Next.js și a temei vizuale.

#### [NEW] [Configurare Proiect](file:///f:/xpert%20audio%20platform/package.json)
- Setup Next.js cu TypeScript.
- Configurare `tailwind.config.ts` cu accentul "Electric Blue" (#00BFFF).
- Instalare componente Shadcn/UI: Button, Dialog, Calendar, Select, Card, etc.

### 2. Layout Core & Navigare
Implementarea sidebar-ului fix și a structurii responsive.

#### [NEW] [Layout Principal](file:///f:/xpert%20audio%20platform/src/components/layout/sidebar.tsx)
- Navigare: Dashboard, Evenimente, Echipă, Inventar Global, Setări.
- Design minimalist, indicatoare clare de pagină activă.

### 3. Dashboard - Calendar Lunar
Punctul central pentru vizualizarea rapidă a programului.

#### [NEW] [Pagina Dashboard](file:///f:/xpert%20audio%20platform/src/app/dashboard/page.tsx)
- Grid de calendar (Date-fns).
- Badge-uri colorate în funcție de status (Planificat, În curs, Finalizat).
- Click pe zi -> Modal rapid pentru adăugare/vizualizare.

### 4. Gestiune Evenimente (CRUD)
Interfață bogată de tip modal pentru planificare detaliată.

#### [NEW] [Formular Eveniment](file:///f:/xpert%20audio%20platform/src/components/events/event-form.tsx)
- Selectoare de dată și oră intuitive.
- Alocare Echipă (multi-select cu membri fictivi: Ion Popescu, Maria Dumitrescu, etc.).
- Gestiune Inventar: Categorii (Sunet, Lumini, LED) cu posibilitatea de a adăuga cantități.
- Export PDF integrat.

### 5. Echipă & Inventar Global
Pagini dedicate pentru resursele companiei.

#### [NEW] [Pagina Echipă](file:///f:/xpert%20audio%20platform/src/app/team/page.tsx)
- Listă membri cu rol (Sound Engineer, Lighting Tech, etc.) și contact.

#### [NEW] [Pagina Inventar](file:///f:/xpert%20audio%20platform/src/app/inventory/page.tsx)
- Monitorizare stoc (Total vs. Disponibil).

### 6. Date de Test & Persistență
- Pre-populare cu 4-5 evenimente în lunile viitoare.
- Seed de inventar specific Xpert Audio (Mixere, PA, Ecrane LED).

## Plan de Verificare

### Verificări Manuale
- Testare pe Desktop și Mobile (responsiveness).
- Verificarea corectitudinii textelor în limba română.
- Testare export PDF.
- Validarea logicii de stoc (inventarul se scade corect când este alocat).
