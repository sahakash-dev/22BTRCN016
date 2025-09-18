import React from "react";
import { Card, CardContent, Typography, Link, Grid } from "@mui/material";

export default function ResultsList({ results }) {
  if (!results || results.length === 0) return null;

  return (
    <Grid container spacing={2}>
      {results.map((r, i) => (
        <Grid item xs={12} md={6} key={i}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2">Short Link</Typography>
              <Link href={r.shortLink} target="_blank" rel="noreferrer">{r.shortLink}</Link>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Expires: {r.expiry}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
