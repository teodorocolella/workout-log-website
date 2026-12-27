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

## Exercise coach

`public/brain.js` reads an exercise name and works out the muscles and the share of body weight it moves. It is a set of rules that runs in the browser, so it needs no key and costs nothing. The regular, knee, incline and decline push-up shares come from Ebben et al. (2011); the rest are estimates. Anything a person corrects is saved in their settings.

## Sport details

`public/sports.js` lists the kinds of session and the stats each activity can record, and works out the insights in Your sports. To add a stat, add one entry to that activity. Keys and names are saved with workouts, so never rename them.
