import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function updateCalendar(input, change) {
  const [header, ...lines] = input.trimEnd().split(/\r?\n/);
  if (header !== 'HIDEAWAY_EVENTS_V1|OPRY' && header !== 'HIDEAWAY_EVENTS_V1|NO_OPRY') {
    throw new Error('The existing feed header is invalid.');
  }
  const rows = new Map();
  for (const line of lines) {
    const fields = line.split('|');
    if (fields.length !== 6 || !validId(fields[0]) || rows.has(fields[0])) {
      throw new Error('The existing feed contains an invalid or repeated event ID.');
    }
    rows.set(fields[0], line);
  }

  const { action, id } = change;
  let nextHeader = header;
  if (action === 'Show weekly Opry') nextHeader = 'HIDEAWAY_EVENTS_V1|OPRY';
  else if (action === 'Hide weekly Opry') nextHeader = 'HIDEAWAY_EVENTS_V1|NO_OPRY';
  else {
    if (!validId(id)) throw new Error('Use 1 to 24 lowercase letters, numbers, or hyphens for the event ID.');
    if (action === 'Delete') {
      if (!rows.delete(id)) throw new Error('That event ID does not exist. Check public/events.txt.');
    } else if (action === 'Add' || action === 'Edit') {
      if (rows.has(id) !== (action === 'Edit')) {
        throw new Error(action === 'Add' ? 'That ID already exists. Use Edit or choose another ID.' : 'That ID does not exist.');
      }
      const local = change.date + ' ' + change.time;
      if (!validEasternTime(change.date, change.time)) {
        throw new Error('Enter a valid Eastern date and 24-hour time. Times skipped by daylight saving are unavailable.');
      }
      const minutes = Number(change.duration);
      if (!/^\d+$/.test(change.duration) || minutes < 1 || minutes > 1440) {
        throw new Error('Enter a duration from 1 to 1440 minutes.');
      }
      rows.set(id, [id, local, minutes, plain(change.title, 100, 'name'),
        plain(change.location, 100, 'location'), plain(change.description, 700, 'description')].join('|'));
      if (rows.size > 64) throw new Error('The feed is full. Delete old event entries before adding more.');
    } else throw new Error('Choose Add, Edit, Delete, Show weekly Opry, or Hide weekly Opry.');
  }

  return [nextHeader, ...[...rows.values()].sort((a, b) => {
    const [, lhs] = a.split('|'); const [, rhs] = b.split('|');
    return lhs.localeCompare(rhs) || a.localeCompare(b);
  })].join('\n') + '\n';
}

function validId(value) {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,23}$/.test(value);
}

function plain(value, max, label) {
  const cleaned = (value ?? '').replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length > max || /[|<>\u0000-\u001f]/.test(cleaned)) {
    throw new Error('Enter a public ' + label + ' up to ' + max + ' characters, without |, <, or >.');
  }
  return cleaned;
}

function validEasternTime(date, time) {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return false;
  const wanted = date + ' ' + time;
  const fakeUtc = Date.parse(date + 'T' + time + ':00Z');
  if (!Number.isFinite(fakeUtc)) return false;
  const eastern = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  return [4, 5].some(hours => eastern.format(new Date(fakeUtc + hours * 3600000)) === wanted);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = new URL('./public/events.txt', import.meta.url);
  try {
    const updated = updateCalendar(await readFile(path, 'utf8'), {
      action: process.env.EVENT_ACTION, id: process.env.EVENT_ID, title: process.env.EVENT_TITLE,
      date: process.env.EVENT_DATE, time: process.env.EVENT_TIME, duration: process.env.EVENT_DURATION,
      location: process.env.EVENT_LOCATION, description: process.env.EVENT_DESCRIPTION,
    });
    await writeFile(path, updated, 'utf8');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
