const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// লাইভ ও আসন্ন খেলার ডেটা
let events = [
  {
    id: "live_match_1",
    title: "Live Match - Server Test",
    category: "Cricket",
    is_live: true,
    status_text: "LIVE",
    thumbnail: "https://example.com/images/match-thumb.jpg",
    streams: [
      {
        name: "Server 1 (HD)",
        format: "hls",
        url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
        active: true
      },
      {
        name: "Server 2 (Backup)",
        format: "hls",
        url: "https://test-streams.mux.dev/bbb_30fps/hls/bbb_30fps.m3u8",
        active: true
      }
    ]
  }
];

// সার্ভার ঠিকমতো চলছে কি না যাচাই
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Live Video Sports API is running"
  });
});

// শুধু চালু থাকা লাইভ খেলার লিস্ট ও স্ট্রিম লিঙ্ক পাওয়ার API
app.get("/api/live", (req, res) => {
  const liveEvents = events
    .filter((item) => item.is_live === true)
    .map((item) => ({
      ...item,
      streams: (item.streams || []).filter((s) => s.active !== false)
    }));

  res.json({
    updated_at: new Date().toISOString(),
    total_live: liveEvents.length,
    data: liveEvents
  });
});

// সব ইভেন্ট (লাইভ ও লাইভ নয় এমন সব) দেখতে
app.get("/api/events", (req, res) => {
  res.json({
    updated_at: new Date().toISOString(),
    data: events
  });
});

// নতুন লাইভ ইভেন্ট ও স্ট্রিম লিঙ্ক যোগ করার API
app.post("/api/events", (req, res) => {
  const newEvent = {
    id: req.body.id || `event_${Date.now()}`,
    title: req.body.title || "New Live Stream",
    category: req.body.category || "Cricket",
    is_live: Boolean(req.body.is_live),
    status_text: req.body.status_text || (req.body.is_live ? "LIVE" : "UPCOMING"),
    thumbnail: req.body.thumbnail || "",
    streams: Array.isArray(req.body.streams) ? req.body.streams : []
  };

  events.push(newEvent);
  res.status(201).json({ success: true, event: newEvent });
});

// খেলা চলাকালীন স্ট্রিম লিঙ্ক বা লাইভ স্ট্যাটাস বদলানোর API
app.put("/api/events/:id", (req, res) => {
  const idx = events.findIndex((item) => item.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: "Event not found" });
  }

  events[idx] = {
    ...events[idx],
    ...req.body
  };

  res.json({ success: true, event: events[idx] });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
