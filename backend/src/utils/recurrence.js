/**
 * Utility to expand recurring events into concrete occurrences
 * within a given date range.
 */

const { addDays, addWeeks, addMonths, parseISO, isAfter, isBefore, isEqual } = require('date-fns');

/**
 * Generates all occurrences of a recurring event within [rangeStart, rangeEnd].
 * Returns an array of synthetic event objects (each with a unique occurrence id).
 *
 * @param {Object} event - The base event row from the database
 * @param {Date} rangeStart - Start of the query range (UTC)
 * @param {Date} rangeEnd   - End of the query range (UTC)
 * @returns {Object[]} Array of event occurrences
 */
function expandRecurringEvent(event, rangeStart, rangeEnd) {
  if (event.recurrence === 'none') {
    const start = parseISO(event.start_time);
    const end = parseISO(event.end_time);
    // Return the event only if it overlaps with the range
    if (isAfter(end, rangeStart) && isBefore(start, rangeEnd)) {
      return [event];
    }
    return [];
  }

  const occurrences = [];
  const duration = parseISO(event.end_time) - parseISO(event.start_time); // ms
  const recurrenceEnd = event.recurrence_end_date
    ? parseISO(event.recurrence_end_date)
    : addMonths(rangeEnd, 12); // default safety limit

  let current = parseISO(event.start_time);
  let index = 0;
  const MAX_OCCURRENCES = 500; // safety cap

  while (
    (isBefore(current, rangeEnd) || isEqual(current, rangeEnd)) &&
    (isBefore(current, recurrenceEnd) || isEqual(current, recurrenceEnd)) &&
    index < MAX_OCCURRENCES
  ) {
    const occurrenceEnd = new Date(current.getTime() + duration);

    if (isAfter(occurrenceEnd, rangeStart)) {
      occurrences.push({
        ...event,
        id: index === 0 ? event.id : `${event.id}_occ_${index}`,
        start_time: current.toISOString(),
        end_time: occurrenceEnd.toISOString(),
        is_occurrence: index > 0,
        original_id: event.id,
      });
    }

    // Advance by recurrence interval
    switch (event.recurrence) {
      case 'daily':
        current = addDays(current, 1);
        break;
      case 'weekly':
        current = addWeeks(current, 1);
        break;
      case 'monthly':
        current = addMonths(current, 1);
        break;
      default:
        return occurrences;
    }
    index++;
  }

  return occurrences;
}

module.exports = { expandRecurringEvent };
