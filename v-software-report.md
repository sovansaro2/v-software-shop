# របាយការណ៍សង្ខេបគម្រោង៖ V Software (Cosmic Glass & Metallic 3D Software Store)

---

## ១. គោលបំណងនៃវេបសាយ (Project Vision & Purpose)
**V Software** គឺជាវេបសាយហាងកម្មវិធីឌីជីថល (Digital Software Storefront & Distribution Platform) សម្រាប់ដាក់បង្ហាញ ចែកចាយ និងគ្រប់គ្រងកម្មវិធីកុំព្យូទ័រ (**Windows, macOS, Linux**) និងកម្មវិធីទូរស័ព្ទ (**iOS, Android**)។

គោលបំណងសំខាន់ៗរួមមាន៖
- **បទពិសោធន៍រុករកកម្មវិធីបែបទំនើប (Interactive Product Discovery)៖** អនុញ្ញាតឲ្យអ្នកប្រើប្រាស់មើលកម្មវិធីតាមរយៈឆាក 3D Galaxy Orbit និង macOS-style Dock ដោយអាចមើលព័ត៌មានលម្អិត តម្រូវការប្រព័ន្ធ (System Requirements) កំណត់ត្រាកំណែថ្មី (Release Notes) រូបភាពបង្ហាញ (Screenshots) និងទាញយកឯកសារដំឡើង (Installer) បានភ្លាមៗ។
- **ការគាំទ្រអក្សរសាស្ត្រខ្មែរ និងទ្វេភាសា (First-Class Khmer & English Experience)៖** ផ្ដល់អាទិភាពដល់ការបង្ហាញអក្សរខ្មែរ Unicode (`Kantumruy Pro`) ឲ្យច្បាស់ ស្អាត មានតុល្យភាពជាមួយភាសាអង់គ្លេស (`Plus Jakarta Sans` / `Syne`) ទាំងក្នុងទម្រង់ពន្លឺថ្ងៃ (Light Mode) និងទម្រង់លំហងងឹត (Dark Mode)។
- **ប្រព័ន្ធគ្រប់គ្រងកម្មវិធីសម្រាប់ម្ចាស់ហាង (Admin Studio & Catalog Management)៖** ផ្ដល់លទ្ធភាពឲ្យអ្នកគ្រប់គ្រង (Admin) អាចបង្ហោះកម្មវិធីថ្មី កែប្រែ លុប រក្សាទុកជាព្រាង (Draft) និងផ្ទុកឡើងនូវឯកសារដំឡើងពិតប្រាកដ (`.exe`, `.dmg`, `.zip`, `.apk`, `.ipa`) ព្រមទាំងរូបតំណាង (App Icon)។
- **លំហគណនីផ្ទាល់ខ្លួន (Personal Space)៖** គ្រប់គ្រងគណនីសមាជិក ការចូលគណនីតាម Google ការកាត់តម្រឹមរូបប្រវត្តិរូប (Avatar Crop) ការកំណត់ភាសា/ផ្ទៃពន្លឺ និងឯកជនភាពទិន្នន័យ។

---

## ២. ដំណើរនៃការអភិវឌ្ឍវេបសាយ (Evolution of the Website)
វេបសាយនេះបានវិវត្តតាមដំណាក់កាលសំខាន់ៗដូចខាងក្រោម៖

1. **ដំណាក់កាលទី ១ — គ្រឹះនៃហាងកម្មវិធី និងឆាក 3D Galaxy Stage៖**
   - បង្កើតទំព័រដើមសម្រាប់កម្មវិធីកុំព្យូទ័រ (`/`) និងកម្មវិធីទូរស័ព្ទ (`/mobile`) ដែលមាន **3D Spiral Galaxy Orbit** រូបតំណាង 3D កណ្ដាលវិលយឺតៗ **macOS Liquid Glass Dock** ខាងក្រោម និងផ្ទាំង **Inspector Panel** ខាងស្ដាំ (Compact & Fullscreen Expanded)។
   - បង្កើតទំព័រ **អំពីយើង (`/about`)** និង **ជំនួយ (`/support`)** ព្រមទាំងមុខងារស្វែងរកកម្មវិធីរហ័ស (**Spotlight Search Modal**)។
2. **ដំណាក់កាលទី ២ — ប្រព័ន្ធគណនី ទិន្នន័យពិត និងសុវត្ថិភាព (Firebase Auth, Firestore & Server Uploads)៖**
   - ភ្ជាប់ **Google Sign-In** ការចុះឈ្មោះ `@username` ការបែងចែកសិទ្ធិ **Admin / Member** និងការរក្សាទុកទិន្នន័យទំនាក់ទំនងឯកជនក្នុង `users/{uid}/private/contact` ការពារដោយ `firestore.rules`។
   - បង្កើត Backend Express Server (`server.ts`) សម្រាប់ទទួល និងផ្ទៀងផ្ទាត់ការផ្ទុកឡើងនូវឯកសារកម្មវិធី រូបភាព និងរូបប្រវត្តិរូបពិតប្រាកដ។
