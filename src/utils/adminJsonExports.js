import { isActiveRegistration } from './adminParticipants';
import {
  buildRegisteredTeamsDirectory,
  deduplicateEventResults,
  normalizeEventResult,
  normalizeEventSummary,
  normalizeTeamName,
} from './resultsData';

/**
 * Official 7 DEXUS events in required export order.
 * "Digital Detectives" is always the official event name ("Treasure Hunt" is an alternate name only).
 */
export const OFFICIAL_EXPORT_EVENTS = [
  { id: 'python-clash', name: 'Python Clash', teamBased: false },
  { id: 'digital-detectives', name: 'Digital Detectives', teamBased: true },
  { id: 'innovator-auction', name: 'Innovator Auction', teamBased: true },
  { id: 'prompt-wars', name: 'Prompt Wars', teamBased: true },
  { id: 'human-vs-ai', name: 'Human vs AI', teamBased: true },
  { id: 'pixel-perfect', name: 'Pixel Perfect', teamBased: true },
  { id: 'ai-director', name: 'AI Director', teamBased: false },
];

const OFFICIAL_EVENT_BY_ID = new Map(OFFICIAL_EXPORT_EVENTS.map((ev) => [ev.id, ev]));

function slugifyEvent(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Resolves any eventId or eventName (including legacy "Treasure Hunt" alias)
 * to one of the 7 official DEXUS events. Returns null if not one of the 7 events.
 */
export function resolveOfficialExportEvent(rawEventId = '', rawEventName = '') {
  const idClean = String(rawEventId || '').trim();
  if (idClean && OFFICIAL_EVENT_BY_ID.has(idClean)) {
    return OFFICIAL_EVENT_BY_ID.get(idClean);
  }

  const idSlug = slugifyEvent(idClean);
  if (idSlug && OFFICIAL_EVENT_BY_ID.has(idSlug)) {
    return OFFICIAL_EVENT_BY_ID.get(idSlug);
  }
  if (idSlug === 'treasure-hunt') {
    return OFFICIAL_EVENT_BY_ID.get('digital-detectives');
  }

  const nameSlug = slugifyEvent(rawEventName);
  if (nameSlug === 'treasure-hunt') {
    return OFFICIAL_EVENT_BY_ID.get('digital-detectives');
  }
  if (nameSlug && OFFICIAL_EVENT_BY_ID.has(nameSlug)) {
    return OFFICIAL_EVENT_BY_ID.get(nameSlug);
  }

  for (const ev of OFFICIAL_EXPORT_EVENTS) {
    if (slugifyEvent(ev.name) === nameSlug && nameSlug) {
      return ev;
    }
  }

  return null;
}

function normalizeGroupKey(value = '') {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function cleanDisplayText(value = '', fallback = '') {
  if (value === null || value === undefined) return fallback;
  const cleaned = String(value).trim().replace(/\s+/g, ' ');
  if (!cleaned || cleaned.toLowerCase() === 'null' || cleaned.toLowerCase() === 'undefined') {
    return fallback;
  }
  return cleaned;
}

/**
 * Export Option One: All Registered Participants grouped by College -> Department -> Students.
 * Strictly read-only, preserves identical-name students and multi-event registrations.
 */
export function buildAllParticipantsExport({
  registrations = [],
  students = [],
  colleges = [],
  departments = [],
  exportedAt = new Date().toISOString(),
} = {}) {
  const studentById = new Map();
  (Array.isArray(students) ? students : []).forEach((stu) => {
    if (!stu) return;
    const pid = cleanDisplayText(stu.participantId || stu.id);
    if (pid) studentById.set(pid, stu);
    if (stu.id && !studentById.has(stu.id)) studentById.set(stu.id, stu);
  });

  const collegeNameById = new Map();
  (Array.isArray(colleges) ? colleges : []).forEach((col) => {
    if (!col || !col.id) return;
    const name = cleanDisplayText(col.name);
    if (name) collegeNameById.set(col.id, name);
  });

  const deptNameById = new Map();
  (Array.isArray(departments) ? departments : []).forEach((dept) => {
    if (!dept || !dept.id) return;
    const name = cleanDisplayText(dept.name);
    if (name) deptNameById.set(dept.id, name);
  });

  const collegeGroups = new Map();

  (Array.isArray(registrations) ? registrations : []).forEach((reg) => {
    if (!isActiveRegistration(reg)) return;

    const officialEvent = resolveOfficialExportEvent(reg.eventId, reg.eventName);
    if (!officialEvent) return;

    const rawCollegeName = cleanDisplayText(
      reg.collegeName || (reg.collegeId ? collegeNameById.get(reg.collegeId) : ''),
      'Unspecified College'
    );
    const collegeKey =
      cleanDisplayText(reg.collegeId) || normalizeGroupKey(rawCollegeName) || 'unspecified-college';

    if (!collegeGroups.has(collegeKey)) {
      collegeGroups.set(collegeKey, {
        college: rawCollegeName,
        departments: new Map(),
      });
    }
    const collegeBucket = collegeGroups.get(collegeKey);

    const rawDeptName = cleanDisplayText(
      reg.departmentName ||
        reg.department ||
        (reg.departmentId ? deptNameById.get(reg.departmentId) : ''),
      'Unspecified Department'
    );
    const deptKey =
      cleanDisplayText(reg.departmentId) || normalizeGroupKey(rawDeptName) || 'unspecified-department';

    if (!collegeBucket.departments.has(deptKey)) {
      collegeBucket.departments.set(deptKey, {
        department: rawDeptName,
        students: [],
      });
    }
    const deptBucket = collegeBucket.departments.get(deptKey);

    const members =
      Array.isArray(reg.members) && reg.members.length > 0
        ? reg.members
        : reg.participantName || reg.userName
          ? [{ name: reg.participantName || reg.userName }]
          : [];

    members.forEach((member) => {
      const pid = cleanDisplayText(member?.participantId);
      const linkedStudent = pid ? studentById.get(pid) : null;
      const studentName = cleanDisplayText(
        linkedStudent?.name || member?.name || member?.studentName || member?.fullName
      );
      if (!studentName) return;

      deptBucket.students.push({
        name: studentName,
        eventName: officialEvent.name,
      });
    });
  });

  const formattedColleges = Array.from(collegeGroups.values())
    .sort((a, b) => a.college.localeCompare(b.college))
    .map((col) => ({
      college: col.college,
      departments: Array.from(col.departments.values())
        .sort((a, b) => a.department.localeCompare(b.department))
        .map((dept) => ({
          department: dept.department,
          students: dept.students,
        })),
    }));

  return {
    exportType: 'all_participants',
    exportedAt,
    colleges: formattedColleges,
  };
}

function isWinnerResult(item) {
  if (!item) return false;
  if (item.isFirstPlace) return true;
  const prize = cleanDisplayText(item.prizePosition).toLowerCase();
  return /\bwinner\b/.test(prize) && !/runner/.test(prize);
}

function isRunnerUpResult(item) {
  if (!item || isWinnerResult(item)) return false;
  if (item.isSecondPlace) return true;
  const prize = cleanDisplayText(item.prizePosition).toLowerCase();
  return /runner/.test(prize);
}

/**
 * Export Option Two: All Event Winners and Runners-up across all 7 official events.
 * Strictly read-only, preserves individual student records without confusing team names for student names.
 */
export function buildAllWinnersRunnersExport({
  summaries = [],
  results = [],
  registrations = [],
  lotAllocations = [],
  students = [],
  includeTeamName = false,
  exportedAt = new Date().toISOString(),
} = {}) {
  const officialEventNameMap = new Map(OFFICIAL_EXPORT_EVENTS.map((ev) => [ev.id, ev.name]));

  const studentById = new Map();
  (Array.isArray(students) ? students : []).forEach((stu) => {
    if (!stu) return;
    const pid = cleanDisplayText(stu.participantId || stu.id);
    if (pid) studentById.set(pid, stu);
    if (stu.id && !studentById.has(stu.id)) studentById.set(stu.id, stu);
  });

  const registeredDirectory = buildRegisteredTeamsDirectory(registrations, lotAllocations);

  // Index active registrations by (officialEventId, normalizedTeamName) and by teamKey
  const regsByEventAndTeam = new Map();
  const regsByTeamKey = new Map();
  (Array.isArray(registrations) ? registrations : []).forEach((reg) => {
    if (!isActiveRegistration(reg)) return;
    const officialEv = resolveOfficialExportEvent(reg.eventId, reg.eventName);
    const normTeam = normalizeTeamName(reg.lotName || reg.teamName);
    if (officialEv && normTeam) {
      const k = `${officialEv.id}::${normTeam}`;
      if (!regsByEventAndTeam.has(k)) regsByEventAndTeam.set(k, reg);
    }
    const tKey = cleanDisplayText(reg.allocationId || reg.teamKey);
    if (officialEv && tKey) {
      const tk = `${officialEv.id}::${tKey}`;
      if (!regsByTeamKey.has(tk)) regsByTeamKey.set(tk, reg);
    }
  });

  const normalizedResultsRaw = (Array.isArray(results) ? results : [])
    .map((doc) => {
      const norm = normalizeEventResult(doc, officialEventNameMap);
      if (!norm) return null;
      const officialEv = resolveOfficialExportEvent(norm.eventId, norm.eventName);
      if (!officialEv) return null;
      return {
        ...norm,
        eventId: officialEv.id,
        eventName: officialEv.name,
        _rawDoc: doc,
      };
    })
    .filter(Boolean);

  const deduplicatedResults = deduplicateEventResults(normalizedResultsRaw);

  const normalizedSummaries = (Array.isArray(summaries) ? summaries : [])
    .map((doc) => {
      const norm = normalizeEventSummary(doc, officialEventNameMap);
      if (!norm) return null;
      const officialEv = resolveOfficialExportEvent(norm.eventId, norm.eventName);
      if (!officialEv) return null;
      return {
        ...norm,
        eventId: officialEv.id,
        eventName: officialEv.name,
      };
    })
    .filter(Boolean);

  const summaryByEventId = new Map();
  normalizedSummaries.forEach((s) => {
    if (!summaryByEventId.has(s.eventId)) summaryByEventId.set(s.eventId, s);
  });

  const sanitizeTeamNameValue = (rawValue) => {
    const cleaned = cleanDisplayText(rawValue);
    if (!cleaned) return '';
    if (/^unnamed team$/i.test(cleaned)) return '';
    // Never use DEXUS lot numbers (e.g., DEXUS-01) as team names
    if (/^DEXUS-\d+$/i.test(cleaned)) return '';
    return cleaned;
  };

  const resolveTeamNameForEvent = (officialEvent, candidates = []) => {
    if (!officialEvent?.teamBased) return '';
    for (const candidate of candidates) {
      const valid = sanitizeTeamNameValue(candidate);
      if (valid) return valid;
    }
    return '';
  };

  const resolveEntriesForAward = (resultItem, officialEvent, positionLabel) => {
    const regMatch = resultItem.normalizedTeamName
      ? registeredDirectory.get(resultItem.normalizedTeamName)
      : null;
    const matchedReg =
      (resultItem.normalizedTeamName
        ? regsByEventAndTeam.get(`${officialEvent.id}::${resultItem.normalizedTeamName}`)
        : null) ||
      (resultItem.teamKey ? regsByTeamKey.get(`${officialEvent.id}::${resultItem.teamKey}`) : null);

    const college = cleanDisplayText(
      resultItem.collegeName || matchedReg?.collegeName || regMatch?.collegeName
    );
    const department = cleanDisplayText(
      resultItem.department ||
        matchedReg?.departmentName ||
        matchedReg?.department ||
        regMatch?.department
    );

    const resolvedTeamName = includeTeamName
      ? resolveTeamNameForEvent(officialEvent, [
          matchedReg?.teamName,
          matchedReg?.lotName,
          regMatch?.teamName,
          resultItem.teamName,
        ])
      : '';

    const rawMembers =
      Array.isArray(resultItem.members) && resultItem.members.length > 0
        ? resultItem.members
        : Array.isArray(matchedReg?.members) && matchedReg.members.length > 0
          ? matchedReg.members
          : [];

    if (rawMembers.length > 0) {
      return rawMembers
        .map((m) => {
          const pid = cleanDisplayText(m?.participantId);
          const linkedStu = pid ? studentById.get(pid) : null;
          const name = cleanDisplayText(linkedStu?.name || m?.name || m?.studentName || m?.fullName);
          if (!name) return null;
          const memberDept = cleanDisplayText(
            linkedStu?.individualProgramme ||
              linkedStu?.programme ||
              m?.individualProgramme ||
              m?.programme ||
              department
          );
          return {
            name,
            department: memberDept,
            college,
            eventName: officialEvent.name,
            position: positionLabel,
            ...(includeTeamName ? { teamName: resolvedTeamName } : {}),
          };
        })
        .filter(Boolean);
    }

    // Fallback only if explicit studentName/participantName exists (never use teamName as student name)
    const explicitStudentName = cleanDisplayText(
      resultItem._rawDoc?.studentName || resultItem._rawDoc?.participantName
    );
    if (explicitStudentName) {
      return [
        {
          name: explicitStudentName,
          department,
          college,
          eventName: officialEvent.name,
          position: positionLabel,
          ...(includeTeamName ? { teamName: resolvedTeamName } : {}),
        },
      ];
    }

    return [];
  };

  const resolveEntriesFromSummaryTeam = (teamName, officialEvent, positionLabel) => {
    const normTeam = normalizeTeamName(teamName);
    if (!normTeam) return [];
    const matchedReg = regsByEventAndTeam.get(`${officialEvent.id}::${normTeam}`);
    if (!matchedReg) return [];
    const regMatch = registeredDirectory.get(normTeam);
    const college = cleanDisplayText(matchedReg.collegeName || regMatch?.collegeName);
    const department = cleanDisplayText(
      matchedReg.departmentName || matchedReg.department || regMatch?.department
    );
    const resolvedTeamName = includeTeamName
      ? resolveTeamNameForEvent(officialEvent, [
          matchedReg.teamName,
          matchedReg.lotName,
          regMatch?.teamName,
          teamName,
        ])
      : '';
    const members = Array.isArray(matchedReg.members) ? matchedReg.members : [];
    return members
      .map((m) => {
        const pid = cleanDisplayText(m?.participantId);
        const linkedStu = pid ? studentById.get(pid) : null;
        const name = cleanDisplayText(linkedStu?.name || m?.name);
        if (!name) return null;
        const memberDept = cleanDisplayText(
          linkedStu?.individualProgramme ||
            linkedStu?.programme ||
            m?.individualProgramme ||
            m?.programme ||
            department
        );
        return {
          name,
          department: memberDept,
          college,
          eventName: officialEvent.name,
          position: positionLabel,
          ...(includeTeamName ? { teamName: resolvedTeamName } : {}),
        };
      })
      .filter(Boolean);
  };

  const events = OFFICIAL_EXPORT_EVENTS.map((officialEvent) => {
    const evResults = deduplicatedResults.filter((r) => r.eventId === officialEvent.id);
    const summary = summaryByEventId.get(officialEvent.id) || null;

    const winnerResults = evResults.filter(isWinnerResult);
    const runnerResults = evResults.filter(isRunnerUpResult);

    let winners = winnerResults.flatMap((r) =>
      resolveEntriesForAward(r, officialEvent, 'Winner')
    );
    let runnersUp = runnerResults.flatMap((r) =>
      resolveEntriesForAward(r, officialEvent, 'Runner-up')
    );

    if (winners.length === 0 && summary?.firstPlaceWinner) {
      winners = resolveEntriesFromSummaryTeam(summary.firstPlaceWinner, officialEvent, 'Winner');
    }
    if (runnersUp.length === 0 && summary?.secondPlaceWinner) {
      runnersUp = resolveEntriesFromSummaryTeam(
        summary.secondPlaceWinner,
        officialEvent,
        'Runner-up'
      );
    }

    return {
      eventName: officialEvent.name,
      winners,
      runnersUp,
    };
  });

  return {
    exportType: 'all_event_results',
    exportedAt,
    events,
  };
}

/**
 * Triggers a UTF-8 JSON file download in the browser and revokes the temporary Blob URL.
 */
export function downloadJsonFile(payload, filename) {
  if (!payload) return;
  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
