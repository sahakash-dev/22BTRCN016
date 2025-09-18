import React, { useEffect, useState } from "react";
import { Typography, Grid, Card, CardContent, Divider } from "@mui/material";
import { getUrlStats, getAllShortUrls } from "../services/api";
import { readLogs } from "../utils/logger";

export default function StatsPage() {
  const [created, setCreated] = useState([]);
  const [detailed, setDetailed] = useState({});
  const [loading, setLoading] = useState(false);
  const [clientLogs, setClientLogs] = useState([]);

  useEffect(() => {
    setClientLogs(readLogs().slice(-200).reverse());
    (async () => {
      try {
        const res = await getAllShortUrls();
        const list = res.data || [];
        setCreated(list);
        if (list.length > 0) fetchDetails(list.slice(0, 10));
      } catch (err) {
        setCreated([]);
      }
    })();
  }, []);

  async function fetchDetails(list) {
    setLoading(true);
    const detailObj = {};
    for (const item of list) {
      const code = item.shortcode || (item.shortLink || "").split("/").pop();
      if (!code) continue;
      try {
        const res = await getUrlStats(code);
        detailObj[code] = res.data;
      } catch (err) {
        detailObj[code] = { error: err?.response?.data?.message || err.message || "Failed to fetch" };
      }
    }
    setDetailed(detailObj);
    setLoading(false);
  }

  return (
    <div>
      <Typography variant="h4" gutterBottom>URL Shortener Statistics</Typography>

      <Typography variant="h6" sx={{ mt: 2 }}>Created Short URLs (cached in this browser)</Typography>
      <Grid container spacing={2} sx={{ mt: 1 }}>
        {created.length === 0 && <Typography variant="body2">No created short URLs in this session/browser yet.</Typography>}
        {created.map((c, idx) => {
          const code = c.shortcode || (c.shortLink || "").split("/").pop();
          const details = detailed[code];
          return (
            <Grid item xs={12} md={6} key={idx}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1"><a href={c.shortLink} target="_blank" rel="noreferrer">{c.shortLink}</a></Typography>
                  <Typography variant="body2">Original: {c.originalURL}</Typography>
                  <Typography variant="body2">Created At: {c.createdAt}</Typography>
                  <Typography variant="body2">Expiry: {c.expiry}</Typography>

                  <Divider sx={{ my: 1 }} />

                  {details ? (
                    details.error ? (
                      <Typography color="error">Error: {details.error}</Typography>
                    ) : (
                      <>
                        <Typography variant="body2">Clicks: {details.clicks ?? 0}</Typography>
                        <Typography variant="subtitle2" sx={{ mt: 1 }}>Recent Clicks</Typography>
                        {(details.clickData || []).slice(0, 5).map((cd, i) => (
                          <div key={i}>
                            <Typography variant="caption">{cd.timestamp} — {cd.referrer || "unknown"} — {cd.location || "unknown"}</Typography>
                          </div>
                        ))}
                      </>
                    )
                  ) : (
                    <Typography variant="body2">Fetching details...</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Typography variant="h6" sx={{ mt: 3 }}>Client-side Logs (most recent)</Typography>
      <Grid container spacing={2} sx={{ mt: 1 }}>
        {clientLogs.map((l, i) => (
          <Grid item xs={12} key={i}>
            <Card>
              <CardContent>
                <Typography variant="caption">{l.timestamp} — {l.level}</Typography>
                <Typography variant="body2">{JSON.stringify(l, null, 2).slice(0, 800)}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </div>
  );
}
