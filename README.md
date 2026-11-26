# Radiolens: AI X-ray analysis (Laravel 12 + React + Groq)

Patients upload an X-ray and get a plain-language, AI-assisted explanation, a history of their scans and a
downloadable PDF report. Doctors have a separate dashboard to triage and review scans and the AI findings.
Patients see the doctor's review on their scan once it is saved.

This folder is an **overlay**: it holds only the files that go on top of a fresh Laravel 12 app.

## Setup

```bash
# 1. Fresh Laravel 12 app (no starter kit), then API auth + PDF
laravel new xray-ai && cd xray-ai          # or: composer create-project laravel/laravel xray-ai
php artisan install:api                    # installs Sanctum + personal_access_tokens migration
composer require barryvdh/laravel-dompdf

# 2. Copy this overlay over the app (overwrites bootstrap/app.php, config/services.php,
#    app/Models/User.php, routes/*.php, vite.config.js, database/seeders/DatabaseSeeder.php)
cp -R /path/to/overlay/. .

# 3. Frontend deps
npm install react react-dom react-router-dom axios
npm install -D @vitejs/plugin-react
# Laravel 12 ships the Tailwind plugin; this app uses plain CSS, so you may remove it:
# npm uninstall tailwindcss @tailwindcss/vite   (and delete resources/css/app.css Tailwind import if present: it is replaced)

# 4. Environment
#    Add to .env (key from https://console.groq.com/keys):
#      GROQ_API_KEY=gsk_...
#      GROQ_VISION_MODEL=qwen/qwen3.8-27b
php artisan migrate --seed

# 5. Run
php artisan serve        # terminal 1
npm run dev              # terminal 2
```

Demo logins after seeding (local only): `doctor@example.com` / `patient@example.com`, password `password`.
Create real doctors with `php artisan doctor:create "Dr. Name" doctor@clinic.com`. Public sign-up only ever creates patients.

### Two things that commonly bite
1. **Model name.** Groq rotates its vision models. `GROQ_VISION_MODEL` must be a vision-capable model that is
   currently listed at https://console.groq.com/docs/vision. When I checked, the docs listed more than one,
   so confirm yours before testing. Nothing else in the code depends on the model.
2. **PHP upload limits.** PHP defaults to 2 MB uploads. Set `upload_max_filesize = 12M` and `post_max_size = 12M` in php.ini.

## How it works

- `POST /api/scans` validates and stores the image on the **private** disk (`storage/app/private`), downscales and
  re-encodes it, sends it to Groq with a strict JSON-only prompt, then validates and normalizes the response
  (`GroqVisionService`) before saving it (`ScanAnalyzer`).
- Images and PDFs are only served through authorized routes (`ScanPolicy`: the owning patient or any doctor).
- Roles are enforced by the `role:` middleware and the policy, not just by the UI.
- Statuses: `pending` → `analyzed` (awaiting doctor) → `reviewed`, or `failed` (patient can retry).
- Urgency (`routine` / `soon` / `urgent`) sorts the doctor queue, urgent first.
- The viewer has brightness, contrast, zoom and invert controls for reading the image.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/register`, `/login`, `/logout`, `GET /api/me` |
| Patient | `GET/POST /api/scans`, `GET /api/scans/{id}`, `POST /api/scans/{id}/reanalyze` |
| Shared (authorized) | `GET /api/scans/{id}/image`, `GET /api/scans/{id}/report` |
| Doctor | `GET /api/doctor/stats`, `GET /api/doctor/scans`, `GET /api/doctor/scans/{id}`, `POST /api/doctor/scans/{id}/review` |

## Before real patients use this

This is a working foundation, not a certified medical device. Before any real clinical or public use:

- **Regulation and liability.** AI that interprets medical images is regulated as medical-device software in many places
  (for example by the CDSCO in India, the FDA in the US, and under the EU MDR). Get legal and clinical sign-off, and keep the
  disclaimers and the doctor-review step.
- **Privacy.** X-rays are sensitive health data, and this app sends them to a third-party API. Check your obligations
  (India's DPDP Act 2023, HIPAA, GDPR), sign the provider's data-processing terms, keep the consent checkbox, add a
  privacy policy, and encrypt storage and backups.
- **Hardening.** Move analysis to a queue (`ScanAnalyzer::run` is synchronous), add audit logs for doctor access,
  email verification, password reset, token expiry (`config/sanctum.php`), and malware scanning on uploads.
- **Quality.** Evaluate the model on labelled X-rays reviewed by radiologists before trusting its urgency flag.
  DICOM files are not supported; export to JPG/PNG first.
- Remove the demo seeder accounts.
