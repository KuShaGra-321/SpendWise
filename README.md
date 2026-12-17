# SpendWise

A responsive personal finance dashboard built with HTML, CSS, Bootstrap 5 and vanilla JavaScript.

## Features

- Monthly balance, income and expense summaries
- Add, edit and delete transactions
- Search transactions and filter by type or category
- Expense category breakdown and six-month spending chart
- Monthly budget tracking with progress feedback
- LocalStorage persistence
- Responsive desktop sidebar, compact tablet sidebar and mobile offcanvas navigation
- INR currency formatting

## Run locally

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` with Live Server, or open the file directly in a browser.
4. An internet connection is needed for the Bootstrap, Bootstrap Icons, Chart.js and Google Fonts CDNs.

## Data storage

Transactions and budget settings are stored in the browser's LocalStorage. They stay in that browser on that device and are not sent to a server. Use Settings → Reset sample data to restore the example data.

## Deploy with GitHub Pages

1. Create a GitHub repository named `spendwise`.
2. Upload the contents of this folder to the repository root.
3. Open repository **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site.

## Tech stack

- HTML5
- CSS3
- Bootstrap 5.3
- Bootstrap Icons
- Vanilla JavaScript
- Chart.js
- Browser LocalStorage

## Notes
SpendWise is deployed using Github Pages.
This is a frontend portfolio project. It uses illustrative sample transactions and does not connect to a bank, payment service or financial institution.
