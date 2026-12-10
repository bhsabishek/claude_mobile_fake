# WorkList — Office Task Tracker

A clean to-do app for office work: due dates, priorities, projects, reminders, and a permanent history of completed tasks.

## Run
```
npm start        # needs Node 22.5+, no dependencies
# open http://localhost:3000
```
Data lives in `data/todo.db` (SQLite) — nothing is lost on restart. Back it up by copying that file. Set `PORT` / `DB_PATH` to change them.

## Features
- Views: Today, Upcoming, Overdue, All open, History (searchable, filter by date range)
- Projects (categories), priority colours, notes
- Reminders: browser notification + in-app popup + sound, with **Done** / **Snooze 10m**. Click "Enable reminders" once. The tab must be open (can be in the background).
- Dark mode follows your system; responsive on mobile.
