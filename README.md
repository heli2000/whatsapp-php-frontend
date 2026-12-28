# whatsapp-php-frontend

Standalone, Hostinger-ready PHP frontend for `whatsapp-data-service`.

## Local Development

Make sure the Node.js backend (`d:\Personal Projects\whatsapp-data-service`) is running on `http://localhost:3001`, then run:

```bash
php -S localhost:8000
```

Open `http://localhost:8000` in your browser.

## Deploy to Hostinger

1. Upload **all contents** of this folder (`index.php`, `.htaccess`, `app/`, `assets/`, `config.example.php`) directly into **`public_html/`** via **hPanel → File Manager** (or FTP/SFTP).
2. Copy `config.example.php` to **`config.php`** and set `'api_base_url'` to your deployed **HTTPS** Node.js backend URL (no trailing slash).
   - *(Alternatively, uncomment `SetEnv API_BASE_URL` in `.htaccess`.)*
3. Select **PHP 8.2+** in **hPanel → Advanced → PHP Configuration** and enable **SSL (HTTPS)**.

## Project Structure

- `index.php` — Entry point
- `app/bootstrap.php` — Config loader and view helpers
- `app/views/home.php` — WhatsApp Connection UI template
- `assets/app.js` — Polling, fetch, and forward logic
- `assets/style.css` — Stylesheet
- `config.example.php` — Template for `config.php` (gitignored)
- `.htaccess` — Apache security rules (`app/`, `config.php`, dotfiles)
