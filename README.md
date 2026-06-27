# PixelMotion - Free Stock Video Library

A professional, minimalist, and modern free stock video and background loop library website named **PixelMotion**. Highly inspired by platforms like Pexels and Pixabay, utilizing beautiful glassmorphic visual layers, modern Inter & Space Grotesk typography, instant debounced query search highlight filters, and dynamic silent YouTube hover previews.

---

## 🚀 Live Features Built-in

1. **Sticky Glass Header & Ambient Glow Backgrounds**: Dynamic scrolls trigger glass reflection borders, paired with eye-safe dark mode preferences cached in LocalStorage.
2. **Instant Search & Highlighting**: Fast, debounced query parser searches across titles, descriptions, categories, and tags on-the-fly, visually highlighting matching substrings.
3. **Unlimited Categories Filter Slider**: Dynamic taxonomy categories (Nature, Beach, Travel, Drone...) load horizontally with mobile scroll support.
4. **Hover previews with debounced play**: Placing the mouse over any thumbnail buffers a muted, silent looping YouTube iframe inside the card container. Moving the cursor away cleanly destroys the player to save network bandwidth.
5. **Detailed Page Player**: Complete with shares panels (Link + HTML iframe embeds) and a related loops selector.
6. **Fully functional admin panel**: Authenticated session controls (Credentials: `admin` / `pixelmotion2026`) allow administrators to add, edit, or delete loops.
7. **Zero server hosting architecture**: Reads datasets on first load, then replicates modifications into `LocalStorage` so any publish actions immediately persist across views!

---

## 🛠️ File Structure Reference

```text
PixelMotion-Stock-Videos/
│
├── index.html              # Core explorer catalog homepage
├── video.html              # Detailed YouTube player, sharing & recommendations
├── about.html              # Licensing rules and about documentation
├── contact.html            # User feedback form with success toast triggers
├── privacy.html            # Cookies and localStorage data storage policies
├── terms.html              # Video loop reproduction rules and disclaimer
├── 404.html                # Page not found error panel
├── README.md               # Deployment and operational instructions
│
├── css/
│   ├── style.css           # Core theme variables, custom scrollbars and glass panels
│   ├── video.css           # Glow wraps and recommendation cards
│   ├── admin.css           # Dashboard inputs and login layout overrides
│   ├── responsive.css      # Screen size breakpoints and layout densities
│   └── animations.css      # Skeletal shimmers, fade-ins, and bounces
│
├── js/
│   ├── app.js              # Home page catalog filters & card rendering
│   ├── player.js           # Hover previews & detail player embeds
│   ├── search.js           # Debounced keyword parser & highlights
│   ├── filter.js           # Category pill builders
│   ├── theme.js            # Light & dark theme toggling
│   ├── likes.js            # Click toggle & LocalStorage cache
│   ├── admin.js            # Auth sessions, stats meters, table lists & updates
│   ├── data.js             # Data service recommendations orchestrators
│   └── utils.js            # Database adapters & toast systems
│
├── data/
│   ├── videos.json         # Seed loops database
│   └── categories.json     # Seed categories taxonomy
│
└── admin/
    ├── login.html          # Administrator login portal
    ├── dashboard.html      # Stats summary counters and manager lists
    ├── add-video.html      # Create new footage form with live thumb preview
    ├── edit-video.html     # Metadata edit panel
    └── settings.html       # Dynamic unlimited categories taxonomer
```

---

## 📦 Immediate Installation & Execution

### Option A: Local Browser Opening (Simplest)
Because PixelMotion is built using HTML5, CSS3, and ES Module JavaScript:
1. Extract or clone this folder onto your computer.
2. Right-click `index.html` -> Open with Google Chrome, Safari, or Microsoft Edge.
3. *Note*: To fetch the local seed data in `data/videos.json`, some browsers enforce security rules (CORS) when executing files directly from `file://` protocols. To avoid this, prefer Option B.

### Option B: Local VS Code Server (Recommended)
1. Open this project directory inside **VS Code**.
2. Install the **Live Server** extension by Ritwick Dey.
3. Click the **Go Live** button in the status bar at the bottom-right corner.
4. Your browser will immediately open `http://127.0.0.1:5500` running PixelMotion.

### Option C: Dev Environment (Vite Server)
If you are running the project within standard Node/NPM setups:
1. Open terminal inside root.
2. Run `npm install` to load configuration files.
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` inside your browser.

---

## 🎬 How to Add Video Loops
1. Direct your browser to `/admin/dashboard.html` (or click **Admin Portal** in the header).
2. Enter the administrator credentials:
   - **Username**: `admin`
   - **Password**: `pixelmotion2026`
3. Click **Publish Video Loop**.
4. Paste the YouTube URL. The system will immediately extract the YouTube ID and render a high-resolution preview thumbnail.
5. Provide a Title, Select a Category, specify duration (e.g. `0:30`), input comma-separated tags, write a description, and click **Publish Loop**.
6. Return to the homepage; the video will be instantly live on your grid!

---

## ✏️ How to Edit or Delete Loops
1. Access the Admin Dashboard and review the **Active Video Loops Listing** table.
2. Find the loop you wish to alter:
   - Click the **Edit (✏️)** button to adjust Title, YouTube link, Category, Tags, or descriptions.
   - Click the **Delete (🗑️)** button. A warning confirmation prompt will ask for validation; upon approval, the loop is completely deleted from the active feed index.

---

## ☁️ How to Deploy to GitHub Pages (100% Free)

Since PixelMotion runs purely client-side without any backend database or servers, you can host it forever at zero cost on **GitHub Pages**:

1. Create a new repository on GitHub (e.g., `PixelMotion-Stock-Videos`).
2. Push all files (including `index.html`, `/css/`, `/js/`, `/data/`, and `/admin/` folders) directly to the repository.
3. On GitHub, navigate to your repository's **Settings** tab.
4. From the left sidebar, click **Pages**.
5. Under the **Build and deployment** section:
   - Set **Source** to `Deploy from a branch`.
   - Set **Branch** to `main` (or `master`) and select `/ (root)`.
6. Click **Save**.
7. In about 1–2 minutes, GitHub will generate a live secure link (e.g., `https://<your-username>.github.io/PixelMotion-Stock-Videos`). Open it to access your fully hosted stock video library!
