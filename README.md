# GiftLoop
## Project Overview
Link: [giftloop.rest](https://www.giftloop.rest)

GiftLoop is a website designed to make gift exchanges easier. The main goal was to allow an experience where no login was necessary, and you can send out a shareable link that anyone can access.

## Tech Stack
React, Flask, PostgreSQL, Docker, AWS, Nginx

## Design Decisions
- **Resolving the user:** Since no login is necessary to be a member of a list, the website relies on session cookies to keep track of guests. I built a function `resolve_listmember()` that uses either a user_id or a guests session information to determine who they are.

- **Permission enforcement:**  A users view depended on who they are in a list. This was something I had to figure out how to design on the frontend, but I didn't rely on just hiding information from the user. I also had to make sure the backend detects and blocks certain requests from coming through, making permission logic live on the server.

- **Lazy creation of members:** For groups, I made the choice to create member rows as they come, instead of creating rows for members and keeping space for data that might not get used. For example, a user can join a group, but they won't automatically be added as a listmember to all of the lists that might already exist in that group. Instead, they will be created as they inspect each list.

## Database Schema
![schema](schema.png)

## Setup
1. Clone the repo
```bash
git clone https://github.com/your-username/giftloop.git
cd giftloop
```
2. Create a `.env` file
3. Build and start the services
```bash
docker compose up --build
```
4. Run database migrations
```bash
docker compose run --rm backend flask db upgrade
```
5. Visit http://localhost:5173 for the frontend, and the backend API runs on http://localhost:5000.
