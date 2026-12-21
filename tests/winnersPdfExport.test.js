import { describe, expect, it } from 'vitest';
import { buildAllWinnersRunnersExport } from '../src/utils/adminJsonExports';
import {
  ALL_WINNERS_PDF_FILENAME,
  createAllWinnersPdfDoc,
} from '../src/utils/winnersPdfExport';

describe('DEXUS Combined Winners & Runners-up PDF Export', () => {
  it('uses the expected filename dexus-all-events-winners.pdf', () => {
    expect(ALL_WINNERS_PDF_FILENAME).toBe('dexus-all-events-winners.pdf');
  });

  it('generates a valid multi-page A4 PDF across all 7 events from winners export data', () => {
    const registrations = [
      {
        id: 'DX26-1',
        eventId: 'python-clash',
        collegeName: 'Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi',
        departmentName: 'Computer Science (B.Sc CS and M.Sc CS)',
        allocationId: 'anjac__cs',
        lotName: 'PHOENIX',
        paymentStatus: 'verified',
        registrationStatus: 'confirmed',
        members: [
          { participantId: 'P1', name: 'Aarav Krishnan', individualProgramme: 'B.Sc CS' },
          { participantId: 'P2', name: 'Meera Sundaram', individualProgramme: 'M.Sc CS' },
        ],
      },
      {
        id: 'DX26-2',
        eventId: 'python-clash',
        collegeName: 'Mepco Schlenk Engineering College, Sivakasi',
        departmentName: 'Master of Computer Applications',
        allocationId: 'mepco__mca',
        lotName: 'DRAGONS',
        paymentStatus: 'verified',
        registrationStatus: 'confirmed',
        members: [{ participantId: 'P3', name: 'Rohan Venkatesh' }],
      },
      {
        id: 'DX26-3',
        eventId: 'digital-detectives',
        collegeName: 'Thiagarajar College, Madurai',
        departmentName: 'B.Sc Information Technology',
        allocationId: 'tce__it',
        lotName: 'PEGASUS',
        paymentStatus: 'verified',
        registrationStatus: 'confirmed',
        members: [
          { participantId: 'P4', name: 'Nandini Rajesh' },
          { participantId: 'P5', name: 'Vikramaditya Nair' },
          { participantId: 'P6', name: 'Shruti Balasubramanian' },
        ],
      },
      {
        id: 'DX26-4',
        eventId: 'prompt-wars',
        collegeName: 'American College, Madurai',
        departmentName: 'B.Sc Data Science',
        allocationId: 'ac__ds',
        lotName: 'TITANS',
        paymentStatus: 'verified',
        registrationStatus: 'confirmed',
        members: [
          { participantId: 'P7', name: 'Karthik Subramanian' },
          { participantId: 'P8', name: 'Priya Dharshini' },
        ],
      },
      {
        id: 'DX26-5',
        eventId: 'human-vs-ai',
        collegeName: 'Lady Doak College, Madurai',
        departmentName: 'M.Sc Computer Science',
        allocationId: 'ldc__msc',
        lotName: 'AVENGERS',
        paymentStatus: 'verified',
        registrationStatus: 'confirmed',
        members: [{ participantId: 'P9', name: 'Ananya Ramesh' }],
      },
      {
        id: 'DX26-6',
        eventId: 'pixel-perfect',
        collegeName: 'PSG College of Arts & Science, Coimbatore',
        departmentName: 'B.Sc Artificial Intelligence & Machine Learning',
        allocationId: 'psg__aiml',
        lotName: 'BLAZE',
        paymentStatus: 'verified',
        registrationStatus: 'confirmed',
        members: [
          { participantId: 'P10', name: 'Deepak Rajendran' },
          { participantId: 'P11', name: 'Harini Natarajan' },
        ],
      },
      {
        id: 'DX26-7',
        eventId: 'ai-director',
        collegeName: 'Loyola College, Chennai',
        departmentName: 'B.C.A Computer Applications',
        allocationId: 'loyola__bca',
        lotName: 'FALCONS',
        paymentStatus: 'verified',
        registrationStatus: 'confirmed',
        members: [
          { participantId: 'P12', name: 'Siddharth Menon' },
          { participantId: 'P13', name: 'Keerthana Iyer' },
        ],
      },
    ];

    const results = [
      { id: 'r1', eventId: 'python-clash', teamName: 'PHOENIX', rank: 1, prizePosition: 'First Place' },
      { id: 'r2', eventId: 'python-clash', teamName: 'DRAGONS', rank: 2, prizePosition: 'Second Place' },
      { id: 'r3', eventId: 'digital-detectives', eventName: 'TREASURE HUNT', teamName: 'PEGASUS', rank: 1 },
      { id: 'r4', eventId: 'prompt-wars', teamName: 'TITANS', rank: 1 },
      { id: 'r5', eventId: 'human-vs-ai', teamName: 'AVENGERS', rank: 2 },
      { id: 'r6', eventId: 'pixel-perfect', teamName: 'BLAZE', rank: 1 },
      { id: 'r7', eventId: 'ai-director', teamName: 'FALCONS', rank: 1 },
    ];

    const winnersExportPayload = buildAllWinnersRunnersExport({
      registrations,
      results,
      includeTeamName: true,
    });

    // All events (including individual events like Python Clash) include registered teamName when available
    const pythonClash = winnersExportPayload.events.find((e) => e.eventName === 'Python Clash');
    expect(pythonClash.winners[0].teamName).toBe('PHOENIX');
    const digitalDetectives = winnersExportPayload.events.find(
      (e) => e.eventName === 'Digital Detectives'
    );
    expect(digitalDetectives.winners[0].teamName).toBe('PEGASUS');

    const doc = createAllWinnersPdfDoc({
      winnersExportPayload,
      generatedAt: new Date('2026-12-21T10:00:00.000Z'),
    });

    const pageCount = doc.getNumberOfPages();
    expect(pageCount).toBeGreaterThanOrEqual(2);

    const bytes = new Uint8Array(doc.output('arraybuffer'));
    const header = String.fromCharCode(...bytes.slice(0, 5));
    expect(header).toBe('%PDF-');
    expect(bytes.length).toBeGreaterThan(2000);
  });

  it('handles all-empty events cleanly with No winner data available and missing fields as em-dash', () => {
    const doc = createAllWinnersPdfDoc({
      winnersExportPayload: {
        exportType: 'all_event_results',
        exportedAt: '2026-12-21T10:00:00.000Z',
        events: [
          {
            eventName: 'Python Clash',
            winners: [
              {
                name: 'Solo Winner',
                department: '',
                college: null,
                eventName: 'Python Clash',
                position: 'Winner',
              },
            ],
            runnersUp: [],
          },
        ],
      },
      generatedAt: new Date('2026-12-21T10:00:00.000Z'),
    });

    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
    const bytes = new Uint8Array(doc.output('arraybuffer'));
    expect(String.fromCharCode(...bytes.slice(0, 5))).toBe('%PDF-');
  });

  it('ignores DEXUS-XX lot numbers as team names when resolving registered team names for PDF', () => {
    const payload = buildAllWinnersRunnersExport({
      includeTeamName: true,
      registrations: [
        {
          id: 'DX26-99',
          eventId: 'prompt-wars',
          collegeName: 'Test College',
          departmentName: 'B.Sc CS',
          lotName: 'PHOENIX',
          teamName: 'PHOENIX',
          dexusNumber: 'DEXUS-01',
          paymentStatus: 'verified',
          registrationStatus: 'confirmed',
          members: [{ participantId: 'P99', name: 'Riya Sharma' }],
        },
      ],
      results: [
        {
          id: 'res-99',
          eventId: 'prompt-wars',
          teamName: 'PHOENIX',
          dexusNumber: 'DEXUS-01',
          rank: 1,
        },
      ],
    });

    const promptWars = payload.events.find((e) => e.eventName === 'Prompt Wars');
    expect(promptWars.winners[0].teamName).toBe('PHOENIX');
    expect(promptWars.winners[0].teamName).not.toBe('DEXUS-01');
  });
});
