# Laluan: internship application tracker

**Laluan** (Malay for "path") is a web application interface that helps final-year students track their industrial training (latihan industri) applications, from the first email to the offer letter. It was built by Adila Humaira for the IMS566 Advanced Web Design Development and Content Management individual project.

- Live site: `https://<your-username>.github.io/laluan-internship-tracker/`
- Repository: `https://github.com/<your-username>/laluan-internship-tracker`

## Features

| Page | What it does | Brief requirement |
|---|---|---|
| `index.html` | Sign in and create account tabs, field-level error messages, show/hide password, night/day switch | 3.1 Authentication |
| Navigation rail (all inner pages) | Same menu on every page, current page highlighted, night/day switch, collapses to a slide-out menu below 992px | 3.2 Navigation |
| `dashboard.html` | Hero with greeting, summary and a "route" graphic (Applied, Interview, Offer, Placed, with a branch for closed applications), four key numbers, clickable pipeline band, upcoming steps, three charts. New accounts see an empty state that asks them to add their first application | 3.3 Dashboard |
| `applications.html` | Table with search, stage filter, sortable columns. Add, edit and delete applications in a form with validation; a new company can be created from the same form | 3.4 Data view 1 |
| `companies.html` | Grid of companies with allowance, slots, mode, skills, closing date and your application status. Add, edit and delete companies | 3.4 Data view 2 |
| `account.html` | User view: profile card and editable profile, day / night / match-device setting, password change, download your data as an Excel file (Applications, Companies and Profile sheets), clear data, delete account | Extra |
| Charts (Chart.js) | Stacked bar of applications by week or by sector (toggle, click a bar to open those applications), reply-rate doughnut, allowance comparison. Charts redraw in the right colours when you switch night/day | 3.5 Visualisation |
| Footer (all inner pages) | Short description, page links, project credit | Rubric: footer |

### Accounts and data

- The demo account comes with 24 sample applications and 12 sample companies.
- An account you create starts with **no data**. You add your own applications and companies.
- Each account's data is saved separately in the browser's localStorage (`laluan.data.<username>`). Nothing is sent to a server.

### Night and day mode

Use the moon / sun button in the menu (or on the sign in page), or choose Day, Night or Match device on My account. The choice is remembered. It uses Bootstrap 5.3's colour modes (`data-bs-theme`) plus the app's own colour tokens in `css/style.css`.

## How to test login

- Demo account (with sample data): username `student`, password `ims566`
- Try a wrong password to see the error feedback.
- Use **Create account** to make your own account. It starts empty: go to Applications and choose **Add application**.

## Frameworks and libraries

- [Bootstrap 5.3](https://getbootstrap.com/) for layout, forms and the responsive offcanvas menu
- [Bootstrap Icons 1.11](https://icons.getbootstrap.com/)
- [Chart.js 4.4](https://www.chartjs.org/) for the charts
- [SheetJS 0.18](https://sheetjs.com/) for the Excel download on My account
- Google Fonts: Bricolage Grotesque (headings) and Public Sans (body)

No build step is needed. All libraries load from a CDN.

## Folder structure

```
index.html            sign in / create account
dashboard.html        hero graphic, key numbers, pipeline, charts
applications.html     data view 1 (table) + add/edit application form
companies.html        data view 2 (grid) + add/edit company form
account.html          user view: profile, appearance, password, data
css/style.css         day and night colour tokens and all custom styles, in numbered sections
js/theme.js           night/day mode (loaded in <head> to avoid a flash)
js/auth.js            simulated authentication and profiles (hardcoded + localStorage)
js/data.js            stages, sectors, and the demo account's sample data
js/store.js           each account's own applications and companies
js/layout.js          shared menu, footer, toasts, confirm dialog, helpers
js/login.js           sign in page behaviour
js/dashboard.js       dashboard summary, route graphic and charts
js/applications.js    table search, filter, sort, add/edit/delete
js/companies.js       grid search, filter, sort, add/edit/delete
js/account.js         account page
assets/favicon.svg
```

## Content management

Each page has its own `<title>`, meta description and author, and the sign in page adds keywords and Open Graph tags. Pages use landmark elements (`header`, `nav`, `main`, `section`, `footer`), one `h1` per page, labelled sections, and a skip link.

## Deploying to GitHub Pages

1. Create a public repository and upload these files to the root.
2. Go to **Settings > Pages**, set the source to **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Wait a minute, then open the link GitHub shows.

## Notes

The demo data is sample data and the company names are fictional. The demo account treats 5 December 2026 as "today" so its upcoming dates make sense; accounts you create use the real date (see `TODAY` in `js/store.js`).
