
const KEY = "app_logs_v1";

export function initLogger() {
  if (!localStorage.getItem(KEY)) {
    localStorage.setItem(KEY, JSON.stringify([]));
  }
}

function pushLog(level, payload) {
  try {
    const arr = JSON.parse(localStorage.getItem(KEY) || "[]");
    arr.push({ level, ...payload });
    if (arr.length > 1000) arr.splice(0, arr.length - 1000);
    localStorage.setItem(KEY, JSON.stringify(arr));
  } catch (e) {

  }
}

export function logRequest(payload) {
  pushLog("REQUEST", payload);
}

export function logResponse(payload) {
  pushLog("RESPONSE", payload);
}

export function logError(payload) {
  pushLog("ERROR", payload);
}

export function readLogs() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function clearLogs() {
  localStorage.setItem(KEY, JSON.stringify([]));
}
