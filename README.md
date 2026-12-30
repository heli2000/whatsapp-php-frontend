# whatsapp-php-frontend

Standalone, Hostinger-ready PHP frontend for `whatsapp-data-service` with separate pages, views, stylesheets, and ES module scripts organized by functionality.

## Local Development

Make sure the Node.js backend (`whatsapp-data-service`) is running on `http://localhost:3001`, then run:

```bash
php -S localhost:8000
```

Open `http://localhost:8000` in your browser. It routes to `configuration.php`, which redirects unauthenticated users to `login.php`.

## Deploy to Hostinger

1. Upload **all contents** of this folder directly into **`public_html/`** via **hPanel → File Manager** (or FTP/SFTP).
2. Copy `config.example.php` to **`config.php`** and set `'api_base_url'` to your deployed **HTTPS** Node.js backend URL (no trailing slash).
   - *(Alternatively, uncomment `SetEnv API_BASE_URL` in `.htaccess`.)*
3. Select **PHP 8.2+** in **hPanel → Advanced → PHP Configuration** and enable **SSL (HTTPS)**.

## Project Structure

### Pages (entry points)
- `index.php` — Redirects to `configuration.php`
- `login.php` — Sign In & Create Account page
- `configuration.php` — Auto-Forward Configuration & Activity Status page (default after login)
- `connection.php` — WhatsApp QR Connection & Manual Channel Lookup page

### App Layer
- `app/bootstrap.php` — Config loader, helpers, and `renderPage()` layout helper
- `app/partials/header.php` — Shared HTML `<head>`, `base.css`, page CSS, and API data attributes
- `app/partials/navbar.php` — Shared top bar (user badge + Sign Out) and page navigation tabs
- `app/partials/footer.php` — Shared closing tags and page ES module script loader
- `app/views/auth.php` — Login / Register card template
- `app/views/configuration.php` — Auto-Forward Configuration & Activity view
- `app/views/connection.php` — WhatsApp Connection & Manual Lookup view

### Assets (split by functionality)
- `assets/css/base.css` — Master green theme variables, shared layout, buttons, alerts, forms, cards
- `assets/css/auth.css` — Auth screen styles
- `assets/css/configuration.css` — Toggle switch, group chips, brand position cards, live bubble preview, logs
- `assets/css/connection.css` — QR frame, status message, manual forward styles
- `assets/js/api.js` — Shared API URLs, token storage, `apiFetch`, auth guard, UI/date helpers
- `assets/js/nav.js` — Shared navbar user display, Sign Out, and live connection dot
- `assets/js/auth.js` — Login / Register logic
- `assets/js/configuration.js` — Group chip builder, live brand preview, save config, manual check, logs
- `assets/js/connection.js` — QR polling, connect/disconnect, manual channel lookup & forward

### Config
- `config.example.php` — Template for `config.php` (gitignored)
- `.htaccess` — Apache security rules (`app/`, `config.php`, dotfiles)
