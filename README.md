# FreshTray — School Meal Portal (V3)

React, HTML/CSS, JavaScript, Node.js/Express, MongoDB (production), JWT cookie authentication and Recharts. Five role-based portals: student, parent, teacher, kitchen staff and principal/admin.

## Run on Windows with MongoDB Atlas

Use Node.js 20+ and PowerShell. Extract this ZIP and open the FreshTray folder in VS Code.

1. Create a MongoDB Atlas cluster, database user and network access rule for your machine/hosting service. Use a new database name such as `freshtray_v3` so older V2 records cannot fill the upcoming menu. Copy its application connection string.
2. In the terminal:
   ```powershell
   npm ci
   Copy-Item .env.example .env
   node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
   notepad .env
   ```
3. Replace MONGO_URI with your connection string, for example:
   ```dotenv
   MONGO_URI=mongodb+srv://YOUR_DB_USER:YOUR_ENCODED_DB_PASSWORD@YOUR_CLUSTER/freshtray_v3?retryWrites=true&w=majority
   JWT_SECRET=PASTE_YOUR_GENERATED_SECRET
   SEED_PASSWORD=FreshTray@123
   PORT=3000
   HOST=127.0.0.1
   COOKIE_SECURE=false
   ```
   Never commit .env. URL-encode special characters in database credentials. The example password is for a fictional classroom installation only.
4. Initialize once and start:
   ```powershell
   npm run seed
   npm run build
   npm start
   ```
   Open http://localhost:3000. Seeding an already initialized database does not overwrite records. If switching from V2, keep its database as a backup and initialize a new one.

### Local MongoDB (alternative)

With Docker running, `docker compose up -d` starts MongoDB on localhost. Keep the MONGO_URI from .env.example, set a new JWT_SECRET, and follow step 4. No Docker is required for Atlas.

For an offline classroom preview only, omit MONGO_URI and run npm run build and npm start; it uses a local file database. Do not use this mode in production.

## Starter users

Select the matching role before entering your ID and password. Default initial password: **FreshTray@123** (or the SEED_PASSWORD you chose).

| Role | User ID | Name / class or link |
|---|---|---|
| Student | student | Aarav Patil / 7-A |
| Student | student2 | Isha Naik / 7-A |
| Student | student3 | Vivaan Kulkarni / 7-B |
| Student | student4 | Ananya Rao / 7-B |
| Parent | parent | Anjali Patil / student |
| Parent | parent2 | Kavita Naik / student2 |
| Parent | parent3 | Mahesh Kulkarni / student3 |
| Parent | parent4 | Priya Rao / student4 |
| Teacher | teacher | Sanjay Kulkarni / 7-A |
| Teacher | teacher2 | Neha Deshpande / 7-B |
| Principal/Admin | admin | Meera Joshi |
| Kitchen | kitchen | Ravi Desai |

The initial records are fictional, not actual school data. The initializer generates 21 served meals from seven days ago through yesterday, 83 reviews, four linked dietary profiles and eight nutrition resources. No meals are seeded for today or any future date, and no fictional complaints are inserted. Any date range in the historical data is relative to the IST date when npm run seed is run. Today's menu displays three unpublished placeholders until staff publish it.

## Workflows

- Kitchen: select a start or end date in the weekly planner. The other boundary follows to produce exactly seven consecutive dates. Enter all 21 meal names and ingredients, then confirm publication. Only kitchen staff can publish or edit upcoming planned meals and update their preparation statuses.
- Student: see today's breakfast 07:00–09:00, lunch 12:30–14:30, dinner 19:00–21:00 (IST). Rating opens at the respective closing time, both on the client and server. Only rate meals actually received. One rating per student per published meal.
- Parent: read the menu, manage linked child's dietary profile, lodge complaints. Teacher: monitor their assigned class. Kitchen and admin can respond to complaints and maintain nutrition articles; students can read resources. Admin monitors meals and dietary profiles without editing those records.
- Analytics: total, positive (average >= 4), and negative (average < 3) feedback cards open the corresponding review list. Teachers see only their assigned class. Kitchen sees anonymized reviews. Average card is informational only. 

## Database structure

MongoDB uses collections, not SQL tables. The executable database initializer is server/init-db.js, server/seed.js and server/store.js. Unique indexes enforce login IDs, record IDs, student profiles, (date, type) meal and (studentId, mealId) feedback pairs.

| Collection | Main fields |
|---|---|
| users | id, login, name, role, className, active, passwordHash |
| student_profiles | id, studentId, parentId, allergens, preferences |
| meals | id, date, type, weekStart, title, ingredients, allergens, status |
| feedback | id, studentId, mealId, ratings, average, comment |
| complaints | id, authorId, category, subject, description, priority, status, response |
| nutrition_resources | id, title, category, sources, benefit, body, mealTip, reference |
| notifications | id, title, message, target, userId, readBy |

The optional PostgreSQL reference files database/schema.sql and database/seed.sql show equivalent relational tables and INSERT statements. They are not used by the MongoDB app. The SQL snapshot can be regenerated for a new relative historical week with npm run export:sql. The SQL files are illustrative, not an implemented PostgreSQL backend.

## Hosting

Use a Node.js host with HTTPS and a reachable MongoDB Atlas cluster. Set environment variables in the hosting dashboard rather than publishing .env.

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Set MONGO_URI, a fresh random JWT_SECRET, NODE_ENV=production, HOST=0.0.0.0, COOKIE_SECURE=true. Platform can supply PORT.
- If the platform terminates HTTPS at exactly one trusted reverse proxy, set TRUST_PROXY=1. Otherwise configure proxy trust for the actual architecture.
- Seed once from your terminal against the same database before starting the hosted app.
- Use unique strong passwords for every account before public or real school use. Starter records are for demonstration/presentation only. For actual children, use authorized data, a privacy/access-control review, verified allergy workflows, secure operation and backup procedures. Do not share starter credentials publicly.

## Tests

`npm test` runs API integration tests against an isolated temporary local store. A Playwright browser smoke suite is provided at tests/ui-smoke.mjs; it requires Chromium and a separate fresh instance. It publishes menus and modifies records, so never aim it at real data.

