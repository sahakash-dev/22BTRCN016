import React from "react";
import { Grid, TextField, IconButton, Card, CardContent } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export default function UrlRow({ index, data, onChange, onRemove, disableRemove }) {
  return (
    <Card>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              label="Long URL"
              fullWidth
              value={data.url}
              onChange={(e) => onChange(index, "url", e.target.value)}
              placeholder="https://yoururl.com/very/long/path"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              label="Validity (minutes)"
              type="number"
              fullWidth
              value={data.validity}
              onChange={(e) => onChange(index, "validity", e.target.value)}
            />
          </Grid>
          <Grid item xs={5} md={2}>
            <TextField
              label="Custom Shortcode"
              fullWidth
              value={data.shortcode}
              onChange={(e) => onChange(index, "shortcode", e.target.value)}
            />
          </Grid>
          <Grid item xs={1} md={1}>
            <IconButton disabled={disableRemove} onClick={() => onRemove(index)}>
              <DeleteIcon />
            </IconButton>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
