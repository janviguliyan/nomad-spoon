# Nomad Spoon

A responsive e-commerce site for trekking nutrition — build custom food bundles, manage your wishlist, and update your profile.

> **Go Light. Eat Right.**

---

## Table of Contents

- [Project Structure](#project-structure)
- [Option 1 — PHP Built-in Server](#option-1--php-built-in-server)
  - [Install PHP on macOS](#install-php-on-macos)
  - [Install PHP on Windows](#install-php-on-windows)
  - [Install PHP on Linux](#install-php-on-linux)
  - [Start the Server](#start-the-server)
- [Option 2 — XAMPP](#option-2--xampp)
  - [Install XAMPP](#install-xampp)
  - [Set Up the Project in XAMPP](#set-up-the-project-in-xampp)
  - [Start XAMPP and Run the Site](#start-xampp-and-run-the-site)
  - [View the SQLite Database in XAMPP](#view-the-sqlite-database-in-xampp)
- [API Endpoints](#api-endpoints)
- [Features](#features)

---

## Project Structure

```
nomad-spoon/
├── api/
│   ├── db.php               # SQLite connection + schema bootstrap
│   ├── profile.php          # Profile GET / POST
│   └── wishlist.php         # Wishlist GET / POST / DELETE
├── data/
│   └── nomadspoon.db        # SQLite database (auto-created on first request)
├── images/                  # Product images
├── product-category/        # Product catalog page
├── profile-orders/          # Order history + profile edit
├── profile-wishlist/        # Wishlist page
├── profile-refer/           # Refer & Earn page
├── index.html               # Home page
├── start.sh                 # Quick-start script (PHP built-in server)
└── README.md
```

The database file `data/nomadspoon.db` is created automatically the first time a page makes an API call. You do not need to run any setup commands.

---

## Option 1 — PHP Built-in Server

This is the simplest way to run the project locally. No Apache or MySQL needed.

### Install PHP on macOS

**Using Homebrew (recommended):**

```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install PHP
brew install php
```

Verify the installation:

```bash
php --version
# PHP 8.x.x (cli) ...
```

---

### Install PHP on Windows

1. Go to [https://windows.php.net/download](https://windows.php.net/download)
2. Download the latest **PHP 8.x Non Thread Safe (NTS)** ZIP for x64
3. Extract it to `C:\php`
4. Add `C:\php` to your system `PATH`:
   - Open **Start** → search **Environment Variables**
   - Under **System variables**, select `Path` → **Edit** → **New** → type `C:\php`
   - Click OK to save
5. Open a new Command Prompt and verify:

```cmd
php --version
```

---

### Install PHP on Linux (Ubuntu / Debian)

```bash
sudo apt update
sudo apt install php php-sqlite3 -y

php --version
```

For other distributions (Fedora, Arch, etc.) use your package manager (`dnf`, `pacman`, etc.) and install `php` and `php-pdo_sqlite`.

---

### Start the Server

From the project root, run:

```bash
# macOS / Linux
./start.sh

# Windows (Command Prompt)
php -S localhost:8000
```

Then open your browser and visit:

```
http://localhost:8000
```

The PHP built-in server handles all requests. The SQLite database is created automatically at `data/nomadspoon.db` on the first API call.

To stop the server, press `Ctrl + C` in the terminal.

---

## Option 2 — XAMPP

XAMPP bundles Apache, PHP, and MySQL together and provides a GUI control panel. It is a good choice if you want a more traditional local server setup or want to inspect data visually.

### Install XAMPP

1. Go to [https://www.apachefriends.org](https://www.apachefriends.org)
2. Download the installer for your OS (Windows, macOS, or Linux)
3. Run the installer and follow the prompts
   - On macOS: drag XAMPP to `/Applications`
   - On Windows: the default install path is `C:\xampp`
4. Launch the **XAMPP Control Panel**

---

### Set Up the Project in XAMPP

XAMPP serves files from its `htdocs` folder.

**macOS:**

```bash
# Copy (or symlink) the project into htdocs
cp -r /path/to/nomad-spoon /Applications/XAMPP/xamppfiles/htdocs/nomad-spoon

# Or create a symlink so edits reflect immediately
ln -s /Users/ishar/projects/nomad-spoon /Applications/XAMPP/xamppfiles/htdocs/nomad-spoon
```

**Windows:**

Copy your project folder into:

```
C:\xampp\htdocs\nomad-spoon
```

Or create a directory junction (symlink equivalent):

```cmd
mklink /J C:\xampp\htdocs\nomad-spoon C:\path\to\nomad-spoon
```

---

### Start XAMPP and Run the Site

1. Open the **XAMPP Control Panel**
2. Click **Start** next to **Apache**
3. The status indicator should turn green
4. Open your browser and visit:

```
http://localhost/nomad-spoon
```

> Note: The built-in PHP server uses port `8000` and serves from the project root directly, so paths like `/api/profile.php` work out of the box. With XAMPP the project lives inside `htdocs`, so the same paths still work as long as you access the site at `http://localhost/nomad-spoon`.

---

### View the SQLite Database in XAMPP

XAMPP does not include a built-in SQLite viewer, but you can use either of these free tools:

#### Option A — DB Browser for SQLite (desktop app, recommended)

1. Download from [https://sqlitebrowser.org](https://sqlitebrowser.org)
2. Install and open it
3. Click **Open Database**
4. Navigate to your project's `data/` folder and select `nomadspoon.db`
5. Click the **Browse Data** tab, then pick a table from the dropdown:
   - `profile` — stores name, email, date of birth, and avatar
   - `wishlist` — stores saved products (product_id, title, price, weight, image path, category)

You can edit rows directly in the table view and click **Write Changes** to save.

#### Option B — SQLiteOnline (browser-based, no install)

1. Go to [https://sqliteonline.com](https://sqliteonline.com)
2. Click **File → Open DB** and select `data/nomadspoon.db`
3. Your tables appear in the left panel — click any table to view and query its data

#### Option C — phpLiteAdmin (runs inside XAMPP)

1. Download **phpLiteAdmin** from [https://www.phpliteadmin.org](https://www.phpliteadmin.org)
2. Place `phpliteadmin.php` into your project root:
   ```
   nomad-spoon/phpliteadmin.php
   ```
3. Open it in your browser:
   ```
   http://localhost/nomad-spoon/phpliteadmin.php
   ```
4. Enter the default password (`admin`) and connect to `data/nomadspoon.db`
5. You can browse tables, run SQL queries, add/edit/delete rows — all from the browser

---

## API Endpoints

All endpoints are in the `api/` folder and respond with JSON.

| Method | URL | Description |
|--------|-----|-------------|
| `GET` | `/api/profile.php` | Get the current profile (name, email, dob, avatar_url) |
| `POST` | `/api/profile.php` | Update profile — JSON body: `{ name, dob, avatar_url }` |
| `GET` | `/api/wishlist.php` | Get all wishlist items |
| `POST` | `/api/wishlist.php` | Add an item — JSON body: `{ product_id, title, price, weight, img, category }` |
| `DELETE` | `/api/wishlist.php?product_id=x` | Remove an item by product_id |

---

## Features

- **Product Catalog** — filter by category (RTE Meals, Energy Bars, Trail Mixes), add up to 5 items to a bundle with automatic discount (10% off for 3+ packs)
- **Wishlist** — click the heart icon on any product to save it; view and remove items on the Wishlist page; state persists across sessions via the PHP backend
- **Profile** — edit your name, date of birth, and avatar photo; data is saved to the SQLite database and restored on every page load
- **Responsive** — works on desktop, tablet, and mobile with a slide-out hamburger menu