3. **ដំណាក់កាលទី ៣ — Application Studio (`/manage/new`, `/manage/edit/:id`)៖**
   - កែប្រែទម្រង់បញ្ចូលកម្មវិធីធម្មតា ទៅជា **Application Studio** កម្រិតអាជីព ដែលមាន ៧ ជំហាន (General, Pricing & OS, Installer, Gallery, Requirements, Release Notes, Review & Publish) រួមជាមួយ **3D Application Icon Studio** និងផ្ទាំង **Live Store Preview** នៅខាងស្ដាំ។
4. **ដំណាក់កាលទី ៤ — V Software Personal Space (`/account`)៖**
   - រចនាទំព័រគណនីឡើងវិញជា **Personal Space** បែប 3-Column Spatial Layout (Hero 3D Avatar + Left Navigation + Center Workspace + Right Account Overview + Floating Save Bar)។
   - បន្ថែមមុខងារ **កាត់រូបប្រវត្តិរូបពេញលេញ (Interactive Avatar Crop Modal)** ដោយចុចផ្ទាល់លើរូបកាមេរ៉ា (ពង្រីក-បង្រួម អូស បង្វិល 90° ត្រឡប់ឆ្វេង-ស្ដាំ និងនាំចេញជារូប 512×512 PNG)។
5. **ដំណាក់កាលទី ៥ — Global Design System Polish (Phase 1) & ការសម្រិតសម្រាំងពណ៌៖**
   - រៀបចំប្រព័ន្ធ **Centralized Design Tokens (`tokens.css` & `motion.ts`)** កាត់បន្ថយអក្សរវែងៗឲ្យខ្លីស្រឡះ (Minimal Text & Placeholders) ដកចេញនូវស្រមោលហោះហើរជ្រុល (Grounded Glass) និងកំណត់ពណ៌រូបតំណាងកម្មវិធីមកជា **Smoked Cosmic Obsidian & Champagne Gold** ឲ្យស៊ីគ្នាទាំងស្រុងជាមួយឆាក Galaxy។

---

## ៣. ទស្សនវិជ្ជានៃការរចនា UI/UX ដែលអ្នកចង់បានតាំងពីដំបូង (UI/UX Design Philosophy)
គោលការណ៍រចនាដែលបានកំណត់ និងអនុវត្តជាប់លាប់ទូទាំងវេបសាយមាន ៦ ចំណុចស្នូល៖

1. **Cosmic Glass + Metallic 3D + Smoked Obsidian & Champagne Gold៖**
   - ផ្ទៃកញ្ចក់ថ្លាស្រទន់ (Frosted Liquid Glass) គែមពន្លឺមាសស្រាល (Champagne Bronze `#8C785B` / `#D6BA8E`) និងផ្ទៃរូបតំណាងពណ៌ងងឹតបែប **Smoked Cosmic Obsidian** ជាមួយនិមិត្តសញ្ញាពណ៌ Ivory & Champagne ដើម្បីឲ្យស៊ីគ្នាបែបប្រណីត (មិនប្រើពណ៌ឆើតឆាយ ឬពណ៌ឥន្ទធនូដែលមើលទៅមិនស៊ីគ្នាឡើយ)។
   - គាំទ្រទាំង **Porcelain Daylight (Light Mode)**, **Cosmic Obsidian (Dark Mode)** និង **System Default**។
2. **Grounded Glass & Hierarchy of Motion (ចលនាមានឋានានុក្រមច្បាស់លាស់)៖**
   - **ទំព័រដើម (Homepage Stage)៖** អនុញ្ញាតឲ្យមានចលនា 3D Galaxy Orbit, ការវិលរបស់រូបតំណាងកណ្ដាល និងការពង្រីករបស់ macOS Dock។
   - **ទំព័រគ្រប់គ្រង (Manage, Application Studio, Personal Space)៖** ផ្ទៃកាត ប៊ូតុង និងប្រអប់បញ្ចូលទិន្នន័យត្រូវតែ **Grounded & Stable** (មិនហោះអណ្តែត មិនមានស្រមោលក្រាស់ជ្រុល និងមិនមានចលនាវិលជាប់រំខានភ្នែក)។
