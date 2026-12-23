# Workout log

A workout journal you fill in after training. Node, Express and Postgres.

## Render settings

- Runtime: Node
- Build command: `npm ci`
- Start command: `npm start`
- Health check path: `/healthz`
- `DATABASE_URL`: the database's Internal Database URL
- `SIGNUP_CODE` (optional): people must enter this code to create an account

Tables are created on first start and all begin with `wl_`.

## Run it locally

    npm ci
    DATABASE_URL=postgres://user:pass@localhost/workouts npm start

`npm test` needs `DATABASE_URL` pointing at a throwaway database.
