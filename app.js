const path = require('path')
const express = require('express')
const { getAnnouncements, getLunchMenu, getBellSchedule } = require('./dataService')

const app = express()

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))
app.use(express.static(path.join(__dirname, 'public')))

async function optional(promise) {
  try {
    return { ok: true, data: await promise };
  } catch (err) {
    console.error("Optional panel failed:", err.message);
    return { ok: false };
  }
}

function criticalFailure(err) {
  const e = new Error("The bell schedule is unavailable right now.");
  e.status = 503;
  e.cause = err;
  return e;
}

app.get("/", (req, res) => {
  res.render("index");
});

app.get('/sequential', async (req, res, next) => {
    const start = performance.now()
    let announcements, lunch, bells
    try{
        bells = await getBellSchedule()
    } catch (err) {
        return next(criticalFailure(err))
    }
    announcements = await optional(getAnnouncements())
    lunch = await optional(getLunchMenu())
    const loadMs = Math.round(performance.now() - start)

    res.render("dashboard", { mode: "Sequential", loadMs, bells, announcements, lunch });
})

app.get('/parallel', async (req, res, next) => {
    const start = performance.now()
    let announcements, lunch, bells
    try{
        [bells, announcements, lunch] = await Promise.all([
            getBellSchedule(),
            optional(getAnnouncements()),
            optional(getLunchMenu())
        ])
    } catch (err) {
        return next(criticalFailure(err))
    }
    const loadMs = Math.round(performance.now() - start)

    res.render("dashboard", { mode: "Parallel", loadMs, bells, announcements, lunch });
})

app.use((req, res, next) => {
    const err = new Error("Page not found.");
    err.status = 404;
    next(err);
})

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.status || 500;
    console.error(`[${status}] ${req.method} ${req.url}:`, err.message, err.cause ? `(cause: ${err.cause.message})` : "");
    res.status(status).render("error", {
        status,
        message: status === 500 ? "Something went wrong on our end." : err.message,
    });
})

app.listen(3000, () => {
    console.log(`dashboard listening on http://localhost:3000`)
})