3. **Minimal UI & ខ្លឹមសារខ្លីស្រឡះ (Low Text Density)៖**
   - កាត់បន្ថយអក្សរពន្យល់វែងៗ ចំណងជើងរងមិនចាំបាច់ និង Placeholder វែងៗ ដោយទុកតែពាក្យសម្គាល់ខ្លី ច្បាស់ និងងាយស្រួលស្កេនភ្នែក។
4. **ឋានានុក្រមប៊ូតុងច្បាស់លាស់ (Single Primary Action Hierarchy)៖**
   - ក្នុងតំបន់សកម្មភាពនីមួយៗ (ដូចជារបារខាងលើ ឬរបាររក្សាទុកខាងក្រោម) មានតែប៊ូតុងសំខាន់ **តែមួយគត់** ដែលលេចធ្លោ (`studio-btn-champagne`) ចំណែកប៊ូតុងបន្ទាប់បន្សំត្រូវមានលក្ខណៈស្ងប់ស្ងាត់។
5. **គោរពរូបតំណាងដើមដែលផ្ទុកឡើង (Preserve Uploaded Icon Artwork)៖**
   - នៅពេលបង្ហោះរូបតំណាងកម្មវិធីផ្ទាល់ខ្លួន (Custom Uploaded Icon) ប្រព័ន្ធបង្ហាញរូបភាពដើម ១០០% ដោយមិនដាក់ស៊ុមដែក ឬពណ៌ផ្ទៃក្រោយជាន់ពីលើរូបភាពដើមឡើយ។
6. **Zero AI Branding & No Emoji Icons៖**
   - គ្មានស្លាកសញ្ញា AI គ្មាន Watermark គ្មានសញ្ញាផ្កាយភ្លឺ (`✦`) ក្នុង UI និងប្រើប្រាស់តែរូបតំណាងបច្ចេកទេសស្អាតៗ (`Lucide` & Custom Vector Glyphs)។

---

## ៤. ស្ថានភាពបច្ចុប្បន្ននៃវេបសាយ (Current Build Status)
បច្ចុប្បន្ន វេបសាយ **V Software** ស្ថិតក្នុងស្ថានភាព **Production-Ready** ទាំងផ្នែករូបរាង (Frontend UI/UX) និងប្រព័ន្ធដំណើរការ (Full-Stack & Firebase)៖

| ផ្នែកនៃប្រព័ន្ធ (Module) | ផ្លូវ (Route) | ស្ថានភាព និងមុខងារបច្ចុប្បន្ន |
| :--- | :--- | :--- |
| **Desktop & Mobile Cosmic Stage** | `/`, `/mobile` | ដំណើរការពេញលេញ៖ 3D Galaxy Orbit, 3D Turntable Core, Trackpad/Touch Swipe, macOS Dock, និងផ្ទាំងលម្អិត Compact/Expanded ជាមួយពណ៌ Smoked Cosmic Obsidian។ |
| **Application Catalog & Search** | `/products`, `/products/:slug` | ដំណើរការពេញលេញ៖ ស្វែងរកតាមឈ្មោះ ត្រងតាមប្រភេទកម្មវិធី និងប្រព័ន្ធប្រតិបត្តិការ ព្រមទាំង Spotlight Search Modal គ្រប់ទំព័រ។ |
| **Application Studio (Admin)** | `/manage`, `/manage/new`, `/manage/edit/:id` | ដំណើរការពេញលេញ៖ ផ្ទាំងគ្រប់គ្រងកម្មវិធី ៧ ជំហាន, ផ្ទុកឡើងឯកសារដំឡើងពិត (រហូតដល់ 250 MB), ផ្ទុករូបតំណាង/Screenshots (រហូតដល់ 10 MB), និង Live Store Preview។ |
| **Personal Space & Auth** | `/login`, `/account` | ដំណើរការពេញលេញ៖ Google Sign-In, ការចុះឈ្មោះ `@username`, 3D Profile Hero, មុខងារ **Crop រូបប្រវត្តិរូបពេញលេញ** លើប៊ូតុងកាមេរ៉ា, ការប្ដូរភាសា/Theme (Light, Dark, System), Re-authentication និងការការពារទិន្នន័យមិនទាន់រក្សាទុក។ |
| **About & Support** | `/about`, `/support` | ដំណើរការពេញលេញ៖ ទំព័រទស្សនវិជ្ជា V Software និងទំព័រសំណួរញឹកញាប់ (FAQ) ជាមួយទម្រង់ទំនាក់ទំនង។ |
| **Design System & Build Health** | `tokens.css`, `glass.css`, `motion.ts`, `firestore.rules` | ឆ្លងកាត់ការត្រួតពិនិត្យ **Production Build (`vite build`)**, **TypeScript (`tsc --noEmit`)**, និង **Firestore Security Rules Lint** ដោយគ្មានកំហុស (0 errors)។ |
