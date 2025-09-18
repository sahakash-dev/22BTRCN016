import React, { useState } from "react";
import { Grid, Button, Typography, Box } from "@mui/material";
import UrlRow from "../components/UrlRow";
import ResultsList from "../components/ResultsList";
import { createShortUrl, getAllShortUrls } from "../services/api";
import { logResponse, logError } from "../utils/logger";

const defaultEntry = { url: "", validity: 30, shortcode: "" };

export default function ShortenerPage() {
  const [rows, setRows] = useState([{ ...defaultEntry }]);
  const [results, setResults] = useState([]);
  const [loadingIndexes, setLoadingIndexes] = useState({});

  function handleChange(index, field, value) {
    const copy = [...rows];
    if (field === "validity") {
      copy[index][field] = value === "" ? "" : Number(value);
    } else {
      copy[index][field] = value;
    }
    setRows(copy);
  }

  function addRow() {
    if (rows.length >= 5) return;
    setRows([...rows, { ...defaultEntry }]);
  }

  function removeRow(index) {
    if (rows.length === 1) return;
    const copy = [...rows];
    copy.splice(index, 1);
    setRows(copy);
  }

  function validUrlFormat(url) {
    try {
      const u = new URL(url);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }

  const [globalLoading, setGlobalLoading] = useState(false);

  async function handleSubmit() {
    const out = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.url || !validUrlFormat(r.url)) {
        logError({ message: "Invalid URL client-side", url: r.url, index: i, timestamp: new Date().toISOString() });
        alert(`Row ${i + 1}: Invalid URL format`);
        return;
      }
      if (r.validity !== "" && (!Number.isInteger(Number(r.validity)) || Number(r.validity) <= 0)) {
        logError({ message: "Invalid validity", validity: r.validity, index: i });
        alert(`Row ${i + 1}: Validity must be a positive integer`);
        return;
      }
    }

    setGlobalLoading(true);
    for (let i = 0; i < rows.length; i++) {
      const payload = {
        url: /^https?:\/\//i.test(rows[i].url) ? rows[i].url : `https://${rows[i].url}`,
        validity: rows[i].validity === "" ? undefined : Number(rows[i].validity),
        shortcode: rows[i].shortcode === "" ? undefined : rows[i].shortcode
      };

      try {
        setLoadingIndexes((s) => ({ ...s, [i]: true }));
        const res = await createShortUrl(payload);
        out.push(res.data);
        logResponse({ message: "Short URL created", shortcode: (res.data.shortLink || "").split("/").pop(), timestamp: new Date().toISOString() });
      } catch (err) {
        const msg = err?.response?.data?.message || err?.message || "Unknown error";
        logError({ message: "Create short URL failed", error: msg, payload });
        alert(`Failed to create for row ${i + 1}: ${msg}`);
      } finally {
        setLoadingIndexes((s) => ({ ...s, [i]: false }));
      }
    }
    try {
      const listRes = await getAllShortUrls();
      setResults(listRes.data || out);
    } catch (err) {
      setResults(out);
    } finally {
      setGlobalLoading(false);
    }
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>URL Shortener</Typography>
      <Typography variant="body2" gutterBottom>
        You can provide up to 5 URLs concurrently. For each: long URL (required), optional validity in minutes (defaults to 30 on server), optional custom shortcode.
      </Typography>

      <Grid container spacing={2}>
        {rows.map((r, idx) => (
          <Grid item xs={12} key={idx}>
            <UrlRow index={idx} data={r} onChange={handleChange} onRemove={removeRow} disableRemove={rows.length === 1} />
          </Grid>
        ))}

        <Grid item xs={12}>
          <Button variant="outlined" onClick={addRow} disabled={rows.length >= 5}>Add another</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ ml: 2 }}>Shorten URLs</Button>
        </Grid>

        <Grid item xs={12}>
          <ResultsList results={results} />
        </Grid>
      </Grid>
    </Box>
  );
}
