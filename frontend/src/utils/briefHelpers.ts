import { jsPDF } from 'jspdf';
import type {
  AnalysisResult,
  ChecklistItem,
  EditableBrief,
  EditableQuestion,
} from '../types/brief';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createInitialBrief(analysis: AnalysisResult): EditableBrief {
  const confirmedDeliverables = analysis.deliverables.map((d) => d.title);
  const confirmedFeatures = analysis.confirmedRequirements.map(
    (r) => `${r.title}: ${r.description}`
  );
  const confirmedObjectives =
    analysis.confirmedObjectives.length > 0
      ? analysis.confirmedObjectives
      : analysis.confirmedRequirements.slice(0, 3).map((r) => r.title);

  return {
    projectTitle: analysis.projectTitle || 'Untitled Project Brief',
    projectOverview: analysis.projectOverview || 'To be confirmed',
    confirmedObjectives:
      confirmedObjectives.length > 0 ? confirmedObjectives : ['To be confirmed'],
    confirmedDeliverables:
      confirmedDeliverables.length > 0 ? confirmedDeliverables : ['To be confirmed'],
    confirmedFeatures:
      confirmedFeatures.length > 0 ? confirmedFeatures : ['To be confirmed'],
    constraints:
      analysis.constraints.length > 0 ? analysis.constraints : ['To be confirmed'],
    timeline: analysis.timeline?.trim() || 'To be confirmed',
    responsibilities:
      analysis.responsibilities.length > 0
        ? analysis.responsibilities
        : ['To be confirmed'],
    acceptanceCriteria:
      analysis.acceptanceCriteria.length > 0
        ? analysis.acceptanceCriteria
        : ['To be confirmed'],
  };
}

export function createInitialChecklist(analysis: AnalysisResult): ChecklistItem[] {
  return analysis.deliverables.map((d) => ({
    id: generateId(),
    title: d.title,
    description: d.description,
    completed: false,
    isCustom: false,
  }));
}

export function createInitialQuestions(analysis: AnalysisResult): EditableQuestion[] {
  return analysis.clientQuestions.map((q) => ({
    id: generateId(),
    question: q.question,
    priority: q.priority,
  }));
}

export function formatBriefAsMarkdown(brief: EditableBrief): string {
  const formatList = (items: string[]) =>
    items.length > 0 ? items.map((item) => `- ${item}`).join('\n') : '- To be confirmed';

  return [
    `# ${brief.projectTitle}`,
    '',
    '## Project Overview',
    brief.projectOverview || 'To be confirmed',
    '',
    '## Confirmed Objectives',
    formatList(brief.confirmedObjectives),
    '',
    '## Confirmed Deliverables',
    formatList(brief.confirmedDeliverables),
    '',
    '## Confirmed Features',
    formatList(brief.confirmedFeatures),
    '',
    '## Constraints',
    formatList(brief.constraints),
    '',
    '## Timeline',
    brief.timeline || 'To be confirmed',
    '',
    '## Responsibilities',
    formatList(brief.responsibilities),
    '',
    '## Acceptance Criteria',
    formatList(brief.acceptanceCriteria),
    '',
    '---',
    'Generated with BriefReady (Confirmed client requirements only; unresolved items marked "To be confirmed").',
  ].join('\n');
}

export function exportBriefToPdf(brief: EditableBrief): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 52) {
      doc.addPage();
      y = 52;
    }
  };

  // Header brand bar
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 36, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('BRIEFREADY — CONFIRMED PROJECT BRIEF', margin, 22);

  y = 66;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const titleLines = doc.splitTextToSize(brief.projectTitle, maxWidth) as string[];
  doc.text(titleLines, margin, y);
  y += titleLines.length * 22 + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Exported ${new Date().toLocaleDateString()} • Only confirmed facts included; unresolved fields marked "To be confirmed"`,
    margin,
    y
  );
  y += 18;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  const addSection = (heading: string, content: string | string[]) => {
    ensureSpace(46);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(heading.toUpperCase(), margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);

    const items = Array.isArray(content) ? content : [content];
    items.forEach((entry) => {
      const text = Array.isArray(content) ? `• ${entry}` : entry;
      const lines = doc.splitTextToSize(text || 'To be confirmed', maxWidth) as string[];
      ensureSpace(lines.length * 14 + 6);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 4;
    });

    y += 10;
  };

  addSection('Project Overview', brief.projectOverview || 'To be confirmed');
  addSection('Confirmed Objectives', brief.confirmedObjectives);
  addSection('Confirmed Deliverables', brief.confirmedDeliverables);
  addSection('Confirmed Features', brief.confirmedFeatures);
  addSection('Constraints', brief.constraints);
  addSection('Timeline', brief.timeline || 'To be confirmed');
  addSection('Responsibilities', brief.responsibilities);
  addSection('Acceptance Criteria', brief.acceptanceCriteria);

  const safeSlug = brief.projectTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'project-brief';
  doc.save(`${safeSlug}-briefready.pdf`);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
