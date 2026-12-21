import { describe, expect, it } from 'vitest';
import {
  OFFICIAL_EXPORT_EVENTS,
  buildAllParticipantsExport,
  buildAllWinnersRunnersExport,
  resolveOfficialExportEvent,
} from '../src/utils/adminJsonExports';

describe('DEXUS Admin Data Exports (JSON)', () => {
  it('supports all 7 official events and maps Treasure Hunt to Digital Detectives', () => {
    expect(OFFICIAL_EXPORT_EVENTS.map((e) => e.name)).toEqual([
      'Python Clash',
      'Digital Detectives',
      'Innovator Auction',
      'Prompt Wars',
      'Human vs AI',
      'Pixel Perfect',
      'AI Director',
    ]);

    expect(resolveOfficialExportEvent('digital-detectives', 'TREASURE HUNT')?.name).toBe(
      'Digital Detectives'
    );
    expect(resolveOfficialExportEvent('', 'Treasure Hunt')?.name).toBe('Digital Detectives');
    expect(resolveOfficialExportEvent('prompt-wars', 'PROMPT WARS')?.name).toBe('Prompt Wars');
  });

  it('builds all_participants JSON grouped by College -> Department -> Students without merging identical names', () => {
    const result = buildAllParticipantsExport({
      exportedAt: '2026-12-21T10:00:00.000Z',
      students: [
        { id: 'PRT-1', participantId: 'PRT-1', name: 'Arun Kumar' },
        { id: 'PRT-2', participantId: 'PRT-2', name: 'Arun Kumar' },
        { id: 'PRT-3', participantId: 'PRT-3', name: 'Divya S' },
      ],
      registrations: [
        {
          id: 'DX26-001',
          eventId: 'python-clash',
          eventName: 'PYTHON CLASH',
          collegeId: 'college-a',
          collegeName: 'College A',
          departmentId: 'cs',
          departmentName: 'Computer Science',
          paymentStatus: 'verified',
          registrationStatus: 'confirmed',
          members: [
            { participantId: 'PRT-1', name: 'Old Arun' },
            { participantId: 'PRT-2', name: 'Arun Kumar' },
          ],
        },
        {
          id: 'DX26-002',
          eventId: 'digital-detectives',
          eventName: 'TREASURE HUNT',
          collegeId: 'college-a',
          collegeName: '  college a ',
          departmentId: 'it',
          departmentName: 'Information Technology',
          paymentStatus: 'pending',
          registrationStatus: 'pending',
          members: [{ participantId: 'PRT-3', name: 'Divya S' }],
        },
        {
          id: 'DX26-003',
          eventId: 'prompt-wars',
          eventName: 'PROMPT WARS',
          collegeId: 'college-a',
          collegeName: 'College A',
          departmentId: 'cs',
          departmentName: 'Computer Science',
          paymentStatus: 'verified',
          registrationStatus: 'confirmed',
          members: [{ participantId: 'PRT-1', name: 'Arun Kumar' }],
        },
        {
          id: 'DX26-004',
          eventId: 'ai-director',
          eventName: 'AI DIRECTOR',
          collegeId: 'college-b',
          collegeName: 'College B',
          departmentId: 'ca',
          departmentName: 'Computer Applications',
          paymentStatus: 'rejected',
          registrationStatus: 'cancelled',
          members: [{ participantId: 'PRT-9', name: 'Cancelled User' }],
        },
      ],
    });

    expect(result.exportType).toBe('all_participants');
    expect(result.exportedAt).toBe('2026-12-21T10:00:00.000Z');
    expect(result.colleges).toHaveLength(1);
    expect(result.colleges[0].college).toBe('College A');
    expect(result.colleges[0].departments).toHaveLength(2);

    const csDept = result.colleges[0].departments.find(
      (d) => d.department === 'Computer Science'
    );
    expect(csDept.students).toEqual([
      { name: 'Arun Kumar', eventName: 'Python Clash' },
      { name: 'Arun Kumar', eventName: 'Python Clash' },
      { name: 'Arun Kumar', eventName: 'Prompt Wars' },
    ]);

    const itDept = result.colleges[0].departments.find(
      (d) => d.department === 'Information Technology'
    );
    expect(itDept.students).toEqual([
      { name: 'Divya S', eventName: 'Digital Detectives' },
    ]);
  });

  it('builds all_event_results JSON across all 7 events, expanding team members and deduplicating results', () => {
    const result = buildAllWinnersRunnersExport({
      exportedAt: '2026-12-21T10:00:00.000Z',
      lotAllocations: [
        {
          allocationId: 'college-a__cs',
          collegeName: 'College A',
          departmentName: 'Computer Science',
          lotName: 'PHOENIX',
        },
        {
          allocationId: 'college-b__it',
          collegeName: 'College B',
          departmentName: 'Information Technology',
          lotName: 'DRAGONS',
        },
      ],
      registrations: [
        {
          id: 'DX26-R1',
          eventId: 'digital-detectives',
          collegeName: 'College A',
          departmentName: 'Computer Science',
          allocationId: 'college-a__cs',
          lotName: 'PHOENIX',
          paymentStatus: 'verified',
          registrationStatus: 'confirmed',
          members: [
            { participantId: 'P1', name: 'Student 1' },
            { participantId: 'P2', name: 'Student 2' },
          ],
        },
        {
          id: 'DX26-R2',
          eventId: 'digital-detectives',
          collegeName: 'College B',
          departmentName: 'Information Technology',
          allocationId: 'college-b__it',
          lotName: 'DRAGONS',
          paymentStatus: 'verified',
          registrationStatus: 'confirmed',
          members: [{ participantId: 'P3', name: 'Student 3' }],
        },
      ],
      results: [
        {
          id: 'res-1',
          eventId: 'digital-detectives',
          eventName: 'TREASURE HUNT',
          teamName: 'PHOENIX',
          rank: 1,
          prizePosition: 'First Place',
        },
        // Duplicate fetch record for same team/event should be deduplicated
        {
          id: 'res-1-dup',
          eventId: 'digital-detectives',
          eventName: 'Digital Detectives',
          teamName: 'PHOENIX',
          rank: 1,
        },
        {
          id: 'res-2',
          eventId: 'digital-detectives',
          eventName: 'Digital Detectives',
          teamName: 'DRAGONS',
          rank: 2,
          prizePosition: 'Second Place',
        },
      ],
    });

    expect(result.exportType).toBe('all_event_results');
    expect(result.events).toHaveLength(7);
    expect(result.events.map((e) => e.eventName)).toEqual([
      'Python Clash',
      'Digital Detectives',
      'Innovator Auction',
      'Prompt Wars',
      'Human vs AI',
      'Pixel Perfect',
      'AI Director',
    ]);

    const dd = result.events.find((e) => e.eventName === 'Digital Detectives');
    expect(dd.winners).toEqual([
      {
        name: 'Student 1',
        department: 'Computer Science',
        college: 'College A',
        eventName: 'Digital Detectives',
        position: 'Winner',
      },
      {
        name: 'Student 2',
        department: 'Computer Science',
        college: 'College A',
        eventName: 'Digital Detectives',
        position: 'Winner',
      },
    ]);
    expect(dd.runnersUp).toEqual([
      {
        name: 'Student 3',
        department: 'Information Technology',
        college: 'College B',
        eventName: 'Digital Detectives',
        position: 'Runner-up',
      },
    ]);

    const pythonClash = result.events.find((e) => e.eventName === 'Python Clash');
    expect(pythonClash.winners).toEqual([]);
    expect(pythonClash.runnersUp).toEqual([]);
  });
});
